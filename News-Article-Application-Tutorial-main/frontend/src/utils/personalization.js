// Lightweight client-side personalization utilities

// Normalize helper: map value in [min,max] to [0,1]
function normalize(value, min, max) {
  if (max === min) return 0
  return Math.max(0, Math.min(1, (value - min) / (max - min)))
}

function daysSince(dateStr) {
  if (!dateStr) return 365
  const d = new Date(dateStr)
  const diff = Date.now() - d.getTime()
  return diff / (1000 * 60 * 60 * 24)
}

// Compute recency score in [0,1] (more recent => closer to 1)
function recencyScore(dateStr) {
  const days = daysSince(dateStr)
  // exponential decay: 0 days => 1, 7 days ~ 0.37, 30 days ~ 0.05
  return Math.exp(-days / 7)
}

// Compute category affinity given viewedCategories ordered most-recent-first
function categoryAffinity(postCategory, viewedCategories) {
  if (!postCategory || !viewedCategories || viewedCategories.length === 0) return 0
  const idx = viewedCategories.findIndex((c) => c.toLowerCase() === (postCategory || '').toLowerCase())
  if (idx === -1) return 0
  // Higher score for smaller idx (more recent)
  // map idx to [0.5 .. 1] range to keep influence
  const maxIndex = Math.max(1, viewedCategories.length - 1)
  return 1 - (idx / (maxIndex + 1)) // in (0..1]
}

// Compute engagement score using stored engagements object { [postId]: { views, timeSpent } }
function engagementScore(postId, engagements) {
  if (!engagements || !postId) return 0
  const data = engagements[postId]
  if (!data) return 0
  // Use views and timeSpent; simple linear combination
  const views = data.views || 0
  const time = data.timeSpent || 0
  const clicks = data.clicks || 0
  // Return raw metrics for normalization elsewhere
  return { views, time, clicks }
}

// Main function: given a list of posts and context, return posts sorted by weighted score
export function computePersonalizedList(posts = [], viewedCategories = [], engagements = {}, options = {}) {
  const opts = {
    weightCategory: 0.45,
    weightEngagement: 0.35,
    weightRecency: 0.20,
    maxTimeScale: 60, // seconds above which we cap time contribution
    excludeRecentDays: 0, // number of days; if >0 exclude posts newer than this
    ...options,
  }

  // Precompute engagement raw numbers for normalization
  const raw = posts.map((p) => {
    const e = engagements[p._id] || { views: 0, timeSpent: 0, clicks: 0 }
    const serverClicks = p.numberOfClicks || 0
    const localClicks = e.clicks || 0
    const totalClicks = serverClicks + localClicks
    return { id: p._id, views: e.views || 0, time: Math.min(e.timeSpent || 0, opts.maxTimeScale), clicks: totalClicks }
  })

  const maxViews = raw.reduce((m, r) => Math.max(m, r.views), 0)
  const maxTime = raw.reduce((m, r) => Math.max(m, r.time), 0)

  // Build score for each post
  // Optionally filter out very recent posts
  const candidates = opts.excludeRecentDays > 0
    ? posts.filter(p => daysSince(p.createdAt || p.updatedAt) > opts.excludeRecentDays)
    : posts

  const scored = candidates.map((post) => {
    const catAffinity = categoryAffinity(post.category, viewedCategories) // 0..1
    const rec = recencyScore(post.updatedAt || post.createdAt)
    const eLocal = engagementScore(post._id, engagements)
    const serverClicks = post.numberOfClicks || 0
    const clicksVal = (eLocal.clicks || 0) + serverClicks
    const viewsNorm = normalize(eLocal.views || 0, 0, Math.max(1, maxViews))
    const timeNorm = normalize(Math.min(eLocal.time || 0, opts.maxTimeScale), 0, Math.max(1, maxTime))
    const clicksMax = raw.reduce((m, r) => Math.max(m, r.clicks || 0), 0)
    const clicksNorm = normalize(clicksVal, 0, Math.max(1, clicksMax))

    // Prioritize clicks for Read More behavior: clicks are the strongest indicator
    const engagementCombined = (clicksNorm * 0.8) + (viewsNorm * 0.15) + (timeNorm * 0.05)

    const score = (opts.weightCategory * catAffinity) + (opts.weightEngagement * engagementCombined) + (opts.weightRecency * rec)

    return { post, score, catAffinity, engagementCombined, recency: rec }
  })

  // Sort descending by score
  scored.sort((a, b) => b.score - a.score)

  return scored.map((s) => s.post)
}

export default {
  computePersonalizedList,
}

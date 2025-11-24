// Global reaction management system for news articles (offline-first hybrid)
// Features added:
// - Persistent action queue for offline operations
// - Optimistic local updates
// - Background sync with exponential backoff + jitter
// - Per-user storage separation

class ReactionManager {
  constructor() {
    this.reactions = {}
    this.subscribers = new Set()
    this.currentUserId = null

    // Queue of pending actions: [{ id, postId, type, attempts, ts }]
    this.queue = []

    // Sync control
    this.syncIntervalMs = 15000 // try every 15s when idle
    this.maxAttempts = 6
    this.syncTimer = null

    // Load persisted state
    this.loadFromStorage()

    // Try to sync when coming online
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.flushQueue())
      // periodic attempt
      this.startPeriodicSync()
    }
  }

  // Set current user ID for user-specific reactions
  setCurrentUser(userId) {
    if (this.currentUserId !== userId) {
      this.currentUserId = userId
      this.loadFromStorage()
    }
  }

  // Get the storage key for current user
  getStorageKey() {
    return this.currentUserId ? `newsReactions_${this.currentUserId}` : 'newsReactions_guest'
  }

  getQueueKey() {
    return this.getStorageKey() + '_queue'
  }

  // Initialize reaction data from post data (from backend)
  initializeFromPost(post) {
    if (!this.reactions[post._id]) {
      this.reactions[post._id] = {
        likes: post.numberOfLikes || 0,
        dislikes: post.numberOfDislikes || 0,
        shares: post.numberOfShares || 0,
        userReaction: this.getUserReaction(post),
        userShared: this.getUserShared(post)
      }
    }
    return this.reactions[post._id]
  }

  // Check if current user has liked/disliked the post
  getUserReaction(post) {
    if (!this.currentUserId || !post.likes || !post.dislikes) return null
    if (post.likes.includes(this.currentUserId)) return 'like'
    if (post.dislikes.includes(this.currentUserId)) return 'dislike'
    return null
  }

  // Check if current user has shared the post
  getUserShared(post) {
    if (!this.currentUserId || !post.shares) return false
    return post.shares.includes(this.currentUserId)
  }

  // Get reaction data for a specific post
  getReaction(postId) {
    if (!this.reactions[postId]) {
      this.reactions[postId] = {
        likes: 0,
        dislikes: 0,
        shares: 0,
        userReaction: null, // 'like', 'dislike', or null
        userShared: false
      }
    }
    return this.reactions[postId]
  }

  // Public method: updateReaction (optimistic + queue)
  async updateReaction(postId, reactionType) {
    // For like/dislike require user
    if (!this.currentUserId && reactionType !== 'share') {
      console.warn('User must be logged in to react to posts')
      return this.getReaction(postId)
    }

    const current = this.getReaction(postId)

    // Perform local optimistic update
    this.updateReactionLocally(postId, reactionType, current)
    this.reactions[postId] = current
    this.saveToStorage()
    this.notifySubscribers()

    // Enqueue action for background sync
    const action = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2,9)}`,
      postId,
      type: reactionType,
      attempts: 0,
      ts: Date.now()
    }

    this.queue.push(action)
    this.saveQueue()

    // Try to flush immediately (best-effort)
    this.flushQueue()

    return current
  }

  // Background: flush queued actions sequentially with retry/backoff
  async flushQueue() {
    if (!navigator.onLine) return // wait for online

    if (this.queue.length === 0) return

    // process a copy to allow mutations
    for (let i = 0; i < this.queue.length; ) {
      const action = this.queue[i]

      // Give up on very old or too many attempts
      if (action.attempts >= this.maxAttempts) {
        console.warn('Dropping action after max attempts', action)
        this.queue.splice(i, 1)
        this.saveQueue()
        continue
      }

      try {
        await this.attemptAction(action)
        // success -> remove from queue
        this.queue.splice(i, 1)
        this.saveQueue()
      } catch (err) {
        // failed -> increment attempts and schedule retry with backoff
        action.attempts = (action.attempts || 0) + 1
        action.lastError = String(err?.message || err)
        this.saveQueue()

        const delay = this.getBackoffDelay(action.attempts)
        // wait before next attempt
        await this.delay(delay)
        i++ // move to next action (so other actions get a chance)
      }
    }
  }

  async attemptAction(action) {
    let endpoint = ''
    let method = 'PUT'
    switch (action.type) {
      case 'like': endpoint = `/api/post/likepost/${action.postId}`; break
      case 'dislike': endpoint = `/api/post/dislikepost/${action.postId}`; break
      case 'share': endpoint = `/api/post/sharepost/${action.postId}`; break
      default: throw new Error('Invalid reaction type')
    }

    const res = await fetch(endpoint, { method, headers: { 'Content-Type': 'application/json' } })

    if (!res.ok) {
      const body = await res.text().catch(() => '')
      throw new Error(`Sync failed: ${res.status} ${body}`)
    }

    // update local state according to server response (best-effort)
    const data = await res.json().catch(() => null)
    if (data) {
      const current = this.getReaction(action.postId)
      if (action.type === 'like' || action.type === 'dislike') {
        current.likes = data.numberOfLikes || current.likes
        current.dislikes = data.numberOfDislikes || current.dislikes
        current.userReaction = this.currentUserId && data.likes?.includes(this.currentUserId) ? 'like' : (this.currentUserId && data.dislikes?.includes(this.currentUserId) ? 'dislike' : current.userReaction)
      } else if (action.type === 'share') {
        current.shares = data.numberOfShares || current.shares
        current.userShared = this.currentUserId && data.shares?.includes(this.currentUserId)
      }
      this.reactions[action.postId] = current
      this.saveToStorage()
      this.notifySubscribers()
    }
  }

  getBackoffDelay(attempts) {
    // exponential backoff with jitter: base 500ms
    const base = 500
    const max = 30000
    const exp = Math.min(max, base * Math.pow(2, attempts))
    // jitter +/- 50%
    const jitter = Math.random() * exp * 0.5
    return Math.floor(exp - jitter + Math.random() * jitter)
  }

  delay(ms) {
    return new Promise((r) => setTimeout(r, ms))
  }

  // Fallback local state management (same toggling rules)
  updateReactionLocally(postId, reactionType, current) {
    if (reactionType === 'like') {
      if (current.userReaction === 'like') {
        current.likes = Math.max(0, current.likes - 1)
        current.userReaction = null
      } else {
        if (current.userReaction === 'dislike') {
          current.dislikes = Math.max(0, current.dislikes - 1)
        }
        current.likes += 1
        current.userReaction = 'like'
      }
    } else if (reactionType === 'dislike') {
      if (current.userReaction === 'dislike') {
        current.dislikes = Math.max(0, current.dislikes - 1)
        current.userReaction = null
      } else {
        if (current.userReaction === 'like') {
          current.likes = Math.max(0, current.likes - 1)
        }
        current.dislikes += 1
        current.userReaction = 'dislike'
      }
    } else if (reactionType === 'share') {
      if (!current.userShared) {
        current.shares += 1
        current.userShared = true
      }
    }
  }

  // Get all reactions
  getAllReactions() {
    return this.reactions
  }

  // Subscribe to reaction updates
  subscribe(callback) {
    this.subscribers.add(callback)
    // Return unsubscribe function
    return () => {
      this.subscribers.delete(callback)
    }
  }

  // Notify all subscribers of changes
  notifySubscribers() {
    this.subscribers.forEach(callback => {
      try { callback(this.reactions) } catch (e) { console.error(e) }
    })
  }

  // Load reactions and queue from localStorage
  loadFromStorage() {
    try {
      const stored = localStorage.getItem(this.getStorageKey())
      this.reactions = stored ? JSON.parse(stored) : {}
    } catch (error) {
      console.error('Error loading reactions from storage:', error)
      this.reactions = {}
    }

    try {
      const q = localStorage.getItem(this.getQueueKey())
      this.queue = q ? JSON.parse(q) : []
    } catch (error) {
      console.error('Error loading queue from storage:', error)
      this.queue = []
    }
  }

  // Save reactions and queue to localStorage
  saveToStorage() {
    try {
      localStorage.setItem(this.getStorageKey(), JSON.stringify(this.reactions))
    } catch (error) {
      console.error('Error saving reactions to storage:', error)
    }
    this.saveQueue()
  }

  saveQueue() {
    try {
      localStorage.setItem(this.getQueueKey(), JSON.stringify(this.queue))
    } catch (error) {
      console.error('Error saving queue to storage:', error)
    }
  }

  startPeriodicSync() {
    if (this.syncTimer) return
    this.syncTimer = setInterval(() => {
      if (navigator.onLine) this.flushQueue()
    }, this.syncIntervalMs)
  }

  stopPeriodicSync() {
    if (this.syncTimer) clearInterval(this.syncTimer)
    this.syncTimer = null
  }
}

// Create and export a singleton instance
const reactionManager = new ReactionManager()
export default reactionManager

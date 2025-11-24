// Tolerant toxicity service
// - Uses dynamic imports so the server can start when @tensorflow packages are not installed
// - Falls back to a lightweight profanity/pattern filter when model is unavailable

const THRESHOLD = 0.8

let model = null
let modelLoading = false
let useFallback = false

// small profanity list (adjust to your moderation policy)
const PROFANITY = [
  'fuck','shit','bitch','asshole','bastard','slut','dick','piss','cunt','motherfucker'
]

async function loadModel() {
  if (model || modelLoading || useFallback) return
  modelLoading = true

  try {
    // try to load optional native bindings first (fast), but don't fail if missing
    try {
      // dynamic import; if package not installed this will throw and be caught below
      await import('@tensorflow/tfjs-node')
    } catch (e) {
      // ignore - tfjs-node is optional (model may still run on pure JS tfjs)
    }

    const toxicity = await import('@tensorflow-models/toxicity')
    model = await toxicity.load(THRESHOLD)
    modelLoading = false
    useFallback = false
    console.info('[toxicityService] TensorFlow toxicity model loaded, threshold=', THRESHOLD)
  } catch (err) {
    console.warn('[toxicityService] Could not load TensorFlow toxicity model — falling back to lightweight filter.', err && err.message ? err.message : err)
    model = null
    modelLoading = false
    useFallback = true
  }
}

// public: returns array of toxic labels (empty array if safe)
export async function checkToxicity(text) {
  if (!text || typeof text !== 'string') return []

  // Lazy-load model on first use; if loading fails we'll fall back
  if (!model && !modelLoading && !useFallback) {
    // await so callers get deterministic result on first call
    await loadModel()
  }

  if (model) {
    try {
      const predictions = await model.classify([text])
      const toxicLabels = []
      for (const p of predictions) {
        const results = p && p.results && p.results[0]
        if (results) {
          const match = results.match || (results.probabilities && results.probabilities[1] >= THRESHOLD)
          if (match) toxicLabels.push(p.label || p.className || p.name)
        }
      }
      return toxicLabels
    } catch (err) {
      console.warn('[toxicityService] Model classify failed, falling back to lightweight filter.', err && err.message ? err.message : err)
      useFallback = true
      // fall through to fallback
    }
  }

  // fallback: simple profanity and pattern checks
  const lower = text.toLowerCase()
  const found = new Set()
  for (const bad of PROFANITY) {
    if (lower.includes(bad)) found.add('profanity')
  }
  if (/\bkill\b|\bdie\b/.test(lower)) found.add('threat')
  if (/\bnigger\b|\bfaggot\b/.test(lower)) found.add('identity_attack')

  return Array.from(found)
}

export function isUsingFallback() {
  return useFallback
}

export default { checkToxicity, loadModel, isUsingFallback }

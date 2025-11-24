export function resolveImageUrl(post) {
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000'
  const defaultImg = 'https://images.pexels.com/photos/723072/pexels-photo-723072.jpeg?auto=compress&cs=tinysrgb&w=600'

  if (!post) return defaultImg

  // Prefer absolute URL if backend provided it
  if (post.imageUrlAbsolute && typeof post.imageUrlAbsolute === 'string' && post.imageUrlAbsolute.startsWith('http')) return post.imageUrlAbsolute

  // imageUrl: if absolute, return; if relative and points to uploads, prefix apiBase; otherwise return as-is
  if (post.imageUrl) {
    if (post.imageUrl.startsWith('http')) return post.imageUrl
    if (post.imageUrl.startsWith('/uploads')) return `${apiBase}${post.imageUrl}`
    return post.imageUrl
  }

  // image: similar logic (some posts use `image` field)
  if (post.image) {
    if (post.image.startsWith('http')) return post.image
    if (post.image.startsWith('/uploads')) return `${apiBase}${post.image}`
    // keep frontend-local assets (e.g. /vite.svg) as-is
    return post.image
  }

  return defaultImg
}

export default resolveImageUrl

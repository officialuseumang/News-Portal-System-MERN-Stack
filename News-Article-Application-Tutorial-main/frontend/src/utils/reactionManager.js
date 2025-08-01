// Global reaction management system for news articles
class ReactionManager {
  constructor() {
    this.reactions = {}
    this.subscribers = new Set()
    this.currentUserId = null
    this.loadFromStorage()
  }

  // Set current user ID for user-specific reactions
  setCurrentUser(userId) {
    this.currentUserId = userId
    this.loadFromStorage()
  }

  // Get the storage key for current user
  getStorageKey() {
    return this.currentUserId ? `newsReactions_${this.currentUserId}` : 'newsReactions_guest'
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

  // Update reaction for a post with backend API call
  async updateReaction(postId, reactionType) {
    if (!this.currentUserId && reactionType !== 'share') {
      console.warn('User must be logged in to react to posts')
      return this.getReaction(postId) // Return current state without updating
    }

    console.log('reactionManager.updateReaction called:', postId, reactionType)
    const current = this.getReaction(postId)
    console.log('Current reactions before update:', current)

    try {
      let endpoint = ''
      let method = 'PUT'
      
      switch (reactionType) {
        case 'like':
          endpoint = `/api/post/likepost/${postId}`
          break
        case 'dislike':
          endpoint = `/api/post/dislikepost/${postId}`
          break
        case 'share':
          endpoint = `/api/post/sharepost/${postId}`
          break
        default:
          throw new Error('Invalid reaction type')
      }

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        
        // Update local state based on backend response
        if (reactionType === 'like' || reactionType === 'dislike') {
          current.likes = data.numberOfLikes || 0
          current.dislikes = data.numberOfDislikes || 0
          current.userReaction = this.currentUserId && data.likes?.includes(this.currentUserId) 
            ? 'like' 
            : this.currentUserId && data.dislikes?.includes(this.currentUserId) 
              ? 'dislike' 
              : null
        } else if (reactionType === 'share') {
          current.shares = data.numberOfShares || 0
          current.userShared = this.currentUserId && data.shares?.includes(this.currentUserId)
        }
      } else {
        // If API call fails, fallback to local state management
        this.updateReactionLocally(postId, reactionType, current)
      }
    } catch (error) {
      console.error('Error updating reaction:', error)
      // Fallback to local state management
      this.updateReactionLocally(postId, reactionType, current)
    }

    this.reactions[postId] = current
    this.saveToStorage()
    this.notifySubscribers()

    console.log('Updated reactions after change:', current)
    return current
  }

  // Fallback local state management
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
      callback(this.reactions)
    })
  }

  // Load reactions from localStorage
  loadFromStorage() {
    try {
      const stored = localStorage.getItem(this.getStorageKey())
      if (stored) {
        this.reactions = JSON.parse(stored)
      } else {
        this.reactions = {}
      }
    } catch (error) {
      console.error('Error loading reactions from storage:', error)
      this.reactions = {}
    }
  }

  // Save reactions to localStorage
  saveToStorage() {
    try {
      localStorage.setItem(this.getStorageKey(), JSON.stringify(this.reactions))
    } catch (error) {
      console.error('Error saving reactions to storage:', error)
    }
  }
}

// Create and export a singleton instance
const reactionManager = new ReactionManager()
export default reactionManager

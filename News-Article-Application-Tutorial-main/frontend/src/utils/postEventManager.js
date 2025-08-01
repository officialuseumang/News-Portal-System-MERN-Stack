// Global post event management system for article deletions
class PostEventManager {
  constructor() {
    this.subscribers = []
  }

  // Subscribe to post events (deletion, creation, update)
  subscribe(callback) {
    this.subscribers.push(callback)
    
    // Return unsubscribe function
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback)
    }
  }

  // Notify all subscribers about a post deletion
  notifyPostDeleted(postId) {
    console.log('PostEventManager: Notifying post deletion for ID:', postId)
    this.subscribers.forEach(callback => {
      try {
        callback({
          type: 'POST_DELETED',
          postId: postId
        })
      } catch (error) {
        console.error('Error in post event subscriber:', error)
      }
    })
  }

  // Notify all subscribers about a post creation
  notifyPostCreated(post) {
    console.log('PostEventManager: Notifying post creation for:', post.title)
    this.subscribers.forEach(callback => {
      try {
        callback({
          type: 'POST_CREATED',
          post: post
        })
      } catch (error) {
        console.error('Error in post event subscriber:', error)
      }
    })
  }

  // Notify all subscribers about a post update
  notifyPostUpdated(post) {
    console.log('PostEventManager: Notifying post update for:', post.title)
    this.subscribers.forEach(callback => {
      try {
        callback({
          type: 'POST_UPDATED',
          post: post
        })
      } catch (error) {
        console.error('Error in post event subscriber:', error)
      }
    })
  }

  // Helper method to remove post from array
  removePostFromArray(posts, postId) {
    return posts.filter(post => post._id !== postId)
  }

  // Helper method to update post in array
  updatePostInArray(posts, updatedPost) {
    return posts.map(post => 
      post._id === updatedPost._id ? updatedPost : post
    )
  }

  // Helper method to add post to array (at beginning)
  addPostToArray(posts, newPost) {
    return [newPost, ...posts]
  }
}

// Export singleton instance
const postEventManager = new PostEventManager()
export default postEventManager

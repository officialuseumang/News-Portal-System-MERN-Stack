import React, { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ThumbsUp, ThumbsDown, Share2, MessageCircle } from "lucide-react"
import { useSelector } from "react-redux"
import reactionManager from "../../utils/reactionManager"
import { getCategoryDisplayName, getCategoryEmoji } from "../../constants/categories"

// Function to strip HTML tags from content
const stripHtmlTags = (html) => {
  if (!html) return ''
  const tempDiv = document.createElement('div')
  tempDiv.innerHTML = html
  return tempDiv.textContent || tempDiv.innerText || ''
}

const PostCard = ({ post }) => {
  const { currentUser } = useSelector((state) => state.user)
  const navigate = useNavigate()
  const [reactions, setReactions] = useState(() => {
    // Initialize from post data if available
    if (post) {
      return reactionManager.initializeFromPost(post)
    }
    return reactionManager.getReaction(post._id)
  })

  useEffect(() => {
    // Set current user in reaction manager
    reactionManager.setCurrentUser(currentUser?._id || null)
    
    // Initialize or get current reactions
    const currentReactions = post 
      ? reactionManager.initializeFromPost(post)
      : reactionManager.getReaction(post._id)
    
    setReactions(currentReactions)
    
    // Subscribe to global reaction updates
    const unsubscribe = reactionManager.subscribe((globalReactions) => {
      const postReactions = globalReactions[post._id]
      if (postReactions) {
        setReactions(postReactions)
      }
    })
    
    return unsubscribe
  }, [post._id, currentUser, post])

  const handleReaction = async (type) => {
    if (!currentUser && type !== 'share') {
      // Redirect to signup for like/dislike
      navigate('/sign-up')
      return
    }
    
    const updated = await reactionManager.updateReaction(post._id, type)
    setReactions({ ...updated })
  }

  const handleShare = async () => {
    // Allow sharing for non-authenticated users
    await handleReaction('share')
    navigator.clipboard?.writeText(window.location.origin + `/post/${post.slug}`)
  }

  const handleComment = () => {
    if (!currentUser) {
      // Redirect to signup for commenting
      navigate('/sign-up')
      return
    }
    // Navigate to post detail page for commenting
    navigate(`/post/${post.slug}`)
  }

  return (
    <div className="bg-white hover:shadow-lg transition-shadow overflow-hidden rounded-lg w-full max-w-sm mx-auto border border-gray-400">
      {/* Link wrapping the image */}
      <Link
        to={`/post/${post.slug}`}
        className="block h-48 sm:h-56 md:h-64 w-full overflow-hidden"
      >
        <img
          src={
            post.imageUrl
              ? `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${post.imageUrl}`
              : post.image || "https://images.pexels.com/photos/723072/pexels-photo-723072.jpeg?auto=compress&cs=tinysrgb&w=600"
          }
          alt="post cover"
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105 bg-gray-200"
          onError={(e) => {
            e.target.src = "https://images.pexels.com/photos/723072/pexels-photo-723072.jpeg?auto=compress&cs=tinysrgb&w=600"
          }}
        />
      </Link>

      {/* Content Section */}
      <div className="p-3 sm:p-4 flex flex-col gap-2">
        {/* Post Title */}
        <p className="text-base sm:text-lg font-semibold line-clamp-2 text-slate-700 leading-tight">
          {post.title}
        </p>

        {/* Post Summary */}
        <p className="text-sm text-gray-600 line-clamp-2">
          <span className="font-medium">Article Summary:</span> {stripHtmlTags(post.content)?.substring(0, 100)}...
        </p>

        {/* Post Category */}
        <div className="px-4 py-2 bg-gray-100 text-xs text-gray-600 font-medium">
          {getCategoryEmoji(post.category)} {getCategoryDisplayName(post.category)}
        </div>

        {/* Reactions */}
        <div className="flex items-center justify-between py-2 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleReaction('like')}
              className={`flex items-center gap-1 text-sm transition-colors ${
                reactions.userReaction === 'like'
                  ? 'text-blue-600'
                  : 'text-gray-500 hover:text-blue-600'
              }`}
              title={!currentUser ? "Sign up to like articles" : ""}
            >
              <ThumbsUp className={`h-4 w-4 ${reactions.userReaction === 'like' ? 'fill-current' : ''}`} />
              {reactions.likes}
            </button>

            <button
              onClick={() => handleReaction('dislike')}
              className={`flex items-center gap-1 text-sm transition-colors ${
                reactions.userReaction === 'dislike'
                  ? 'text-red-600'
                  : 'text-gray-500 hover:text-red-600'
              }`}
              title={!currentUser ? "Sign up to dislike articles" : ""}
            >
              <ThumbsDown className={`h-4 w-4 ${reactions.userReaction === 'dislike' ? 'fill-current' : ''}`} />
              {reactions.dislikes}
            </button>

            <button
              onClick={handleComment}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-purple-600 transition-colors"
              title={!currentUser ? "Sign up to comment on articles" : "Comment on this article"}
            >
              <MessageCircle className="h-4 w-4" />
              Comments
            </button>

            <button
              onClick={handleShare}
              className={`flex items-center gap-1 text-sm transition-colors ${
                reactions.userShared
                  ? 'text-green-600'
                  : 'text-gray-500 hover:text-green-600'
              }`}
              title="Share this article"
            >
              <Share2 className="h-4 w-4" />
              {reactions.shares > 0 ? reactions.shares : 'Share'}
            </button>
          </div>
        </div>

        {/* Read Article Button */}
        <Link
          to={`/post/${post.slug}`}
          className="border border-slate-500 text-slate-700 hover:bg-blue-500 hover:text-white text-center py-2 rounded-md mt-auto text-sm sm:text-base"
        >
          Read Article
        </Link>
      </div>
    </div>
  )
}

export default PostCard

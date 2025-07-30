import React from "react"
import { Link } from "react-router-dom"

const PostCard = ({ post }) => {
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

        {/* Post Category */}
        <span className="italic text-sm sm:text-base text-slate-600">
          {post.category}
        </span>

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

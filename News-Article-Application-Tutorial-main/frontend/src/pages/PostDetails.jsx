import Advertise from "@/components/shared/Advertise"
import CommentSection from "@/components/shared/CommentSection"
import PostCard from "@/components/shared/PostCard"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import React, { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import postEventManager from "../utils/postEventManager"

const PostDetails = () => {
  const { postSlug } = useParams()

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [post, setPost] = useState(null)
  const [recentArticles, setRecentArticles] = useState(null)

  console.log(recentArticles)

  // console.log(post)

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true)

        const res = await fetch(`/api/post/getposts?slug=${postSlug}`)

        const data = await res.json()

        if (!res.ok) {
          setError(true)
          setLoading(false)

          return
        }

        if (res.ok) {
          setPost(data.posts[0])
          setLoading(false)
          setError(true)
        }
      } catch (error) {
        setError(true)
        setLoading(false)
      }
    }

    fetchPost()
  }, [postSlug])

  useEffect(() => {
    try {
      const fetchRecentPosts = async () => {
        const res = await fetch(`/api/post/getposts?limit=3`)

        const data = await res.json()

        if (res.ok) {
          setRecentArticles(data.posts)
        }
      }

      fetchRecentPosts()
    } catch (error) {
      console.log(error.message)
    }
  }, [])

  // Subscribe to post events (deletions, updates, etc.)
  useEffect(() => {
    const unsubscribe = postEventManager.subscribe((event) => {
      console.log('PostDetails component received post event:', event)
      
      if (event.type === 'POST_DELETED') {
        // Remove the deleted post from recent articles sidebar
        setRecentArticles(prevArticles => 
          prevArticles ? postEventManager.removePostFromArray(prevArticles, event.postId) : prevArticles
        )
        
        // If the current post was deleted, we could redirect to home
        if (post && post._id === event.postId) {
          console.log('Current post was deleted, user should be redirected')
          // Note: In a real app, you might want to show a "Post not found" message
          // or redirect the user to the home page
        }
      } else if (event.type === 'POST_CREATED') {
        // Add new post to recent articles (keeping max 3)
        setRecentArticles(prevArticles => {
          if (!prevArticles) return [event.post]
          const newArticles = postEventManager.addPostToArray(prevArticles, event.post)
          return newArticles.slice(0, 3)
        })
      } else if (event.type === 'POST_UPDATED') {
        // Update the post in recent articles
        setRecentArticles(prevArticles => 
          prevArticles ? postEventManager.updatePostInArray(prevArticles, event.post) : prevArticles
        )
        
        // If the current post was updated, update it too
        if (post && post._id === event.post._id) {
          setPost(event.post)
        }
      }
    })

    return unsubscribe
  }, [post])

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <img
          src="https://cdn-icons-png.flaticon.com/128/39/39979.png"
          alt="loading"
          className="w-20 animate-spin"
          onError={(e) => {
            e.target.style.display = 'none'
            e.target.parentNode.innerHTML = '<div class="text-center text-gray-500">Loading...</div>'
          }}
        />
      </div>
    )
  }

  return (
    <main className="p-3 sm:p-4 lg:p-6 flex flex-col max-w-6xl mx-auto min-h-screen">
      <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl mt-6 sm:mt-10 p-3 text-center font-bold max-w-4xl mx-auto text-slate-700 underline leading-tight">
        {post && post.title}
      </h1>

      <Link
        to={`/search?category=${post && post.category}`}
        className="self-center mt-3 sm:mt-5"
      >
        <Button variant="outline" className="border border-slate-500 text-sm sm:text-base">
          {post && post.category}
        </Button>
      </Link>

            <img
        src={
          post && post.imageUrl 
            ? `http://localhost:5000${post.imageUrl}` 
            : post && post.image || "https://images.pexels.com/photos/723072/pexels-photo-723072.jpeg?auto=compress&cs=tinysrgb&w=600"
        }
        alt={post && post.title}
        className="mt-6 sm:mt-10 p-2 sm:p-3 max-h-[300px] sm:max-h-[400px] md:max-h-[500px] w-full object-cover rounded-lg"
        onError={(e) => {
          e.target.src = "https://images.pexels.com/photos/723072/pexels-photo-723072.jpeg?auto=compress&cs=tinysrgb&w=600"
        }}
      />

      <div className="flex justify-between p-3 mx-auto w-full max-w-3xl text-xs sm:text-sm">
        <span>{post && new Date(post.createdAt).toLocaleDateString()}</span>

        <span className="italic">
          {post && (post.content.length / 100).toFixed(0)} mins read
        </span>
      </div>

      <Separator className="bg-slate-500" />

      <div
        className="p-3 sm:p-4 max-w-4xl mx-auto w-full post-content text-sm sm:text-base"
        dangerouslySetInnerHTML={{ __html: post && post.content }}
      ></div>

      <div className="max-w-4xl mx-auto w-full">
        <Advertise />
      </div>

      <CommentSection postId={post._id} />

      <div className="flex flex-col justify-center items-center mb-5">
        <h1 className="text-lg sm:text-xl font-semibold mt-5 text-slate-700 text-center">
          Recently published articles
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 my-5 w-full max-w-6xl">
          {recentArticles &&
            recentArticles.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
        </div>
      </div>
    </main>
  )
}

export default PostDetails

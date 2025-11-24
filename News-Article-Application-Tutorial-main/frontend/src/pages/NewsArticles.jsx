import PostCard from "@/components/shared/PostCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import React, { useEffect, useState } from "react"
import postEventManager from "../utils/postEventManager"
import { NEWS_CATEGORIES } from "../constants/categories"

const NewsArticles = () => {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(false)
  const [showMore, setShowMore] = useState(false)
  const [sidebarData, setSidebarData] = useState({
    searchTerm: "",
    sort: "desc",
    category: "",
  })

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true)
      try {
        const urlParams = new URLSearchParams()
        
        // Add filters to search
        if (sidebarData.searchTerm) {
          urlParams.set("searchTerm", sidebarData.searchTerm)
        }
        if (sidebarData.sort) {
          urlParams.set("sort", sidebarData.sort)
        }
        if (sidebarData.category) {
          urlParams.set("category", sidebarData.category)
        }

        const searchQuery = urlParams.toString()
        const res = await fetch(`/api/post/getposts?${searchQuery}`)
        const data = await res.json()
        if (res.ok) {
          setPosts(data.posts)
          if (data.posts.length > 8) {
            setShowMore(true)
          } else {
            setShowMore(false)
          }
        }
      } catch (error) {
        console.log(error.message)
      }
      setLoading(false)
    }
    fetchPosts()
  }, [sidebarData])

  // Subscribe to post events for real-time updates
  useEffect(() => {
    const handleEvent = (event) => {
      if (!event) return
      if (event.type === 'POST_DELETED') {
        setPosts(prevPosts => postEventManager.removePostFromArray(prevPosts, event.postId))
      }
      if (event.type === 'POST_CREATED') {
        setPosts(prev => postEventManager.addPostToArray(prev, event.post).slice(0, 9999))
      }
      if (event.type === 'POST_UPDATED') {
        setPosts(prevPosts => postEventManager.updatePostInArray(prevPosts, event.post))
      }
    }

    const unsubscribe = postEventManager.subscribe(handleEvent)

    return unsubscribe
  }, [])

  const handleShowMore = async () => {
    const numberOfPosts = posts.length
    const startIndex = numberOfPosts
    const urlParams = new URLSearchParams()
    urlParams.set("startIndex", startIndex)
    
    // Add current filters to show more request
    if (sidebarData.searchTerm) {
      urlParams.set("searchTerm", sidebarData.searchTerm)
    }
    if (sidebarData.sort) {
      urlParams.set("sort", sidebarData.sort)
    }
    if (sidebarData.category) {
      urlParams.set("category", sidebarData.category)
    }

    try {
      setLoading(true)
      const res = await fetch(`/api/post/getposts?${urlParams}`)
      const data = await res.json()
      if (res.ok) {
        setPosts([...posts, ...data.posts])
        if (data.posts.length < 9) {
          setShowMore(false)
        }
      }
    } catch (error) {
      console.log(error.message)
    }
    setLoading(false)
  }

  const handleChange = (e) => {
    setSidebarData({ ...sidebarData, searchTerm: e.target.value })
  }

  const handleCategoryChange = (value) => {
    setSidebarData({ ...sidebarData, category: value === "all" ? "" : value })
  }

  const handleSortChange = (value) => {
    setSidebarData({ ...sidebarData, sort: value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // The useEffect will trigger automatically when sidebarData changes
  }

  if (loading && posts.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-full md:w-80 bg-white shadow-lg p-6 md:min-h-screen">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Filters</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Search Term */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Term:
            </label>
            <Input
              type="text"
              placeholder="Search..."
              value={sidebarData.searchTerm}
              onChange={handleChange}
              className="w-full"
            />
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sort By:
            </label>
            <Select value={sidebarData.sort} onValueChange={handleSortChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Latest" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="desc">Latest</SelectItem>
                <SelectItem value="asc">Oldest</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category:
            </label>
            <Select value={sidebarData.category || "all"} onValueChange={handleCategoryChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {NEWS_CATEGORIES.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.emoji} {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Apply Filters Button */}
          <Button type="submit" className="w-full bg-red-500 hover:bg-red-600 text-white">
            Apply Filters
          </Button>
        </form>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <h1 className="text-3xl font-semibold text-gray-800 mb-6">
          News Articles:
        </h1>
        
        {loading && posts.length === 0 ? (
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-500">Loading...</div>
          </div>
        ) : (
          <>
            {!loading && posts.length === 0 && (
              <p className="text-xl text-gray-500 text-center py-12">No posts found.</p>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>

            {showMore && (
              <div className="text-center mt-8">
                <button
                  onClick={handleShowMore}
                  disabled={loading}
                  className="text-teal-500 text-lg hover:underline disabled:opacity-50"
                >
                  {loading ? "Loading..." : "Show More"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default NewsArticles

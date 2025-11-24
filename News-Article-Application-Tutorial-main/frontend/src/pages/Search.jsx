import PostCard from "@/components/shared/PostCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import React, { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import postEventManager from "../utils/postEventManager"
import { NEWS_CATEGORIES } from "../constants/categories"

const Search = () => {
  const location = useLocation()
  const navigate = useNavigate()

  const [sidebarData, setSidebarData] = useState({
    searchTerm: "",
    sort: "desc",
    category: "",
  })

  //   console.log(sidebarData)

  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(false)
  const [showMore, setShowMore] = useState(false)

  console.log(posts)

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search)

    const searchTermFromUrl = urlParams.get("searchTerm")
    const sortFromUrl = urlParams.get("sort")
    const categoryFromUrl = urlParams.get("category")

    console.log(searchTermFromUrl)

    if (searchTermFromUrl || sortFromUrl || categoryFromUrl) {
      setSidebarData({
        ...sidebarData,
        searchTerm: searchTermFromUrl || "",
        sort: sortFromUrl || "",
        category: categoryFromUrl || "",
      })
    }

    const fetchPosts = async () => {
      setLoading(true)

      const searchQuery = urlParams.toString()

      const res = await fetch(`/api/post/getposts?${searchQuery}`)

      if (!res.ok) {
        setLoading(false)
        return
      }

      if (res.ok) {
        const data = await res.json()
        setPosts(data.posts)
        setLoading(false)

        if (data.posts.length === 9) {
          setShowMore(true)
        } else {
          setShowMore(false)
        }
      }
    }

    fetchPosts()
  }, [location.search])

  // Subscribe to post events (deletions, updates, etc.)
  useEffect(() => {
    const unsubscribe = postEventManager.subscribe((event) => {
      console.log('Search component received post event:', event)
      
      if (event.type === 'POST_DELETED') {
        // Remove the deleted post from search results
        setPosts(prevPosts => postEventManager.removePostFromArray(prevPosts, event.postId))
      } else if (event.type === 'POST_CREATED') {
        // Optionally refetch search results or add to beginning if it matches search criteria
        // For now, just log it since search results are context-specific
        console.log('New post created, search results may need refreshing')
      } else if (event.type === 'POST_UPDATED') {
        // Update the post in search results
        setPosts(prevPosts => postEventManager.updatePostInArray(prevPosts, event.post))
      }
    })

    return unsubscribe
  }, [])

  const handleChange = (e) => {
    if (e.target.id === "searchTerm") {
      setSidebarData({ ...sidebarData, searchTerm: e.target.value })
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const urlParams = new URLSearchParams(location.search)

    urlParams.set("searchTerm", sidebarData.searchTerm)
    urlParams.set("sort", sidebarData.sort)
    // If category is 'all' (the sentinel for no-filter) or empty, omit it from the query
    if (sidebarData.category && sidebarData.category !== "all") {
      urlParams.set("category", sidebarData.category)
    } else {
      urlParams.delete("category")
    }

    const searchQuery = urlParams.toString()

    navigate(`/search?${searchQuery}`)
  }

  const handleShowMore = async () => {
    const numberOfPosts = posts.length
    const startIndex = numberOfPosts
    const urlParams = new URLSearchParams(location.search)

    urlParams.set("startIndex", startIndex)

    const searchQuery = urlParams.toString()

    const res = await fetch(`/api/post/getposts?${searchQuery}`)

    if (!res.ok) {
      return
    }

    if (res.ok) {
      const data = await res.json()

      setPosts([...posts, ...data.posts])

      if (data.posts.length === 9) {
        setShowMore(true)
      } else {
        setShowMore(false)
      }
    }
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-screen">
      {/* Sidebar */}
      <aside className="p-4 sm:p-6 lg:w-1/4 bg-white shadow-md border-b lg:border-r lg:border-b-0 border-gray-300">
        <form className="flex flex-col gap-4 sm:gap-6" onSubmit={handleSubmit}>
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-600">Filters</h2>

          {/* search input */}
          <div className="flex flex-col gap-2">
            <label className="font-medium text-sm sm:text-base text-gray-600">Search Term:</label>
            <Input
              placeholder="Search..."
              id="searchTerm"
              type="text"
              className="border-gray-300 rounded-md text-sm sm:text-base"
              value={sidebarData.searchTerm}
              onChange={handleChange}
            />
          </div>

          {/* Sort By */}
          <div className="flex flex-col gap-2">
            <label className="font-medium text-sm sm:text-base text-gray-600">Sort By:</label>

            <Select
              onValueChange={(value) =>
                setSidebarData({ ...sidebarData, sort: value })
              }
              value={sidebarData.sort}
            >
              <SelectTrigger className="w-full border border-slate-400 text-sm sm:text-base">
                <SelectValue placeholder="Select Order" />
              </SelectTrigger>

              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Order by:</SelectLabel>

                  <SelectItem value="desc">Latest</SelectItem>
                  <SelectItem value="asc">Oldest</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {/* Category */}
          <div className="flex flex-col gap-2">
            <label className="font-medium text-sm sm:text-base text-gray-600">Category:</label>

            <Select
              onValueChange={(value) =>
                setSidebarData({ ...sidebarData, category: value })
              }
              value={sidebarData.category}
            >
              <SelectTrigger className="w-full border border-slate-400 text-sm sm:text-base">
                <SelectValue placeholder="Select a Category" />
              </SelectTrigger>

              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Category:</SelectLabel>
                  <SelectItem value="all">All Categories</SelectItem>
                  {NEWS_CATEGORIES.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.emoji} {category.displayName}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {/* submit button */}
          <Button
            type="submit"
            className="bg-red-600 text-white py-2 px-4 rounded-md shadow-lg text-sm sm:text-base"
          >
            Apply Filters
          </Button>
        </form>
      </aside>

      <div className="w-full lg:flex-1">
        <h1 className="text-lg sm:text-xl md:text-2xl font-semibold text-slate-700 p-3 sm:p-5 mt-2 sm:mt-5">
          News Articles:
        </h1>

        <Separator className="bg-slate-300" />

        <div className="p-3 sm:p-4 md:p-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          {!loading && posts.length === 0 && (
            <p className="text-lg sm:text-xl text-gray-500 col-span-full text-center py-8">No posts found.</p>
          )}

          {loading && (
            <p className="text-lg sm:text-xl text-gray-500 animate-pulse col-span-full text-center py-8">Loading...</p>
          )}

          {!loading &&
            posts &&
            posts.map((post) => <PostCard key={post._id} post={post} />)}
        </div>

        {showMore && (
          <div className="flex justify-center p-4 sm:p-7">
            <button
              onClick={handleShowMore}
              className="text-slate-800 text-base sm:text-lg hover:underline bg-gray-100 hover:bg-gray-200 px-6 py-3 rounded-md transition-colors"
            >
              Show More
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Search

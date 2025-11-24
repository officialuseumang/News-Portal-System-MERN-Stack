import Advertise from "@/components/shared/Advertise"
import PostCard from "@/components/shared/PostCard"
import { Button } from "@/components/ui/button"
import { ArrowRight, ChevronLeft, ChevronRight, ThumbsUp, ThumbsDown, Share2, Calendar, TrendingUp, Users, MessageCircle } from "lucide-react"
import React, { useEffect, useState, useRef } from "react"
import { useSelector } from "react-redux"
import resolveImageUrl from "../utils/imageResolver"
import { computePersonalizedList } from "../utils/personalization"
import { Link, useNavigate } from "react-router-dom"

const Home = () => {
  const [posts, setPosts] = useState([])
  const [currentCategoryIndex, setCurrentCategoryIndex] = useState(0)
  const categoriesRef = useRef(null)
  
  // New state for functionality
  const [showTopFive, setShowTopFive] = useState(false)
  const [showInterestSelector, setShowInterestSelector] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [filteredPosts, setFilteredPosts] = useState([])
  const [topFivePosts, setTopFivePosts] = useState([])
  const [userInterests, setUserInterests] = useState([])
  const [personalizedPosts, setPersonalizedPosts] = useState(null)
  const [trendingPosts, setTrendingPosts] = useState([])
  const currentUser = useSelector((state) => state.user.currentUser)

  // News categories with emojis
  const categories = [
    { name: "World", emoji: "🌍", count: "1.2k stories" },
    { name: "Sports", emoji: "⚽", count: "845 stories" },
    { name: "Tech", emoji: "💻", count: "967 stories" },
    { name: "Entertainment", emoji: "🎬", count: "723 stories" },
    { name: "Kids", emoji: "👦", count: "234 stories" },
    { name: "Seniors", emoji: "👴", count: "156 stories" },
    { name: "Health", emoji: "🏥", count: "445 stories" },
    { name: "Business", emoji: "💼", count: "678 stories" }
  ]

  // Sample poll data
  const [pollData, setPollData] = useState({
    question: "Which news format do you prefer?",
    options: [
      { text: "Short summaries", votes: 45, percentage: 32 },
      { text: "Detailed articles", votes: 67, percentage: 48 },
      { text: "Video reports", votes: 28, percentage: 20 }
    ],
    totalVotes: 140
  })

  const [selectedPollOption, setSelectedPollOption] = useState(null)

  console.log("Home component loaded, posts count:", posts.length)

  // Top 5 News Logic
  const handleViewTopFive = () => {
    if (posts.length > 0) {
      // Sort posts by date or popularity (using updatedAt for now)
      const sortedPosts = [...posts]
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 5)
      setTopFivePosts(sortedPosts)
      setShowTopFive(true)
      setSelectedCategory(null)
      setShowInterestSelector(false)
    }
  }

  // Interest Selection Logic
  const handleChooseByInterest = () => {
    setShowInterestSelector(true)
    setShowTopFive(false)
    setSelectedCategory(null)
  }

  // Category Selection Logic
  const handleCategorySelect = (category) => {
    setSelectedCategory(category)
    setShowTopFive(false)
    setShowInterestSelector(false)
    
    // Filter posts by category (in real app, this would be an API call)
    // For now, we'll simulate filtering by checking if category name appears in title or content
    const filtered = posts.filter(post => 
      post.title.toLowerCase().includes(category.name.toLowerCase()) ||
      post.content?.toLowerCase().includes(category.name.toLowerCase()) ||
      post.category?.toLowerCase() === category.name.toLowerCase()
    )
    setFilteredPosts(filtered)
  }

  // Interest Toggle Logic
  const toggleInterest = (categoryName) => {
    setUserInterests(prev => {
      if (prev.includes(categoryName)) {
        return prev.filter(interest => interest !== categoryName)
      } else {
        return [...prev, categoryName]
      }
    })
  }

  // Apply Interest Filter
  const applyInterestFilter = () => {
    if (userInterests.length === 0) {
      setFilteredPosts(posts)
    } else {
      const filtered = posts.filter(post => 
        userInterests.some(interest => 
          post.title.toLowerCase().includes(interest.toLowerCase()) ||
          post.content?.toLowerCase().includes(interest.toLowerCase()) ||
          post.category?.toLowerCase() === interest.toLowerCase()
        )
      )
      setFilteredPosts(filtered)
    }
    setShowInterestSelector(false)
    setSelectedCategory({ name: 'Your Interests', emoji: '⭐' })
  }

  // Clear all filters
  const clearFilters = () => {
    setShowTopFive(false)
    setShowInterestSelector(false)
    setSelectedCategory(null)
    setFilteredPosts([])
    setUserInterests([])
  }

  // Scroll categories carousel
  const scrollCategories = (direction) => {
    if (categoriesRef.current) {
      const scrollAmount = 200
      categoriesRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      })
    }
  }

  // Handle poll voting
  const handlePollVote = (optionIndex) => {
    if (selectedPollOption === null) {
      setSelectedPollOption(optionIndex)
      // Update vote counts (in real app, this would be an API call)
      setPollData(prev => ({
        ...prev,
        totalVotes: prev.totalVotes + 1,
        options: prev.options.map((option, index) => 
          index === optionIndex 
            ? { ...option, votes: option.votes + 1 }
            : option
        )
      }))
    }
  }

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        // fetch more posts to have better candidates for personalization
        const res = await fetch("/api/post/getposts?limit=12")
        const data = await res.json()

        if (res.ok) {
          setPosts(data.posts || [])
          console.log("Posts loaded successfully:", (data.posts || []).length, "posts")
          // After loading general posts, try to compute weighted personalization
          try {
            const viewedRaw = localStorage.getItem('viewedCategories')
            const viewed = viewedRaw ? JSON.parse(viewedRaw) : []
            const engRaw = localStorage.getItem('postEngagements')
            const engagements = engRaw ? JSON.parse(engRaw) : {}

                // Prepare candidate pool: always use fetched posts; if a top viewed category exists, include category candidates
                let candidatesMap = new Map()
                ;(data.posts || []).forEach(p => candidatesMap.set(p._id, p))

                if (viewed && viewed.length > 0) {
                  const topCategory = viewed[0]
                  try {
                    const catRes = await fetch(`/api/post/getposts?category=${encodeURIComponent(topCategory)}&limit=8`)
                    if (catRes.ok) {
                      const catData = await catRes.json()
                      ;(catData.posts || []).forEach(p => candidatesMap.set(p._id, p))
                    }
                  } catch (err) {
                    // ignore category fetch failures
                  }
                }

                let candidates = Array.from(candidatesMap.values())

                // Exclude posts uploaded by current user from personalized candidates
                if (currentUser && currentUser._id) {
                  candidates = candidates.filter((p) => String(p.userId) !== String(currentUser._id))
                }

                // Exclude very recent posts (created within excludeRecentDays)
                const excludeRecentDays = 3
                const daysSince = (dateStr) => {
                  if (!dateStr) return 365
                  const d = new Date(dateStr)
                  return (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24)
                }

                candidates = candidates.filter((p) => daysSince(p.createdAt || p.updatedAt) > excludeRecentDays)

                // Compute combined clicks (server + local) and sort by that to get top-read posts
                const withClicks = candidates.map((p) => {
                  const local = (engagements && engagements[p._id] && engagements[p._id].clicks) || 0
                  const server = p.numberOfClicks || 0
                  return { post: p, totalClicks: server + local }
                })

                withClicks.sort((a, b) => b.totalClicks - a.totalClicks)

                const topByClicks = withClicks.slice(0, 4).map((w) => w.post)
                setPersonalizedPosts(topByClicks)
          } catch (err) {
            console.warn('Personalization load failed', err)
          }
          // fetch trending posts for sidebar
          try {
            const tRes = await fetch(`/api/post/trending?limit=4`)
            if (tRes.ok) {
              const tData = await tRes.json()
              setTrendingPosts(tData.posts || [])
            }
          } catch (err) {
            console.warn('Could not load trending posts', err)
          }
        } else {
          console.error("API error:", data.message || "Failed to fetch posts")
          // Set empty array as fallback
          setPosts([])
        }
      } catch (error) {
        console.error("Fetch error:", error.message)
        // Set empty array as fallback
        setPosts([])
      }
    }

    fetchPosts()
  }, [])

  // Recompute personalized list when local storage engagements or viewed categories change,
  // or when the window regains focus (so clicks made on other pages update For You).
  useEffect(() => {
    const refreshPersonalization = async () => {
      try {
        const viewedRaw = localStorage.getItem('viewedCategories')
        const viewed = viewedRaw ? JSON.parse(viewedRaw) : []
        const engRaw = localStorage.getItem('postEngagements')
        const engagements = engRaw ? JSON.parse(engRaw) : {}

        // Build candidate pool from currently loaded posts
        let candidatesMap = new Map()
        (posts || []).forEach(p => candidatesMap.set(p._id, p))

        let candidates = Array.from(candidatesMap.values())

        // Exclude posts uploaded by current user from personalized candidates
        if (currentUser && currentUser._id) {
          candidates = candidates.filter((p) => String(p.userId) !== String(currentUser._id))
        }

        // Exclude very recent posts
        const excludeRecentDays = 3
        const daysSince = (dateStr) => {
          if (!dateStr) return 365
          const d = new Date(dateStr)
          return (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24)
        }
        candidates = candidates.filter((p) => daysSince(p.createdAt || p.updatedAt) > excludeRecentDays)

        // Sort by combined clicks (server + local)
        const withClicks = candidates.map((p) => {
          const local = (engagements && engagements[p._id] && engagements[p._id].clicks) || 0
          const server = p.numberOfClicks || 0
          return { post: p, totalClicks: server + local }
        })
        withClicks.sort((a, b) => b.totalClicks - a.totalClicks)
        const topByClicks = withClicks.slice(0, 4).map((w) => w.post)
        setPersonalizedPosts(topByClicks)
      } catch (err) {
        console.warn('Personalization refresh failed', err)
      }
    }

    const onStorage = (e) => {
      if (!e.key) return
      if (e.key === 'postEngagements' || e.key === 'viewedCategories') {
        refreshPersonalization()
      }
    }

    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', refreshPersonalization)

    // Also refresh once immediately if posts are present
    if (posts && posts.length > 0) refreshPersonalization()

    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', refreshPersonalization)
    }
  }, [posts, currentUser])

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 leading-tight">
            Skip the Noise.<br />
            <span className="text-yellow-300">Catch What Matters.</span>
          </h1>
          <p className="text-lg sm:text-xl md:text-2xl mb-8 sm:mb-10 text-blue-100 max-w-3xl mx-auto">
            Top stories, simplified. For everyone.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              onClick={handleViewTopFive}
              className="bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-3 px-6 sm:px-8 rounded-full text-base sm:text-lg shadow-lg transform hover:scale-105 transition-all duration-200 w-full sm:w-auto"
            >
              📰 View Today's Top 5
            </Button>
            <Button 
              onClick={handleChooseByInterest}
              variant="outline" 
              className="border-2 border-white text-black hover:bg-white hover:text-blue-800 font-semibold py-3 px-6 sm:px-8 rounded-full text-base sm:text-lg w-full sm:w-auto"
            >
              🎯 Choose News by Interest
            </Button>
          </div>
        </div>
      </section>

      {/* Categories Carousel */}
      <section className="py-8 sm:py-12 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-black">Explore Categories</h2>
            <div className="hidden sm:flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => scrollCategories('left')}
                className="rounded-full p-2"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => scrollCategories('right')}
                className="rounded-full p-2"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          <div 
            ref={categoriesRef}
            className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {categories.map((category, index) => (
              <div 
                key={index}
                onClick={() => handleCategorySelect(category)}
                className="flex-none bg-gradient-to-br from-gray-50 to-gray-100 hover:from-blue-50 hover:to-blue-100 rounded-xl p-4 sm:p-6 text-center cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 min-w-[140px] sm:min-w-[160px]"
              >
                <div className="text-3xl sm:text-4xl mb-2">{category.emoji}</div>
                <h3 className="font-semibold text-black text-sm sm:text-base mb-1">{category.name}</h3>
                <p className="text-xs sm:text-sm text-gray-500">{category.count}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interest Selector Modal */}
      {showInterestSelector && (
        <section className="py-8 sm:py-12 bg-blue-50 border-y-2 border-blue-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-black mb-4">🎯 Choose Your News Interests</h2>
              <p className="text-gray-600">Select the topics you're most interested in to get personalized news</p>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
              {categories.map((category, index) => (
                <button
                  key={index}
                  onClick={() => toggleInterest(category.name)}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                    userInterests.includes(category.name)
                      ? 'border-blue-500 bg-blue-100 shadow-md'
                      : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  <div className="text-2xl mb-2">{category.emoji}</div>
                  <h3 className="font-semibold text-black text-sm">{category.name}</h3>
                </button>
              ))}
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={applyInterestFilter}
                className="bg-blue-600 hover:bg-blue-700 text-white"
                disabled={userInterests.length === 0}
              >
                View {userInterests.length > 0 ? `${userInterests.length} Selected` : 'Selected'} Topics
              </Button>
              <Button 
                onClick={clearFilters}
                variant="outline"
                className="border-gray-300"
              >
                Cancel
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Top 5 News Section */}
      {showTopFive && (
        <section className="py-8 sm:py-12 bg-yellow-50 border-y-2 border-yellow-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-black mb-4">📰 Today's Top 5 News</h2>
              <p className="text-gray-600">The most important stories you need to know today</p>
              <Button 
                onClick={clearFilters}
                variant="outline"
                className="mt-4"
              >
                ← Back to All News
              </Button>
            </div>
            
            <div className="space-y-6">
              {topFivePosts.map((post, index) => (
                <div key={post._id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
                  <div className="flex flex-col sm:flex-row">
                    <div className="sm:w-1/3">
                      <img 
                        src={resolveImageUrl(post)} 
                        alt={post.title}
                        className="w-full h-48 sm:h-full object-cover"
                      />
                    </div>
                    <div className="p-6 sm:w-2/3">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="bg-yellow-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                          #{index + 1} TOP STORY
                        </span>
                        <span className="text-sm text-gray-500">
                          {new Date(post.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-black mb-3">{post.title}</h3>
                      <p className="text-gray-600 mb-4 line-clamp-3">
                        {post.content?.substring(0, 200)}...
                      </p>
                      <Link to={`/post/${post.slug}`}>
                        <Button size="sm">Read Full Story</Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Filtered Category Results */}
      {selectedCategory && !showTopFive && !showInterestSelector && (
        <section className="py-8 sm:py-12 bg-green-50 border-y-2 border-green-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-black mb-4">
                {selectedCategory.emoji} {selectedCategory.name} News
              </h2>
              <p className="text-gray-600">
                {filteredPosts.length} stories found in {selectedCategory.name}
              </p>
              <Button 
                onClick={clearFilters}
                variant="outline"
                className="mt-4"
              >
                ← Back to All Categories
              </Button>
            </div>
            
            {filteredPosts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPosts.map((post) => (
                  <QuickNewsCard key={post._id} post={post} isPopular={false} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📰</div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">No stories found</h3>
                <p className="text-gray-600 mb-4">
                  We couldn't find any stories in the {selectedCategory.name} category right now.
                </p>
                <Button onClick={clearFilters}>
                  Browse All News
                </Button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Quick News Cards - Only show when no filter is active */}
      {!showTopFive && !showInterestSelector && !selectedCategory && (
        <section className="py-8 sm:py-12 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6 sm:mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-black">Breaking Now</h2>
              <div className="flex items-center gap-2 text-red-500">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Live</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {posts.slice(0, 8).map((post, index) => (
                <QuickNewsCard key={post._id} post={post} isPopular={index < 2} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* For You Section - Only show when no filter is active */}
      {!showTopFive && !showInterestSelector && !selectedCategory && (
        <section className="py-8 sm:py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-6 sm:mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-black">For You</h2>
              <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded-full">Personalized</span>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
              <div className="lg:col-span-2">
                {/* Featured top-clicked post */}
                {(() => {
                  const source = (personalizedPosts && personalizedPosts.length > 0) ? personalizedPosts : computePersonalizedList(posts, [], {}, { excludeRecentDays: 3 })
                  const filtered = source.filter(p => !(currentUser && currentUser._id && String(p.userId) === String(currentUser._id)))
                  const top4 = filtered.slice(0, 4)
                  const featured = top4[0]
                  const others = top4.slice(1)

                  return (
                    <>
                      {featured ? (
                        <div key={featured._id} className="mb-4 bg-white rounded-xl shadow-md overflow-hidden">
                          <div className="grid grid-cols-1 md:grid-cols-2">
                            <div className="md:col-span-1">
                              <img src={resolveImageUrl(featured)} alt={featured.title} className="w-full h-64 md:h-full object-cover" />
                            </div>
                            <div className="p-6 md:col-span-1 flex flex-col">
                              <div className="flex items-center justify-between mb-3">
                                <div className="text-sm text-gray-500">{new Date(featured.updatedAt).toLocaleDateString()}</div>
                                <div className="text-xs font-semibold text-white bg-gradient-to-r from-orange-500 to-red-500 px-3 py-1 rounded">📈 TOP PICK</div>
                              </div>
                              <h3 className="text-2xl font-bold text-black mb-3">{featured.title}</h3>
                              <p className="text-gray-700 mb-4 line-clamp-4">{featured.content?.substring(0, 220)}...</p>
                              <div className="mt-auto">
                                <Button size="md" onClick={() => {
                                  try {
                                    const key = 'postEngagements'
                                    const raw = localStorage.getItem(key)
                                    const eng = raw ? JSON.parse(raw) : {}
                                    eng[featured._id] = eng[featured._id] || { views: 0, timeSpent: 0, clicks: 0, lastViewed: null }
                                    eng[featured._id].clicks = (eng[featured._id].clicks || 0) + 1
                                    localStorage.setItem(key, JSON.stringify(eng))
                                  } catch (err) {}
                                  try { fetch(`/api/post/click/${featured._id}`, { method: 'PUT', credentials: 'include' }).catch(() => {}) } catch(e) {}
                                  window.location.href = `/post/${featured.slug}`
                                }}>Read Full Story</Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : null}

                      {/* Other top posts */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                        {others.map((post, idx) => (
                          <PersonalizedCard key={post._id} post={post} badge={idx === 0 ? 'Popular' : null} />
                        ))}
                      </div>
                    </>
                  )
                })()}
              </div>
              
              {/* Sidebar */}
              <div className="space-y-6">
                {/* Trending Topics */}
                <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 sm:p-6">
                  <h3 className="font-bold text-black mb-4 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-orange-500" />
                    Trending Topics
                  </h3>
                  <div className="space-y-2">
                    {["Climate Summit 2024", "Tech Innovation", "Sports Championship", "Movie Awards"].map((topic, index) => (
                      <div key={index} className="flex items-center justify-between py-2 border-b border-orange-100 last:border-0">
                        <span className="text-sm text-gray-700">{topic}</span>
                        <span className="text-xs text-orange-600 font-medium">#{index + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Trending Articles (from backend) */}
                <div className="bg-white rounded-xl p-4 sm:p-6 border">
                  <h3 className="font-bold text-black mb-4 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-red-500" />
                    Trending Articles
                  </h3>
                  <div className="space-y-3">
                    {trendingPosts && trendingPosts.length > 0 ? (
                      trendingPosts.map((t) => (
                        <Link key={t._id} to={`/post/${t.slug}`} className="block">
                          <div className="flex items-center gap-3 py-2 border-b last:border-0">
                            <img src={resolveImageUrl(t)} alt={t.title} className="w-16 h-12 object-cover rounded" />
                            <div className="flex-1">
                              <div className="text-sm font-medium text-gray-800 line-clamp-2">{t.title}</div>
                              <div className="text-xs text-gray-500">{new Date(t.updatedAt).toLocaleDateString()}</div>
                            </div>
                          </div>
                        </Link>
                      ))
                    ) : (
                      <div className="text-sm text-gray-500">No trending articles right now.</div>
                    )}
                  </div>
                </div>

                {/* Community Stats */}
                <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-4 sm:p-6">
                  <h3 className="font-bold text-black mb-4 flex items-center gap-2">
                    <Users className="h-5 w-5 text-green-500" />
                    Community Today
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Active Readers</span>
                      <span className="font-bold text-green-600">2,847</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Stories Published</span>
                      <span className="font-bold text-blue-600">47</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Comments</span>
                      <span className="font-bold text-purple-600">1,205</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Community Zone - Only show when no filter is active */}
      {!showTopFive && !showInterestSelector && !selectedCategory && (
        <section className="py-8 sm:py-12 bg-gradient-to-r from-purple-50 to-pink-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl sm:text-2xl font-bold text-black text-center mb-8">Community Zone</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
              {/* Poll of the Day */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="font-bold text-black mb-4 flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-purple-500" />
                  Poll of the Day
                </h3>
                <p className="text-gray-700 mb-4 font-medium">{pollData.question}</p>
                <div className="space-y-3">
                  {pollData.options.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => handlePollVote(index)}
                      disabled={selectedPollOption !== null}
                      className={`w-full text-left p-3 rounded-lg border transition-all duration-200 ${
                        selectedPollOption === index 
                          ? 'bg-purple-100 border-purple-300' 
                          : selectedPollOption !== null 
                            ? 'bg-gray-50 border-gray-200' 
                            : 'hover:bg-purple-50 border-gray-200 hover:border-purple-200'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{option.text}</span>
                        {selectedPollOption !== null && (
                          <span className="text-xs text-purple-600 font-bold">{Math.round((option.votes / pollData.totalVotes) * 100)}%</span>
                        )}
                      </div>
                      {selectedPollOption !== null && (
                        <div className="mt-2 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-purple-500 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${(option.votes / pollData.totalVotes) * 100}%` }}
                          ></div>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
                {selectedPollOption !== null && (
                  <p className="text-xs text-gray-500 mt-3">Thanks for voting! {pollData.totalVotes} total votes</p>
                )}
              </div>

              {/* Reader Comment of the Day */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="font-bold text-black mb-4 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-pink-500" />
                  Reader Comment of the Day
                </h3>
                <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg p-4 mb-4">
                  <p className="text-gray-700 italic mb-3">"This platform has completely changed how I consume news. The simplified format makes it easy to stay informed without getting overwhelmed."</p>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full flex items-center justify-center text-white font-bold text-sm">
                      MK
                    </div>
                    <div>
                      <p className="text-sm font-medium text-black">Maya K.</p>
                      <p className="text-xs text-gray-500">Regular Reader</p>
                    </div>
                  </div>
                </div>
                <Button variant="outline" className="w-full">
                  Share Your Thoughts
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Original Advertisement - Only show when no filter is active */}
      {!showTopFive && !showInterestSelector && !selectedCategory && (
        <div className="p-3 bg-white">
          <Advertise />
        </div>
      )}

      {/* Recent Posts Section (Original) - Only show when no filter is active */}
      {!showTopFive && !showInterestSelector && !selectedCategory && (
        <div className="max-w-6xl mx-auto p-3 flex flex-col gap-8 py-7">
          {posts && posts.length > 0 && (
            <div className="flex flex-col gap-6">
              <h2 className="text-xl sm:text-2xl font-bold text-black text-center sm:text-left">Recent Posts</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {posts.map((post) => (
                  <PostCard key={post._id} post={post} />
                ))}
              </div>
              <Link
                to={"/search"}
                className="text-base sm:text-lg hover:underline text-center font-semibold"
              >
                View all news
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Quick News Card Component
const QuickNewsCard = ({ post, isPopular }) => {
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(false)
  const [reactions, setReactions] = useState({
    likes: Math.floor(Math.random() * 50) + 10,
    dislikes: Math.floor(Math.random() * 5) + 1
  })
  const [userReaction, setUserReaction] = useState(null)

  const handleReaction = (type) => {
    if (userReaction === type) {
      setUserReaction(null)
      setReactions(prev => ({ ...prev, [type === 'like' ? 'likes' : 'dislikes']: prev[type === 'like' ? 'likes' : 'dislikes'] - 1 }))
    } else {
      if (userReaction) {
        setReactions(prev => ({ ...prev, [userReaction === 'like' ? 'likes' : 'dislikes']: prev[userReaction === 'like' ? 'likes' : 'dislikes'] - 1 }))
      }
      setUserReaction(type)
      setReactions(prev => ({ ...prev, [type === 'like' ? 'likes' : 'dislikes']: prev[type === 'like' ? 'likes' : 'dislikes'] + 1 }))
    }
  }

  const truncateTitle = (title, maxWords = 10) => {
    const words = title.split(' ')
    return words.length > maxWords ? words.slice(0, maxWords).join(' ') + '...' : title
  }

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group">
      {isPopular && (
        <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold px-3 py-1">
          🔥 POPULAR
        </div>
      )}
      
      <div className="relative">
                      <img 
                        src={resolveImageUrl(post)} 
                        alt={post.title}
                        className="w-full h-32 sm:h-40 object-cover group-hover:scale-105 transition-transform duration-200"
                      />
        <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
          {new Date(post.updatedAt).toLocaleDateString()}
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-black text-sm sm:text-base mb-2 line-clamp-2">
          {truncateTitle(post.title)}
        </h3>
        
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {expanded ? post.content?.substring(0, 200) + '...' : post.content?.substring(0, 80) + '...'}
        </p>

        {/* Reactions */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => handleReaction('like')}
              className={`flex items-center gap-1 text-xs transition-colors ${userReaction === 'like' ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'}`}
            >
              <ThumbsUp className="h-3 w-3" />
              {reactions.likes}
            </button>
            <button 
              onClick={() => handleReaction('dislike')}
              className={`flex items-center gap-1 text-xs transition-colors ${userReaction === 'dislike' ? 'text-red-600' : 'text-gray-500 hover:text-red-600'}`}
            >
              <ThumbsDown className="h-3 w-3" />
              {reactions.dislikes}
            </button>
            <button className="flex items-center gap-1 text-xs text-gray-500 hover:text-green-600 transition-colors">
              <Share2 className="h-3 w-3" />
              Share
            </button>
          </div>
        </div>

        <Button
          size="sm"
          className="w-full text-xs"
          onClick={() => {
            try {
              const key = 'postEngagements'
              const raw = localStorage.getItem(key)
              const eng = raw ? JSON.parse(raw) : {}
              eng[post._id] = eng[post._id] || { views: 0, timeSpent: 0, clicks: 0, lastViewed: null }
              eng[post._id].clicks = (eng[post._id].clicks || 0) + 1
              localStorage.setItem(key, JSON.stringify(eng))
            } catch (err) {
              // ignore
            }
            // Increment server-side click counter (fire-and-forget)
            try {
              fetch(`/api/post/click/${post._id}`, { method: 'PUT', credentials: 'include' }).catch(() => {})
            } catch (e) {
              // ignore
            }

            navigate(`/post/${post.slug}`)
          }}
        >
          Read More
        </Button>
      </div>
    </div>
  )
}

// Personalized Card Component
const PersonalizedCard = ({ post, badge }) => {
  const navigate = useNavigate()

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
      {badge && (
        <div className={`text-white text-xs font-bold px-3 py-1 ${
          badge === 'Trending' ? 'bg-gradient-to-r from-orange-500 to-red-500' : 'bg-gradient-to-r from-blue-500 to-purple-500'
        }`}>
          {badge === 'Trending' ? '📈 TRENDING' : '⭐ POPULAR'}
        </div>
      )}
      
      <div className="relative">
        <img 
          src={resolveImageUrl(post)} 
          alt={post.title}
          className="w-full h-40 sm:h-48 object-cover"
        />
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-black text-base mb-2 line-clamp-2">
          {post.title}
        </h3>
        
        <p className="text-gray-600 text-sm mb-3 line-clamp-3">
          {post.content?.substring(0, 120) + '...'}
        </p>

        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
          <span>{new Date(post.updatedAt).toLocaleDateString()}</span>
          <span>{Math.floor(Math.random() * 10) + 2} min read</span>
        </div>

        <Button
          size="sm"
          className="w-full"
          onClick={() => {
            try {
              const key = 'postEngagements'
              const raw = localStorage.getItem(key)
              const eng = raw ? JSON.parse(raw) : {}
              eng[post._id] = eng[post._id] || { views: 0, timeSpent: 0, clicks: 0, lastViewed: null }
              eng[post._id].clicks = (eng[post._id].clicks || 0) + 1
              localStorage.setItem(key, JSON.stringify(eng))
            } catch (err) {
              // ignore
            }
            try {
              fetch(`/api/post/click/${post._id}`, { method: 'PUT', credentials: 'include' }).catch(() => {})
            } catch (e) {
              // ignore
            }
            navigate(`/post/${post.slug}`)
          }}
        >
          Read Full Story
        </Button>
      </div>
    </div>
  )
}

const FeatureCard = ({ title, description, icon }) => {
  return (
    <div className="p-4 sm:p-6 bg-gray-100 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 text-center">
      <div className="text-4xl sm:text-5xl mb-3 sm:mb-4">{icon}</div>
      <h3 className="text-lg sm:text-xl md:text-2xl font-semibold text-black mb-2">{title}</h3>
      <p className="text-sm sm:text-base text-gray-600">{description}</p>
    </div>
  )
}

export default Home

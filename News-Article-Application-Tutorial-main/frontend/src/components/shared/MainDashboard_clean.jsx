import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import DashboardCard from "./DashboardCard"
import { convertToReadableFormat } from "@/lib/utils"
import { Button } from "../ui/button"
import { Link } from "react-router-dom"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table"
import postEventManager from "../../utils/postEventManager"
import resolveImageUrl from "../../utils/imageResolver"

const MainDashboard = () => {
  const [users, setUsers] = useState([])
  const [comments, setComments] = useState([])
  const [posts, setPosts] = useState([])

  const [totalUsers, setTotalUsers] = useState(0)
  const [totalPosts, setTotalPosts] = useState(0)
  const [totalComments, setTotalComments] = useState(0)
  const [lastMonthUsers, setLastMonthUsers] = useState(0)
  const [lastMonthPosts, setLastMonthPosts] = useState(0)
  const [lastMonthComments, setLastMonthComments] = useState(0)

  const { currentUser } = useSelector((state) => state.user)

  const getProfileSrc = (user) => {
    const defaultImg = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"
    if (!user?.profilePicture) return defaultImg
    try {
      const src = resolveImageUrl({ image: user.profilePicture })
      return src.includes('?') ? src : `${src}?v=${user.updatedAt}`
    } catch (err) {
      return defaultImg
    }
  }

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("/api/user/getusers?limit=5")
        const data = await res.json()

        if (res.ok) {
          setUsers(data.users)
          setTotalUsers(data.totalUsers)
          setLastMonthUsers(data.lastMonthUsers)
        }
      } catch (error) {
        console.log(error.message)
      }
    }

    const fetchPosts = async () => {
      try {
        const res = await fetch("/api/post/getposts?limit=5")
        const data = await res.json()

        if (res.ok) {
          setPosts(data.posts)
          setTotalPosts(data.totalPosts)
          setLastMonthPosts(data.lastMonthPosts)
        }
      } catch (error) {
        console.log(error.message)
      }
    }

    const fetchComments = async () => {
      try {
        const res = await fetch("/api/comment/getcomments?limit=5")
        const data = await res.json()

        if (res.ok) {
          setComments(data.comments)
          setTotalComments(data.totalComments)
          setLastMonthComments(data.lastMonthComments)
        }
      } catch (error) {
        console.log(error)
      }
    }

    if (currentUser.isAdmin) {
      fetchUsers()
      fetchPosts()
      fetchComments()
    }
  }, [currentUser])

  // Subscribe to post events (deletions, updates, etc.)
  useEffect(() => {
    const unsubscribe = postEventManager.subscribe((event) => {
      console.log('MainDashboard component received post event:', event)
      
      if (event.type === 'POST_DELETED') {
        setPosts(prevPosts => postEventManager.removePostFromArray(prevPosts, event.postId))
        setTotalPosts(prev => prev - 1)
      } else if (event.type === 'POST_CREATED') {
        setPosts(prevPosts => {
          const newPosts = postEventManager.addPostToArray(prevPosts, event.post)
          return newPosts.slice(0, 5)
        })
        setTotalPosts(prev => prev + 1)
      } else if (event.type === 'POST_UPDATED') {
        setPosts(prevPosts => postEventManager.updatePostInArray(prevPosts, event.post))
      }
    })

    return unsubscribe
  }, [])

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      {/* Dashboard Header */}
      <div className="bg-blue-50 p-4 mb-6 rounded-lg border-2 border-blue-200 text-center">
        <h1 className="text-2xl font-bold text-blue-800 mb-2">
          📊 Dashboard Overview
        </h1>
        <p className="text-slate-600 text-sm">
          Welcome back! Here are your statistics.
        </p>
      </div>
      
      {/* Statistics Cards */}
      <div className="flex flex-wrap gap-4 justify-center mb-8">
        <DashboardCard
          title="All Users"
          description={`${convertToReadableFormat(
            currentUser.createdAt
          )} - ${convertToReadableFormat(Date.now())}`}
          chartData={[{ value: totalUsers, fill: "blue" }]}
          chartConfig={{
            users: { label: "Users" },
          }}
          totalValue={totalUsers}
          lastMonthValue={lastMonthUsers}
          footerText={"Showing total users for all time"}
          endAngle={250}
        />

        <DashboardCard
          title="All Comments"
          description={`${convertToReadableFormat(
            currentUser.createdAt
          )} - ${convertToReadableFormat(Date.now())}`}
          chartData={[{ value: totalUsers, fill: "orange" }]}
          chartConfig={{
            users: { label: "Users" },
          }}
          totalValue={totalComments}
          lastMonthValue={lastMonthComments}
          footerText={"Showing total comments for all time"}
          endAngle={160}
        />

        <DashboardCard
          title="All Posts"
          description={`${convertToReadableFormat(
            currentUser.createdAt
          )} - ${convertToReadableFormat(Date.now())}`}
          chartData={[{ value: totalUsers, fill: "green" }]}
          chartConfig={{
            users: { label: "Users" },
          }}
          totalValue={totalPosts}
          lastMonthValue={lastMonthPosts}
          footerText={"Showing total posts for all time"}
          endAngle={110}
        />
      </div>

      {/* Data Tables */}
      <div className="flex flex-wrap gap-6 justify-center">
        {/* Recent Users */}
        <div className="bg-white shadow-lg rounded-lg p-6 w-full lg:w-auto min-w-96">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl font-bold text-slate-700">
              Recent Users
            </h1>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Link to="/dashboard?tab=users" className="text-white no-underline">
                See all
              </Link>
            </Button>
          </div>

          <Table>
            <TableCaption className="text-gray-500 mb-4">
              A list of your recent users.
            </TableCaption>
            <TableHeader>
              <TableRow className="border-b border-gray-200">
                <TableHead className="text-left font-medium text-gray-600">
                  User image
                </TableHead>
                <TableHead className="text-left font-medium text-gray-600">
                  Username
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user._id} className="border-b border-gray-100">
                  <TableCell className="py-3">
                    <img
                      src={getProfileSrc(user)}
                      alt={user.username}
                      className="w-10 h-10 object-cover bg-gray-200 rounded-full"
                    />
                  </TableCell>
                  <TableCell className="py-3 text-gray-700">
                    {user.username}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Recent Comments */}
        <div className="bg-white shadow-lg rounded-lg p-6 w-full lg:w-auto min-w-96">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl font-bold text-slate-700">
              Recent Comments
            </h1>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Link to="/dashboard?tab=comments" className="text-white no-underline">
                See all
              </Link>
            </Button>
          </div>

          <Table>
            <TableCaption className="text-gray-500 mb-4">
              A list of your recent comments.
            </TableCaption>
            <TableHeader>
              <TableRow className="border-b border-gray-200">
                <TableHead className="text-left font-medium text-gray-600">
                  Comments
                </TableHead>
                <TableHead className="text-left font-medium text-gray-600">
                  Likes
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {comments &&
                comments.map((comment) => (
                  <TableRow key={comment._id} className="border-b border-gray-100">
                    <TableCell className="py-3 max-w-xs">
                      <p className="line-clamp-2 text-gray-700">{comment.content}</p>
                    </TableCell>
                    <TableCell className="py-3 text-gray-700">
                      {comment.numberOfLikes}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>

        {/* Recent Posts */}
        <div className="bg-white shadow-lg rounded-lg p-6 w-full lg:w-auto min-w-96">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl font-bold text-slate-700">
              Recent Posts
            </h1>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Link to="/dashboard?tab=posts" className="text-white no-underline">
                See all
              </Link>
            </Button>
          </div>

          <Table>
            <TableCaption className="text-gray-500 mb-4">
              A list of your recent posts.
            </TableCaption>
            <TableHeader>
              <TableRow className="border-b border-gray-200">
                <TableHead className="text-left font-medium text-gray-600">
                  Post image
                </TableHead>
                <TableHead className="text-left font-medium text-gray-600">
                  Post Title
                </TableHead>
                <TableHead className="text-left font-medium text-gray-600">
                  Category
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts &&
                posts.map((post) => (
                  <TableRow key={post._id} className="border-b border-gray-100">
                    <TableCell className="py-3">
                      <img
                        src={resolveImageUrl(post)}
                        alt={post.title}
                        className="w-10 h-10 object-cover bg-gray-200 rounded-full"
                      />
                    </TableCell>
                    <TableCell className="py-3 max-w-xs text-gray-700">
                      <div className="truncate">{post.title}</div>
                    </TableCell>
                    <TableCell className="py-3">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                        {post.category}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}

export default MainDashboard

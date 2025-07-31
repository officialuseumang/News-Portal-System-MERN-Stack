import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table"
import { Link } from "react-router-dom"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog"
import { FaCheck } from "react-icons/fa"
import { RxCross2 } from "react-icons/rx"

const DashboardUsers = () => {
  const { currentUser } = useSelector((state) => state.user)

  const [users, setUsers] = useState([])
  // console.log(userPosts)

  const [showMore, setShowMore] = useState(true)
  const [userIdToToggle, setUserIdToToggle] = useState("")

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch(`/api/user/getusers`)

        const data = await res.json()

        if (res.ok) {
          setUsers(data.users)

          if (data.users.length < 9) {
            setShowMore(false)
          }
        }
      } catch (error) {
        console.log(error)
      }
    }

    if (currentUser.isAdmin) {
      fetchUsers()
    }
  }, [currentUser._id])

  const handleShowMore = async () => {
    const startIndex = users.length

    try {
      const res = await fetch(`/api/user/getusers?startIndex=${startIndex}`)

      const data = await res.json()

      if (res.ok) {
        setUsers((prev) => [...prev, ...data.users])

        if (data.users.length < 9) {
          setShowMore(false)
        }
      }
    } catch (error) {
      console.log(error.message)
    }
  }

  const handleToggleUserStatus = async () => {
    try {
      const res = await fetch(`/api/user/toggle-status/${userIdToToggle}`, {
        method: "PUT",
      })

      const data = await res.json()

      if (res.ok) {
        setUsers((prev) => 
          prev.map((user) => 
            user._id === userIdToToggle 
              ? { ...user, isActive: !user.isActive } 
              : user
          )
        )
        setUserIdToToggle("")
      } else {
        console.log(data.message)
      }
    } catch (error) {
      console.log(error.message)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center w-full p-3">
      {currentUser.isAdmin && users.length > 0 ? (
        <>
          <Table>
            <TableCaption>A list of your recent subscribers.</TableCaption>

            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">Joined On</TableHead>
                <TableHead>User Image</TableHead>
                <TableHead>Username</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Admin</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>

            {users.map((user) => (
              <TableBody className="divide-y" key={user._id}>
                <TableRow>
                  <TableCell>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </TableCell>

                  <TableCell>
                    <img
                      src={user.profilePicture ? (user.profilePicture.includes('?') ? user.profilePicture : `${user.profilePicture}?v=${user.updatedAt}`) : "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"}
                      alt={user.username}
                      className="w-10 h-10 object-cover bg-gray-500 rounded-full"
                    />
                  </TableCell>

                  <TableCell>{user.username}</TableCell>

                  <TableCell>{user.email}</TableCell>

                  <TableCell>
                    {user.isAdmin ? (
                      <FaCheck className="text-green-600" />
                    ) : (
                      <RxCross2 className="text-red-600" />
                    )}
                  </TableCell>

                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      user.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>

                  <TableCell>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <span
                          onClick={() => {
                            setUserIdToToggle(user._id)
                          }}
                          className={`font-medium hover:underline cursor-pointer ${
                            user.isActive ? 'text-red-600' : 'text-green-600'
                          }`}
                        >
                          {user.isActive ? 'Deactivate' : 'Activate'}
                        </span>
                      </AlertDialogTrigger>

                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            {user.isActive ? 'Deactivate User' : 'Activate User'}
                          </AlertDialogTitle>

                          <AlertDialogDescription>
                            {user.isActive 
                              ? 'This will prevent the user from signing in to their account. They will not be able to access the application until reactivated.'
                              : 'This will allow the user to sign in to their account and access the application again.'
                            }
                          </AlertDialogDescription>
                        </AlertDialogHeader>

                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            className={user.isActive ? 'bg-red-600' : 'bg-green-600'}
                            onClick={handleToggleUserStatus}
                          >
                            {user.isActive ? 'Deactivate' : 'Activate'}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              </TableBody>
            ))}
          </Table>

          {showMore && (
            <button
              onClick={handleShowMore}
              className="w-full text-blue-700 self-center text-sm py-7"
            >
              Show more
            </button>
          )}
        </>
      ) : (
        <p>You have no subscriber yet!</p>
      )}
    </div>
  )
}

export default DashboardUsers

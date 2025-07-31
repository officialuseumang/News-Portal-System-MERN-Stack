import React, { useEffect, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { FaSearch } from "react-icons/fa"
import { Button } from "../ui/button"
import { useDispatch, useSelector } from "react-redux"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { signOutSuccess } from "@/redux/user/userSlice"

const Header = () => {
  const dispatch = useDispatch()
  const location = useLocation()
  const navigate = useNavigate()

  const { currentUser } = useSelector((state) => state.user)

  const [searchTerm, setSearchTerm] = useState("")
  // console.log(searchTerm)

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search)

    const searchTermFromUrl = urlParams.get("searchTerm")

    if (searchTermFromUrl) {
      setSearchTerm(searchTermFromUrl)
    }
  }, [location.search])

  const handleSignout = async () => {
    try {
      const res = await fetch("/api/user/signout", {
        method: "POST",
      })

      const data = await res.json()

      if (!res.ok) {
        console.log(data.message)
      } else {
        dispatch(signOutSuccess())
      }
    } catch (error) {
      console.log(error)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const urlParams = new URLSearchParams(location.search)
    urlParams.set("searchTerm", searchTerm)

    const searchQuery = urlParams.toString()

    navigate(`/search?${searchQuery}`)
  }

  const getProfilePictureUrl = (url) => {
    if (!url || url.includes('pixabay.com')) return url
    // Add cache-busting parameter for local images only when the URL changes
    return url.includes('?') ? url : `${url}?v=${currentUser?.updatedAt || Date.now()}`
  }

  return (
    <header className="border-b border-slate-300 bg-white sticky top-0 z-50">
      <div className="flex justify-between items-center max-w-6xl mx-auto p-3 sm:p-4">
        <Link to={"/"}>
          <h1 className="font-bold text-base sm:text-xl md:text-2xl flex flex-wrap">
            <span className="text-blue-700">Morning</span>
            <span className="text-slate-900">Dispatch</span>
          </h1>
        </Link>

        <form
          className="p-2 sm:p-3 bg-slate-100 rounded-lg flex items-center flex-1 max-w-xs sm:max-w-md mx-4"
          onSubmit={handleSubmit}
        >
          <input
            type="text"
            placeholder="Search..."
            className="focus:outline-none bg-transparent w-full text-sm sm:text-base"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <button>
            <FaSearch className="text-slate-600 text-sm sm:text-base" />
          </button>
        </form>

        <ul className="flex gap-2 sm:gap-4 items-center">
          <Link to={"/"}>
            <li className="hidden lg:inline text-slate-700 hover:underline text-sm">
              Home
            </li>
          </Link>

          <Link to={"/about"}>
            <li className="hidden lg:inline text-slate-700 hover:underline text-sm">
              About
            </li>
          </Link>

          <Link to={"/news"}>
            <li className="hidden lg:inline text-slate-700 hover:underline text-sm">
              News Articles
            </li>
          </Link>
        </ul>

        {currentUser ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <div className="cursor-pointer">
                <img
                  src={getProfilePictureUrl(currentUser.profilePicture) || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"}
                  alt="user photo"
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover"
                  onError={(e) => {
                    e.target.src = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"
                  }}
                />
              </div>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-48 sm:w-60">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>

              <DropdownMenuSeparator className="bg-gray-400" />

              <DropdownMenuItem className="block font-semibold text-xs sm:text-sm">
                <div className="flex flex-col gap-1">
                  <span>@{currentUser.username}</span>
                  <span className="text-xs text-gray-500">@{currentUser.email}</span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuItem className="font-semibold mt-2 text-sm">
                <Link to="/dashboard?tab=profile">Profile</Link>
              </DropdownMenuItem>

              <DropdownMenuItem
                className="font-semibold mt-2 text-sm"
                onClick={handleSignout}
              >
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Link to={"/sign-in"}>
            <Button className="text-xs sm:text-sm px-3 sm:px-4 py-2">Sign In</Button>
          </Link>
        )}
      </div>
    </header>
  )
}

export default Header

import React, { useEffect, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { FaSearch } from "react-icons/fa"
import { HiMenu, HiX } from "react-icons/hi"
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSearchVisible, setIsSearchVisible] = useState(false)
  // console.log(searchTerm)

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search)

    const searchTermFromUrl = urlParams.get("searchTerm")

    if (searchTermFromUrl) {
      setSearchTerm(searchTermFromUrl)
    }
  }, [location.search])

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false)
      }
      if (window.innerWidth >= 640) {
        setIsSearchVisible(false)
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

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

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
  }

  const toggleSearch = () => {
    setIsSearchVisible(!isSearchVisible)
  }

  const closeSearch = () => {
    setIsSearchVisible(false)
  }

  return (
    <header className="border-b border-slate-300 bg-white sticky top-0 z-50">
      <div className="flex justify-between items-center max-w-6xl mx-auto p-3 sm:p-4">
        {/* Mobile Menu Button - Left side for mobile/tablet */}
        <div className="lg:hidden order-1">
          <button
            onClick={toggleMobileMenu}
            className="p-2 text-slate-700 hover:text-slate-900 focus:outline-none"
            aria-label="Toggle mobile menu"
          >
            {isMobileMenuOpen ? (
              <HiX className="h-6 w-6" />
            ) : (
              <HiMenu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Logo - Center for mobile/tablet, left for desktop */}
        <Link to={"/"} className="order-2 lg:order-1">
          <h1 className="font-bold text-base sm:text-xl md:text-2xl flex flex-wrap">
            <span className="text-blue-700">Morning</span>
            <span className="text-slate-900">Dispatch</span>
          </h1>
        </Link>

        {/* Search Form - Visible on sm+ screens */}
        <form
          className="hidden sm:flex p-2 sm:p-3 bg-slate-100 rounded-lg items-center flex-1 max-w-xs sm:max-w-md mx-4 order-3 lg:order-2"
          onSubmit={handleSubmit}
        >
          <input
            type="text"
            placeholder="Search..."
            className="focus:outline-none bg-transparent w-full text-sm sm:text-base"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <button type="submit">
            <FaSearch className="text-slate-600 text-sm sm:text-base" />
          </button>
        </form>

        {/* Mobile Search Icon - Visible only on <sm screens */}
        <div className="sm:hidden order-3">
          <button
            onClick={toggleSearch}
            className="p-2 text-slate-700 hover:text-slate-900 focus:outline-none"
            aria-label="Toggle search"
          >
            <FaSearch className="h-5 w-5" />
          </button>
        </div>

        {/* Desktop Navigation - Hidden on mobile/tablet */}
        <ul className="hidden lg:flex gap-2 sm:gap-4 items-center order-4 lg:order-3">
          <Link to={"/"}>
            <li className="text-slate-700 hover:underline text-sm">
              Home
            </li>
          </Link>

          <Link to={"/about"}>
            <li className="text-slate-700 hover:underline text-sm">
              About
            </li>
          </Link>

          <Link to={"/news"}>
            <li className="text-slate-700 hover:underline text-sm">
              News Articles
            </li>
          </Link>
        </ul>

        {/* User Profile/Sign In - Right side for all screens */}
        <div className="order-4 lg:order-4">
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
                  <Link to="/dashboard?tab=dashboard">Dashboard</Link>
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
      </div>

      {/* Mobile Search Overlay - Only visible on <sm screens */}
      <div
        className={`sm:hidden absolute top-full left-0 right-0 bg-white border-b border-slate-300 shadow-lg z-50 overflow-hidden transition-all duration-300 ease-in-out ${
          isSearchVisible ? 'max-h-20 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="p-4">
          <form
            className="flex items-center bg-slate-100 rounded-lg p-3"
            onSubmit={(e) => {
              handleSubmit(e)
              closeSearch()
            }}
          >
            <input
              type="text"
              placeholder="Search..."
              className="focus:outline-none bg-transparent w-full text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
            <button type="submit" className="ml-2">
              <FaSearch className="text-slate-600 text-sm" />
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${
          isMobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="bg-white border-t border-slate-300 shadow-lg">
          <div className="px-4 py-3 space-y-3">
            <Link
              to={"/"}
              onClick={closeMobileMenu}
              className="block text-slate-700 hover:text-slate-900 py-2 border-b border-slate-200 transition-colors duration-200"
            >
              Home
            </Link>

            <Link
              to={"/about"}
              onClick={closeMobileMenu}
              className="block text-slate-700 hover:text-slate-900 py-2 border-b border-slate-200 transition-colors duration-200"
            >
              About
            </Link>

            <Link
              to={"/news"}
              onClick={closeMobileMenu}
              className="block text-slate-700 hover:text-slate-900 py-2 border-b border-slate-200 transition-colors duration-200"
            >
              News Articles
            </Link>

            {!currentUser && (
              <Link
                to={"/sign-in"}
                onClick={closeMobileMenu}
                className="block w-full"
              >
                <Button className="w-full text-sm px-4 py-2 mt-2">Sign In</Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header

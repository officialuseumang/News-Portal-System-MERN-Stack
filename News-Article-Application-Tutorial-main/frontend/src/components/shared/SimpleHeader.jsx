import React, { useEffect, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { FaSearch } from "react-icons/fa"
import { Button } from "../ui/button"

const SimpleHeader = () => {
    const location = useLocation()
    const navigate = useNavigate()

    const [searchTerm, setSearchTerm] = useState("")

    useEffect(() => {
        const urlParams = new URLSearchParams(location.search)
        const searchTermFromUrl = urlParams.get("searchTerm")

        if (searchTermFromUrl) {
            setSearchTerm(searchTermFromUrl)
        }
    }, [location.search])

    const handleSubmit = (e) => {
        e.preventDefault()
        const urlParams = new URLSearchParams(location.search)
        urlParams.set("searchTerm", searchTerm)
        const searchQuery = urlParams.toString()
        navigate(`/search?${searchQuery}`)
    }

    return (
        <header className="bg-white shadow-sm border-b-2 border-gray-100">
            <div className="flex items-center justify-between max-w-6xl mx-auto p-4">
                {/* Logo */}
                <Link to="/" className="flex items-center">
                    <h1 className="text-2xl font-bold text-slate-800">
                        Morning <span className="text-red-600">Dispatch</span>
                    </h1>
                </Link>

                {/* Search Bar */}
                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                    <input
                        type="text"
                        placeholder="Search articles..."
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                        <FaSearch />
                    </Button>
                </form>

                {/* Navigation Links */}
                <nav className="flex items-center gap-4">
                    <Link to="/" className="text-slate-600 hover:text-slate-800">
                        Home
                    </Link>
                    <Link to="/about" className="text-slate-600 hover:text-slate-800">
                        About
                    </Link>
                    <Link to="/search" className="text-slate-600 hover:text-slate-800">
                        News
                    </Link>
                    <Link to="/sign-in">
                        <Button variant="outline">Sign In</Button>
                    </Link>
                </nav>
            </div>
        </header>
    )
}

export default SimpleHeader

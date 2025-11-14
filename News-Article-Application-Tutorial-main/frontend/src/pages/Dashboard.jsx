import BottomNavBar from "@/components/shared/BottomNavBar"
import DashboardComments from "@/components/shared/DashboardComments"
import DashboardPosts from "@/components/shared/DashboardPosts "
import DashboardProfile from "@/components/shared/DashboardProfile"
import DashboardSidebar from "@/components/shared/DashboardSidebar"
import DashboardUsers from "@/components/shared/DashboardUsers"
import MainDashboard from "@/components/shared/MainDashboard"
import React, { useEffect, useState } from "react"
import { useLocation } from "react-router-dom"
import { useSelector } from "react-redux"

const Dashboard = () => {
  const location = useLocation()
  const { currentUser } = useSelector((state) => state.user)
  
  // Initialize tab state directly from URL
  const getInitialTab = () => {
    const urlParams = new URLSearchParams(location.search)
    return urlParams.get("tab") || "dashboard"
  }
  
  const [tab, setTab] = useState(getInitialTab)

  console.log("Dashboard component rendering with tab:", tab)

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search)
    const tabFromUrl = urlParams.get("tab") || "dashboard"

    console.log('Dashboard - Tab from URL:', tabFromUrl)
    console.log('Dashboard - Current location:', location.search)
    console.log('Dashboard - Current user:', currentUser)

    setTab(tabFromUrl)
  }, [location.search])

  // Render content immediately
  const renderTabContent = () => {
    console.log("Rendering tab content for:", tab)
    switch (tab) {
      case "profile":
        console.log("Rendering DashboardProfile")
        return <DashboardProfile />
      case "posts":
        return <DashboardPosts />
      case "users":
        return <DashboardUsers />
      case "comments":
        return <DashboardComments />
      case "dashboard":
      default:
        return <MainDashboard />
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar */}
      <div className="md:w-64 md:fixed md:inset-y-0 hidden md:block">
        <DashboardSidebar />
      </div>

      {/* Main content */}
      <div className="flex-1 md:ml-64 mb-16 md:mb-0">
        {renderTabContent()}
      </div>

      {/* Bottom navigation bar for mobile */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50">
        <BottomNavBar />
      </div>
    </div>
  )
}

export default Dashboard

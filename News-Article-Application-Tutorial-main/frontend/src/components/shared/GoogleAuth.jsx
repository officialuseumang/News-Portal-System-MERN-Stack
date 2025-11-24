import React, { useState } from "react"
import { Button } from "../ui/button"
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth"
import { app, auth } from "@/firebase"
import { useDispatch } from "react-redux"
import { signInSuccess } from "@/redux/user/userSlice"
import { useNavigate } from "react-router-dom"

const GoogleAuth = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)

  // Check if Firebase is initialized
  if (!app || !auth) {
    return (
      <div>
        <Button
          type="button"
          className="bg-gray-400 w-full cursor-not-allowed"
          disabled
        >
          Google Auth Unavailable
        </Button>
        <p className="text-sm text-red-500 mt-2">
          Firebase configuration error. Check console for details.
        </p>
      </div>
    )
  } const handleGoogleClick = async () => {
    console.log("🔄 Google auth button clicked")
    setIsLoading(true)

    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({ prompt: "select_account" })

    try {
      console.log("🔄 Attempting Firebase signInWithPopup...")
      const firebaseResponse = await signInWithPopup(auth, provider)
      console.log("✅ Firebase auth success:", firebaseResponse.user)

      console.log("🔄 Sending user data to backend...")
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: 'include',
        body: JSON.stringify({
          name: firebaseResponse.user.displayName,
          email: firebaseResponse.user.email,
          profilePhotoUrl: firebaseResponse.user.photoURL,
        }),
      })

      console.log("📡 Backend response status:", res.status)
      const data = await res.json()
      console.log("📡 Backend response data:", data)

      if (res.ok) {
        console.log("✅ Authentication successful, dispatching to Redux")
        dispatch(signInSuccess(data))
        console.log("🏠 Navigating to home page")
        navigate("/")
      } else {
        console.error("❌ Backend returned error:", data)
        alert("Authentication failed: " + (data.message || "Unknown error"))
      }
    } catch (error) {
      console.error("❌ Google auth error:", error)

      // Handle specific Firebase errors
      let errorMessage = "Authentication failed. "
      if (error.code === 'auth/popup-blocked') {
        errorMessage += "Please allow popups for this site."
      } else if (error.code === 'auth/unauthorized-domain') {
        errorMessage += "Domain not authorized. Please contact support."
      } else if (error.code === 'auth/operation-not-allowed') {
        errorMessage += "Google sign-in is not enabled."
      } else if (error.code === 'auth/configuration-not-found') {
        errorMessage += "Firebase configuration error."
      } else {
        errorMessage += error.message
      }

      alert(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      <Button
        type="button"
        className={`w-full ${isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-500 hover:bg-green-600'}`}
        onClick={handleGoogleClick}
        disabled={isLoading}
      >
        {isLoading ? "Signing in..." : "Continue with Google"}
      </Button>
    </div>
  )
}

export default GoogleAuth

import React, { useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Input } from "../ui/input"
import { Button } from "../ui/button"
import {
  deleteUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  signOutSuccess,
  updateFailure,
  updateStart,
  updateSuccess,
} from "@/redux/user/userSlice"
import { useToast } from "@/hooks/use-toast"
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
import ProfilePicture from "./ProfilePicture"

const DashboardProfile = () => {
  const { currentUser, error, loading } = useSelector((state) => state.user)

  console.log("DashboardProfile component rendering")
  console.log("Current user in DashboardProfile:", currentUser)

  const dispatch = useDispatch()
  const { toast } = useToast()

  const [formData, setFormData] = useState({})
  const [refreshKey, setRefreshKey] = useState(0) // For forcing component refresh

  console.log("Current user profile picture:", currentUser?.profilePicture)

  // console.log(formData)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value })
  }

  const handleProfilePictureUpdate = async (newProfilePictureUrl) => {
    try {
      dispatch(updateStart())

      const updateProfile = {
        ...formData,
        profilePicture: newProfilePictureUrl,
        updatedAt: new Date().toISOString(), // Add timestamp for cache busting
      }

      console.log("Updating profile with new picture:", updateProfile)

      const res = await fetch(`/api/user/update/${currentUser._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // Include cookies for authentication
        body: JSON.stringify(updateProfile),
      })

      const data = await res.json()
      console.log("Profile picture update response:", data)

      if (data.success === false) {
        console.error("Profile picture update failed:", data.message)
        toast({ 
          title: "Update user failed. Please try again!",
          description: data.message || "Unknown error occurred",
          variant: "destructive"
        })
        dispatch(updateFailure(data.message))
      } else {
        console.log("Profile picture update successful:", data)
        
        // Update Redux state with new data including timestamp
        const updatedUser = {
          ...data,
          updatedAt: new Date().toISOString()
        }
        
        dispatch(updateSuccess(updatedUser))
        toast({ title: "Profile picture updated successfully." })
        
        // Force component refresh
        setRefreshKey(prev => prev + 1)
        
        // Clear browser cache for this image by adding timestamp
        if (data.profilePicture) {
          const img = new Image()
          img.src = `${data.profilePicture}?v=${Date.now()}`
        }
      }
    } catch (error) {
      toast({ title: "Update user failed. Please try again!" })
      dispatch(updateFailure(error.message))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      dispatch(updateStart())

      const updateProfile = {
        ...formData,
      }

      console.log("Updating profile with data:", updateProfile)

      const res = await fetch(`/api/user/update/${currentUser._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // Include cookies for authentication
        body: JSON.stringify(updateProfile),
      })

      const data = await res.json()

      if (data.success === false) {
        toast({ title: "Update user failed. Please try again!" })
        dispatch(updateFailure(data.message))
      } else {
        console.log("Profile update successful:", data)
        dispatch(updateSuccess(data))
        toast({ title: "User updated successfully." })
        
        // Force component refresh
        setRefreshKey(prev => prev + 1)
      }
    } catch (error) {
      toast({ title: "Update user failed. Please try again!" })
      dispatch(updateFailure(error.message))
    }
  }

  const handleDeleteUser = async () => {
    try {
      dispatch(deleteUserStart())

      const res = await fetch(`/api/user/delete/${currentUser._id}`, {
        method: "DELETE",
      })

      const data = await res.json()

      if (!res.ok) {
        dispatch(deleteUserFailure(data.message))
      } else {
        dispatch(deleteUserSuccess())
      }
    } catch (error) {
      console.log(error)
      dispatch(deleteUserFailure(error.message))
    }
  }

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

  return (
    <div 
      className="max-w-lg mx-auto p-3 w-full"
      style={{
        maxWidth: '32rem',
        margin: '0 auto',
        padding: '1rem',
        width: '100%'
      }}
    >
      <h1 
        className="my-7 text-center font-semibold text-3xl"
        style={{
          margin: '1.75rem 0',
          textAlign: 'center',
          fontWeight: '600',
          fontSize: '1.875rem',
          color: '#1f2937'
        }}
      >
        Update Your Profile
      </h1>

      <form 
        className="flex flex-col gap-4" 
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}
      >
        {/* Profile Picture with Facebook-style functionality */}
        <div 
          className="self-center"
          style={{
            alignSelf: 'center',
            marginBottom: '1rem'
          }}
        >
          <ProfilePicture
            key={refreshKey}
            size="w-32 h-32"
            showViewer={true}
            onImageUpdate={handleProfilePictureUpdate}
          />
        </div>

        <Input
          type="text"
          id="username"
          placeholder="username"
          defaultValue={currentUser.username}
          className="h-12 border border-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
          onChange={handleChange}
          style={{
            height: '3rem',
            border: '1px solid #94a3b8',
            borderRadius: '0.375rem',
            padding: '0.5rem 1rem',
            fontSize: '1rem'
          }}
        />

        <Input
          type="email"
          id="email"
          placeholder="email"
          defaultValue={currentUser.email}
          className="h-12 border border-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
          onChange={handleChange}
          style={{
            height: '3rem',
            border: '1px solid #94a3b8',
            borderRadius: '0.375rem',
            padding: '0.5rem 1rem',
            fontSize: '1rem'
          }}
        />

        <Input
          type="password"
          id="password"
          placeholder="password"
          className="h-12 border border-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
          onChange={handleChange}
          style={{
            height: '3rem',
            border: '1px solid #94a3b8',
            borderRadius: '0.375rem',
            padding: '0.5rem 1rem',
            fontSize: '1rem'
          }}
        />

        <Button 
          type="submit" 
          className="h-12 bg-green-600" 
          disabled={loading}
          style={{
            height: '3rem',
            backgroundColor: '#16a34a',
            color: 'white',
            borderRadius: '0.375rem',
            border: 'none',
            fontSize: '1rem',
            fontWeight: '500',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? "Loading..." : "Update Profile"}
        </Button>
      </form>

      <div 
        className="text-red-500 flex justify-between mt-5"
        style={{
          color: '#ef4444',
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: '1.25rem'
        }}
      >
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button 
              variant="ghost" 
              className="cursor-pointer"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#ef4444',
                cursor: 'pointer',
                padding: '0.5rem 1rem',
                fontSize: '1rem'
              }}
            >
              Delete Account
            </Button>
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>

              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your
                account and remove your data from our servers.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-red-600"
                onClick={handleDeleteUser}
                style={{
                  backgroundColor: '#dc2626',
                  color: 'white'
                }}
              >
                Continue
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Button
          variant="ghost"
          className="cursor-pointer"
          onClick={handleSignout}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#ef4444',
            cursor: 'pointer',
            padding: '0.5rem 1rem',
            fontSize: '1rem'
          }}
        >
          Sign Out
        </Button>
      </div>

      <p 
        className="text-red-600"
        style={{
          color: '#dc2626',
          marginTop: '1rem'
        }}
      >
        {error}
      </p>
    </div>
  )
}

export default DashboardProfile

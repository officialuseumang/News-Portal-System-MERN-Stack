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

const DashboardProfile = () => {
  const { currentUser, error, loading } = useSelector((state) => state.user)

  const profilePicRef = useRef()
  const dispatch = useDispatch()
  const { toast } = useToast()

  const [imageFile, setImageFile] = useState(null)
  const [imageFileUrl, setImageFileUrl] = useState(null)
  const [imageUploading, setImageUploading] = useState(false)
  const [formData, setFormData] = useState({})
  const [refreshKey, setRefreshKey] = useState(0) // For forcing image refresh

  console.log("Current user profile picture:", currentUser?.profilePicture)
  console.log("Image file URL:", imageFileUrl)

  const getProfilePictureUrl = (url) => {
    if (!url || url.includes('pixabay.com')) return url
    // Add cache-busting parameter for local images only when the URL changes
    return url.includes('?') ? url : `${url}?v=${currentUser?.updatedAt || Date.now()}`
  }

  // console.log(formData)

  const handleImageChange = (e) => {
    const file = e.target.files[0]

    // console.log(file)
    if (file) {
      setImageFile(file)
      setImageFileUrl(URL.createObjectURL(file))
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value })
  }

  const uploadImage = async () => {
    if (!imageFile) return currentUser.profilePicture

    try {
      setImageUploading(true)
      
      console.log("Starting image upload for profile picture...")
      
      // Create FormData for file upload
      const formDataUpload = new FormData()
      formDataUpload.append('image', imageFile)

      // Upload to our backend
      const uploadRes = await fetch('/api/upload/upload-profile-image', {
        method: 'POST',
        body: formDataUpload,
      })

      const uploadData = await uploadRes.json()
      console.log("Upload response:", uploadData)

      if (!uploadRes.ok) {
        throw new Error(uploadData.message || 'Upload failed')
      }

      setImageUploading(false)
      
      // Return the full server URL for the profile picture
      const fullImageUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${uploadData.imageUrl}`
      console.log("Profile picture URL:", fullImageUrl)
      return fullImageUrl
    } catch (error) {
      setImageUploading(false)
      toast({ title: "Image upload failed. Please try again!" })
      console.log("Image upload failed: ", error)
      return currentUser.profilePicture // Return current profile picture if upload fails
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      dispatch(updateStart())

      // wait for image upload
      const profilePicture = await uploadImage()

      const updateProfile = {
        ...formData,
        profilePicture,
      }

      console.log("Updating profile with data:", updateProfile)

      const res = await fetch(`/api/user/update/${currentUser._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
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
        
        // Clear the temporary image preview
        setImageFile(null)
        setImageFileUrl(null)
        
        // Force image refresh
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
    <div className="max-w-lg mx-auto p-3 w-full">
      <h1 className="my-7 text-center font-semibold text-3xl">
        Update Your Profile
      </h1>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <input
          type="file"
          accept="image/*"
          hidden
          ref={profilePicRef}
          onChange={handleImageChange}
        />

        <div className="w-32 h-32 self-center cursor-pointer overflow-hidden relative">
          <img
            key={refreshKey}
            src={
              imageFileUrl || 
              getProfilePictureUrl(currentUser.profilePicture) || 
              "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"
            }
            alt="Profile"
            className={`rounded-full w-full h-full object-cover border-8 border-gray-300 ${imageUploading ? 'opacity-60' : ''}`}
            onClick={() => profilePicRef.current.click()}
            onError={(e) => {
              console.log("Image failed to load:", e.target.src)
              e.target.src = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"
            }}
          />
          {imageUploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full">
              <div className="text-white text-xs">Uploading...</div>
            </div>
          )}
        </div>

        <Input
          type="text"
          id="username"
          placeholder="username"
          defaultValue={currentUser.username}
          className="h-12 border border-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
          onChange={handleChange}
        />

        <Input
          type="email"
          id="email"
          placeholder="email"
          defaultValue={currentUser.email}
          className="h-12 border border-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
          onChange={handleChange}
        />

        <Input
          type="password"
          id="password"
          placeholder="password"
          className="h-12 border border-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
          onChange={handleChange}
        />

        <Button type="submit" className="h-12 bg-green-600" disabled={loading || imageUploading}>
          {loading || imageUploading ? "Loading..." : "Update Profile"}
        </Button>
      </form>

      <div className="text-red-500 flex justify-between mt-5 ">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" className="cursor-pointer">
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
        >
          Sign Out
        </Button>
      </div>

      <p className="text-red-600">{error}</p>
    </div>
  )
}

export default DashboardProfile

import React, { useState, useEffect } from "react"
import { useSelector } from "react-redux"
import ProfilePictureViewer from "./ProfilePictureViewer"
import ProfilePictureCropper from "./ProfilePictureCropper"

const ProfilePicture = ({ 
  src, 
  alt = "Profile Picture", 
  size = "w-32 h-32", 
  className = "",
  showViewer = true,
  onImageUpdate = null 
}) => {
  const { currentUser } = useSelector((state) => state.user)
  const [showPictureViewer, setShowPictureViewer] = useState(false)
  const [showCropper, setShowCropper] = useState(false)
  const [imageKey, setImageKey] = useState(Date.now()) // Force image refresh

  // Update image key when currentUser changes
  useEffect(() => {
    setImageKey(Date.now())
  }, [currentUser?.profilePicture, currentUser?.updatedAt])

  const getProfilePictureUrl = (url) => {
    if (!url || url.includes('pixabay.com')) return url
    // Add timestamp to prevent caching issues
    const timestamp = currentUser?.updatedAt || imageKey
    return url.includes('?') ? `${url}&v=${timestamp}` : `${url}?v=${timestamp}`
  }

  const profilePictureUrl = src || 
    (currentUser ? getProfilePictureUrl(currentUser.profilePicture) : null) || 
    "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"

  const handleImageClick = () => {
    if (showViewer) {
      setShowPictureViewer(true)
    }
  }

  const handleChangeProfilePicture = () => {
    setShowPictureViewer(false)
    setShowCropper(true)
  }

  const handleImageCropped = (croppedImageUrl) => {
    setShowCropper(false)
    // Force image refresh
    setImageKey(Date.now())
    if (onImageUpdate) {
      onImageUpdate(croppedImageUrl)
    }
  }

  return (
    <>
      {/* Profile Picture Display */}
      <div className={`${size} ${className} cursor-pointer overflow-hidden relative`}>
        <img
          key={imageKey} // Force React to re-render the image
          src={profilePictureUrl}
          alt={alt}
          className="rounded-full w-full h-full object-cover border-4 border-gray-300 hover:opacity-90 transition-opacity"
          onClick={handleImageClick}
          onError={(e) => {
            e.target.src = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"
          }}
        />
      </div>

      {/* Profile Picture Viewer Modal */}
      {showPictureViewer && (
        <ProfilePictureViewer
          src={profilePictureUrl}
          alt={alt}
          onClose={() => setShowPictureViewer(false)}
          onChangeProfilePicture={handleChangeProfilePicture}
          showChangeButton={currentUser && onImageUpdate}
        />
      )}

      {/* Profile Picture Cropper Modal */}
      {showCropper && (
        <ProfilePictureCropper
          onClose={() => setShowCropper(false)}
          onImageCropped={handleImageCropped}
        />
      )}
    </>
  )
}

export default ProfilePicture

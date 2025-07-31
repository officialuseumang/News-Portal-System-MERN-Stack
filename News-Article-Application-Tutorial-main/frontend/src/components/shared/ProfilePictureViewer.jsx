import React from "react"
import { X, Camera } from "lucide-react"
import { Button } from "../ui/button"

const ProfilePictureViewer = ({ 
  src, 
  alt = "Profile Picture", 
  onClose, 
  onChangeProfilePicture,
  showChangeButton = false 
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-10"
        aria-label="Close"
      >
        <X className="h-8 w-8" />
      </button>

      {/* Main Content */}
      <div className="max-w-2xl max-h-full flex flex-col items-center">
        {/* Profile Picture */}
        <div className="relative mb-6">
          <img
            src={src}
            alt={alt}
            className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-2xl"
            onError={(e) => {
              e.target.src = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"
            }}
          />
        </div>

        {/* Action Buttons */}
        {showChangeButton && (
          <div className="flex gap-4">
            <Button
              onClick={onChangeProfilePicture}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Camera className="h-5 w-5" />
              Change Profile Picture
            </Button>
            
            <Button
              onClick={onClose}
              variant="outline"
              className="border-gray-600 text-white hover:bg-gray-800 px-6 py-3 rounded-lg transition-colors"
            >
              Close
            </Button>
          </div>
        )}
      </div>

      {/* Click outside to close */}
      <div 
        className="absolute inset-0 -z-10" 
        onClick={onClose}
        aria-label="Close modal"
      />
    </div>
  )
}

export default ProfilePictureViewer

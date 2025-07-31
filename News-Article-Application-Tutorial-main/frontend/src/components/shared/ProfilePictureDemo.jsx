import React from "react"
import ProfilePicture from "./ProfilePicture"

const ProfilePictureDemo = () => {
  const handleImageUpdate = (newImageUrl) => {
    console.log("New profile picture URL:", newImageUrl)
    // Here you would typically update the user's profile picture in your backend/state
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <h1 className="text-3xl font-bold text-center mb-8">
        Facebook-Style Profile Picture Component Demo
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Small Profile Picture */}
        <div className="text-center space-y-4">
          <h3 className="text-xl font-semibold">Small Size (64x64)</h3>
          <ProfilePicture
            size="w-16 h-16"
            showViewer={true}
            onImageUpdate={handleImageUpdate}
          />
          <p className="text-sm text-gray-600">
            Click to view in fullscreen
          </p>
        </div>

        {/* Medium Profile Picture */}
        <div className="text-center space-y-4">
          <h3 className="text-xl font-semibold">Medium Size (128x128)</h3>
          <ProfilePicture
            size="w-32 h-32"
            showViewer={true}
            onImageUpdate={handleImageUpdate}
          />
          <p className="text-sm text-gray-600">
            Click to view & change picture
          </p>
        </div>

        {/* Large Profile Picture */}
        <div className="text-center space-y-4">
          <h3 className="text-xl font-semibold">Large Size (192x192)</h3>
          <ProfilePicture
            size="w-48 h-48"
            showViewer={true}
            onImageUpdate={handleImageUpdate}
          />
          <p className="text-sm text-gray-600">
            Full Facebook-style experience
          </p>
        </div>

        {/* Read-only Profile Picture */}
        <div className="text-center space-y-4">
          <h3 className="text-xl font-semibold">Read-only (No Change Button)</h3>
          <ProfilePicture
            size="w-32 h-32"
            showViewer={true}
            onImageUpdate={null}  // No update function = read-only
          />
          <p className="text-sm text-gray-600">
            View only, no change option
          </p>
        </div>

        {/* Custom Image */}
        <div className="text-center space-y-4">
          <h3 className="text-xl font-semibold">Custom Image</h3>
          <ProfilePicture
            src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"
            alt="Custom Profile"
            size="w-32 h-32"
            showViewer={true}
            onImageUpdate={handleImageUpdate}
          />
          <p className="text-sm text-gray-600">
            Custom image source
          </p>
        </div>

        {/* No Viewer */}
        <div className="text-center space-y-4">
          <h3 className="text-xl font-semibold">No Lightbox</h3>
          <ProfilePicture
            size="w-32 h-32"
            showViewer={false}  // No lightbox on click
            onImageUpdate={handleImageUpdate}
          />
          <p className="text-sm text-gray-600">
            No lightbox functionality
          </p>
        </div>
      </div>

      {/* Usage Instructions */}
      <div className="bg-gray-50 rounded-lg p-6 mt-12">
        <h2 className="text-2xl font-semibold mb-4">How to Use</h2>
        <div className="space-y-4 text-sm">
          <div>
            <strong>Basic Usage:</strong>
            <code className="block bg-gray-800 text-green-400 p-2 rounded mt-1">
              {`<ProfilePicture 
  size="w-32 h-32" 
  showViewer={true}
  onImageUpdate={handleImageUpdate} 
/>`}
            </code>
          </div>
          
          <div>
            <strong>Props:</strong>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li><code>src</code> - Custom image URL (optional)</li>
              <li><code>alt</code> - Alt text for accessibility</li>
              <li><code>size</code> - Tailwind CSS classes for size (e.g., "w-32 h-32")</li>
              <li><code>className</code> - Additional CSS classes</li>
              <li><code>showViewer</code> - Enable/disable lightbox viewer</li>
              <li><code>onImageUpdate</code> - Callback when image is updated (null for read-only)</li>
            </ul>
          </div>

          <div>
            <strong>Features:</strong>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>🖼️ Lightbox viewer with full-size image display</li>
              <li>✂️ Advanced image cropping with zoom and rotation</li>
              <li>📱 Responsive design works on all screen sizes</li>
              <li>🎨 Customizable size and styling</li>
              <li>♿ Accessibility support with proper ARIA labels</li>
              <li>🔒 Read-only mode when no update callback provided</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePictureDemo

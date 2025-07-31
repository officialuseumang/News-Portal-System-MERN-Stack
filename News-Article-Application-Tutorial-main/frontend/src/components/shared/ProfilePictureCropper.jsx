import React, { useState, useCallback, useRef } from "react"
import { useSelector } from "react-redux"
import Cropper from "react-easy-crop"
import { X, Upload, RotateCcw, ZoomIn, ZoomOut } from "lucide-react"
import { Button } from "../ui/button"
import { Slider } from "../ui/slider"
import { useToast } from "@/hooks/use-toast"

const ProfilePictureCropper = ({ onClose, onImageCropped }) => {
  const { toast } = useToast()
  const { currentUser } = useSelector((state) => state.user)
  const fileInputRef = useRef()
  
  const [imageSrc, setImageSrc] = useState(null)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)
  const [isUploading, setIsUploading] = useState(false)

  console.log('ProfilePictureCropper render - imageSrc:', !!imageSrc, 'length:', imageSrc?.length || 0)

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }, [])

  const handleFileSelect = (event) => {
    event.preventDefault()
    event.stopPropagation()
    
    const file = event.target.files?.[0]
    console.log('File selected:', file)
    console.log('File details:', {
      name: file?.name,
      type: file?.type,
      size: file?.size
    })
    
    if (file) {
      if (file.type.startsWith('image/')) {
        console.log('Valid image file, starting FileReader...')
        const reader = new FileReader()
        reader.addEventListener('load', () => {
          const result = reader.result?.toString() || ''
          console.log('File loaded successfully, result length:', result.length)
          console.log('Setting imageSrc state...')
          setImageSrc(result)
          console.log('imageSrc state set')
        })
        reader.addEventListener('error', (error) => {
          console.error('FileReader error:', error)
          toast({
            title: "Error reading file",
            description: "There was an error reading the selected file.",
            variant: "destructive"
          })
        })
        reader.readAsDataURL(file)
      } else {
        console.log('Invalid file type:', file.type)
        toast({
          title: "Invalid file type",
          description: "Please select an image file (JPG, PNG, GIF, WebP).",
          variant: "destructive"
        })
      }
    } else {
      console.log('No file selected')
    }
  }

  const createImage = (url) =>
    new Promise((resolve, reject) => {
      const image = new Image()
      image.addEventListener('load', () => resolve(image))
      image.addEventListener('error', (error) => reject(error))
      image.setAttribute('crossOrigin', 'anonymous')
      image.src = url
    })

  const getCroppedImg = async (imageSrc, pixelCrop, rotation = 0) => {
    const image = await createImage(imageSrc)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    if (!ctx) {
      return null
    }

    const rotRad = (rotation * Math.PI) / 180

    // Calculate canvas size
    const { width: bBoxWidth, height: bBoxHeight } = rotateSize(
      image.width,
      image.height,
      rotation
    )

    // Set canvas size to match the rotated image
    canvas.width = bBoxWidth
    canvas.height = bBoxHeight

    // Translate canvas context to a central location to allow rotating and flipping around the center
    ctx.translate(bBoxWidth / 2, bBoxHeight / 2)
    ctx.rotate(rotRad)
    ctx.scale(1, 1)
    ctx.translate(-image.width / 2, -image.height / 2)

    // Draw rotated image
    ctx.drawImage(image, 0, 0)

    // Create a new canvas for the cropped image
    const croppedCanvas = document.createElement('canvas')
    const croppedCtx = croppedCanvas.getContext('2d')

    if (!croppedCtx) {
      return null
    }

    // Set the size of the cropped canvas
    croppedCanvas.width = pixelCrop.width
    croppedCanvas.height = pixelCrop.height

    // Draw the cropped image onto the new canvas
    croppedCtx.drawImage(
      canvas,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    )

    return new Promise((resolve) => {
      croppedCanvas.toBlob(resolve, 'image/jpeg', 0.9)
    })
  }

  const rotateSize = (width, height, rotation) => {
    const rotRad = (rotation * Math.PI) / 180

    return {
      width:
        Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
      height:
        Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height),
    }
  }

  const handleSave = async () => {
    if (!imageSrc || !croppedAreaPixels) {
      toast({
        title: "No image selected",
        description: "Please select and crop an image first.",
        variant: "destructive"
      })
      return
    }

    try {
      setIsUploading(true)
      console.log('Starting crop and upload process...')
      
      // Get cropped image blob
      const croppedImageBlob = await getCroppedImg(imageSrc, croppedAreaPixels, rotation)
      
      if (!croppedImageBlob) {
        throw new Error('Failed to crop image')
      }

      console.log('Image cropped successfully, uploading...')
      console.log('Current user:', JSON.stringify(currentUser, null, 2))
      console.log('Document cookies:', document.cookie)

      // Create FormData for upload
      const formData = new FormData()
      formData.append('image', croppedImageBlob, 'profile-picture.jpg')

      // Upload to backend
      const uploadRes = await fetch('/api/upload/upload-profile-image', {
        method: 'POST',
        body: formData,
        credentials: 'include', // Include cookies for authentication
      })

      console.log('Upload response status:', uploadRes.status)
      
      if (!uploadRes.ok) {
        const errorText = await uploadRes.text()
        console.error('Upload failed with status:', uploadRes.status)
        console.error('Upload error response:', errorText)
        
        let errorMessage = 'Upload failed'
        try {
          const errorData = JSON.parse(errorText)
          errorMessage = errorData.message || errorMessage
        } catch (e) {
          errorMessage = errorText || errorMessage
        }
        
        throw new Error(`Upload failed (${uploadRes.status}): ${errorMessage}`)
      }
      
      const uploadData = await uploadRes.json()
      console.log('Upload response data:', uploadData)

      // Generate full URL for the uploaded image
      const fullImageUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${uploadData.imageUrl}`
      console.log('Final image URL:', fullImageUrl)
      
      toast({
        title: "Profile picture updated!",
        description: "Your profile picture has been successfully updated."
      })

      onImageCropped(fullImageUrl)
    } catch (error) {
      console.error('Error saving cropped image:', error)
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload profile picture. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsUploading(false)
    }
  }

  const resetImage = () => {
    setImageSrc(null)
    setCrop({ x: 0, y: 0 })
    setZoom(1)
    setRotation(0)
    setCroppedAreaPixels(null)
    // Reset the file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
      {/* Hidden file input - always available */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-semibold">Update Profile Picture</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
            aria-label="Close"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {console.log('Rendering content - imageSrc exists:', !!imageSrc)}
          {!imageSrc ? (
            /* File Upload Area */
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Upload a photo
              </h3>
              <p className="text-gray-500 mb-4">
                Choose a photo from your computer
              </p>
              <Button
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  console.log('Select Photo button clicked')
                  fileInputRef.current?.click()
                }}
                className="bg-blue-600 hover:bg-blue-700"
                type="button"
              >
                Select Photo
              </Button>
              <p className="text-xs text-gray-400 mt-2">
                Supported: JPG, PNG, GIF, WebP
              </p>
            </div>
          ) : (
            /* Cropper Interface */
            <div className="space-y-4">
              {/* Crop Area */}
              <div className="relative h-80 bg-gray-100 rounded-lg overflow-hidden">
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  rotation={rotation}
                  aspect={1}
                  onCropChange={setCrop}
                  onCropComplete={onCropComplete}
                  onZoomChange={setZoom}
                  onRotationChange={setRotation}
                  cropShape="round"
                  showGrid={false}
                />
              </div>

              {/* Controls */}
              <div className="space-y-4">
                {/* Zoom Control */}
                <div className="flex items-center gap-4">
                  <ZoomOut className="h-5 w-5 text-gray-500" />
                  <div className="flex-1">
                    <Slider
                      value={[zoom]}
                      onValueChange={(value) => setZoom(value[0])}
                      min={1}
                      max={3}
                      step={0.1}
                      className="w-full"
                    />
                  </div>
                  <ZoomIn className="h-5 w-5 text-gray-500" />
                </div>

                {/* Rotation Control */}
                <div className="flex items-center gap-4">
                  <RotateCcw className="h-5 w-5 text-gray-500" />
                  <div className="flex-1">
                    <Slider
                      value={[rotation]}
                      onValueChange={(value) => setRotation(value[0])}
                      min={-180}
                      max={180}
                      step={1}
                      className="w-full"
                    />
                  </div>
                  <span className="text-sm text-gray-500 w-12">{rotation}°</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between pt-4">
                <Button
                  onClick={() => {
                    resetImage()
                    // Trigger file input to select a new photo
                    setTimeout(() => {
                      fileInputRef.current?.click()
                    }, 100)
                  }}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <Upload className="h-4 w-4" />
                  Choose Different Photo
                </Button>

                <div className="flex gap-2">
                  <Button
                    onClick={onClose}
                    variant="outline"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    className="bg-blue-600 hover:bg-blue-700"
                    disabled={isUploading}
                  >
                    {isUploading ? "Saving..." : "Save"}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProfilePictureCropper

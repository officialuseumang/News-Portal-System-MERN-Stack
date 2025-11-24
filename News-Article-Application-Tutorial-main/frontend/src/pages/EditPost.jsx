import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import React, { useEffect, useState } from "react"
import ReactQuill from "react-quill"
import "react-quill/dist/quill.snow.css"
import { useSelector } from "react-redux"
import { useNavigate, useParams } from "react-router-dom"
import postEventManager from "../utils/postEventManager"
import { NEWS_CATEGORIES } from "../constants/categories"

const EditPost = () => {
  const { toast } = useToast()
  const navigate = useNavigate()
  const { postId } = useParams()

  const { currentUser } = useSelector((state) => state.user)

  const [file, setFile] = useState(null)
  const [imageUploadError, setImageUploadError] = useState(null)
  const [imageUploading, setImageUploading] = useState(false)

  const [formData, setFormData] = useState({})
  console.log(formData)

  const [updatePostError, setUpdatePostError] = useState(null)

  useEffect(() => {
    try {
      const fetchPost = async () => {
        const res = await fetch(`/api/post/getposts?postId=${postId}`)

        const data = await res.json()

        if (!res.ok) {
          console.log(data.message)
          setUpdatePostError(data.message)

          return
        }

        if (res.ok) {
          setUpdatePostError(null)
          setFormData(data.posts[0])
        }
      }

      fetchPost()
    } catch (error) {
      console.log(error.message)
    }
  }, [postId])

  const handleUploadImage = async () => {
    try {
      if (!file) {
        setImageUploadError("Please select an image!")
        toast({ title: "Please select an image!" })
        return
      }

      setImageUploading(true)
      setImageUploadError(null)

      // Create FormData for file upload
      const formDataUpload = new FormData()
      formDataUpload.append('image', file)

      // Upload to our backend
      const uploadRes = await fetch('/api/upload/upload-post-image', {
        method: 'POST',
        body: formDataUpload,
      })

      const uploadData = await uploadRes.json()

      if (!uploadRes.ok) {
        throw new Error(uploadData.message || 'Upload failed')
      }

      // Set the image URL in form data with full server URL for preview
      const fullImageUrl = `http://localhost:5000${uploadData.imageUrl}`
      setFormData({ 
        ...formData, 
        imageUrl: uploadData.imageUrl, // Store relative path for database
        image: uploadData.imageUrl,    // Store relative path for database
        previewUrl: fullImageUrl       // Store full URL for preview
      })

      toast({ title: "Image Uploaded Successfully!" })
      setImageUploading(false)
    } catch (error) {
      setImageUploadError("Image upload failed: " + error.message)
      console.log(error)

      toast({ title: "Image upload failed!" })
      setImageUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    console.log('Updating post with data:', formData)

    try {
      // Prepare the data to send
      const postData = {
        ...formData,
        imageUrl: formData.imageUrl || formData.image, // Ensure we use the latest image URL
        image: formData.imageUrl || formData.image // Fallback for compatibility
      }

      const res = await fetch(
        `/api/post/updatepost/${postId}/${currentUser._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: 'include',
          body: JSON.stringify(postData),
        }
      )

      const data = await res.json()

      if (!res.ok) {
        toast({ title: "Something went wrong! Please try again." })
        setUpdatePostError(data.message)

        return
      }

      if (res.ok) {
        toast({ title: "Article Updated Successfully!" })
        setUpdatePostError(null)

        // Notify other components about the updated post
        postEventManager.notifyPostUpdated(data)

        navigate(`/post/${data.slug}`)
      }
    } catch (error) {
      console.error('Error updating post:', error)
      toast({ title: "Something went wrong! Please try again." })
      setUpdatePostError("Something went wrong! Please try again.")
    }
  }

  return (
    <div className="p-3 sm:p-4 lg:p-6 max-w-3xl mx-auto min-h-screen">
      <h1 className="text-center text-2xl sm:text-3xl my-5 sm:my-7 font-semibold text-slate-700">
        Edit post
      </h1>

      <form className="flex flex-col gap-4 sm:gap-6" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-4 sm:flex-row justify-between">
          <Input
            type="text"
            placeholder="Title"
            required
            id="title"
            className="w-full sm:w-3/4 h-10 sm:h-12 text-sm sm:text-base border border-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0"
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            value={formData.title}
          />

          <Select
            onValueChange={(value) =>
              setFormData({ ...formData, category: value })
            }
            value={formData.category}
          >
            <SelectTrigger className="w-full sm:w-1/4 h-10 sm:h-12 text-sm sm:text-base border border-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0">
              <SelectValue placeholder="Select a Category" />
            </SelectTrigger>

            <SelectContent>
              <SelectGroup>
                <SelectLabel>Category</SelectLabel>
                {NEWS_CATEGORIES.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.emoji} {category.displayName}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-4 border-slate-600 border-dotted p-3 sm:p-4">
          <Input
            type="file"
            accept="image/*"
            className="text-sm sm:text-base"
            onChange={(e) => setFile(e.target.files[0])}
          />

          <Button
            type="button"
            className="bg-slate-700 w-full sm:w-auto text-sm sm:text-base"
            onClick={handleUploadImage}
          >
            {imageUploading ? "Uploading..." : "Upload Image"}
          </Button>
        </div>

        {imageUploadError && <p className="text-red-600 text-sm">{imageUploadError}</p>}

        {(formData.previewUrl || formData.imageUrl || formData.image) && (
          <img
            src={formData.previewUrl || `http://localhost:5000${formData.imageUrl}` || formData.image}
            alt="upload"
            className="w-full h-48 sm:h-64 md:h-72 object-cover rounded-lg"
          />
        )}

        <div className="mb-8 sm:mb-12">
          <ReactQuill
            theme="snow"
            placeholder="Write something here..."
            className="h-48 sm:h-64 md:h-72"
            required
            onChange={(value) => {
              setFormData({ ...formData, content: value })
            }}
            value={formData.content}
          />
        </div>

        <Button
          type="submit"
          className="h-10 sm:h-12 bg-green-600 font-semibold text-sm sm:text-base mt-12 sm:mt-16"
        >
          Update Your Article
        </Button>

        {updatePostError && (
          <p className="text-red-600 mt-4 sm:mt-5 text-sm">{updatePostError}</p>
        )}
      </form>
    </div>
  )
}

export default EditPost

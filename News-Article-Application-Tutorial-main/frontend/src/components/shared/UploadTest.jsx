import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import { Button } from '../ui/button'
import { useToast } from '@/hooks/use-toast'

const UploadTest = () => {
  const { toast } = useToast()
  const { currentUser } = useSelector((state) => state.user)
  const [isTesting, setIsTesting] = useState(false)

  const testAuth = async () => {
    try {
      setIsTesting(true)
      console.log('Current user:', currentUser)
      console.log('Document cookies:', document.cookie)
      
      toast({
        title: "Authentication Check",
        description: `User: ${currentUser ? currentUser.username : 'Not logged in'}`,
      })
    } catch (error) {
      console.error('Auth test error:', error)
    } finally {
      setIsTesting(false)
    }
  }

  const testBackendConnection = async () => {
    try {
      setIsTesting(true)
      console.log('Testing backend connection...')
      
      const response = await fetch('/api/test')
      const data = await response.json()
      
      console.log('Backend test response:', data)
      
      toast({
        title: "Backend Connection Test",
        description: `Status: ${response.status} - ${data.message}`,
        variant: response.ok ? "default" : "destructive"
      })
    } catch (error) {
      console.error('Backend connection error:', error)
      toast({
        title: "Backend Connection Failed",
        description: error.message,
        variant: "destructive"
      })
    } finally {
      setIsTesting(false)
    }
  }

  const testFileUpload = async () => {
    try {
      setIsTesting(true)
      console.log('Testing file upload...')
      
      // Create a simple test blob
      const canvas = document.createElement('canvas')
      canvas.width = 100
      canvas.height = 100
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#ff0000'
      ctx.fillRect(0, 0, 100, 100)
      
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg'))
      
      const formData = new FormData()
      formData.append('image', blob, 'test-image.jpg')
      
      const response = await fetch('/api/upload/upload-profile-image', {
        method: 'POST',
        body: formData,
        credentials: 'include', // Include cookies for authentication
      })
      
      const data = await response.json()
      console.log('Upload test response:', data)
      
      toast({
        title: "Upload Test",
        description: `Status: ${response.status} - ${data.message}`,
        variant: response.ok ? "default" : "destructive"
      })
    } catch (error) {
      console.error('Upload test error:', error)
      toast({
        title: "Upload Test Failed",
        description: error.message,
        variant: "destructive"
      })
    } finally {
      setIsTesting(false)
    }
  }

  return (
    <div className="p-8 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-6">Upload System Test</h2>
      
      <div className="space-y-4">
        <Button 
          onClick={testAuth}
          disabled={isTesting}
          className="w-full"
        >
          {isTesting ? "Testing..." : "Check Authentication"}
        </Button>
        
        <Button 
          onClick={testFileUpload}
          disabled={isTesting}
          className="w-full"
          variant="outline"
        >
          {isTesting ? "Testing..." : "Test File Upload"}
        </Button>
      </div>
    </div>
  )
}

export default UploadTest

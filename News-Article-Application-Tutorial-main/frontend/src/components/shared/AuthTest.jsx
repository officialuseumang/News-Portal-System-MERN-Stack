import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import { Button } from '../ui/button'
import { useToast } from '@/hooks/use-toast'

const AuthTest = () => {
  const { toast } = useToast()
  const { currentUser } = useSelector((state) => state.user)
  const [isTesting, setIsTesting] = useState(false)
  const [results, setResults] = useState({})

  const testAuth = async () => {
    try {
      setIsTesting(true)
      const authResult = {
        user: currentUser ? 'Logged in' : 'Not logged in',
        username: currentUser?.username || 'N/A',
        userId: currentUser?._id || 'N/A',
        cookies: document.cookie || 'No cookies'
      }
      
      setResults(prev => ({ ...prev, auth: authResult }))
      console.log('Auth result:', authResult)
      
    } catch (error) {
      console.error('Auth test error:', error)
    } finally {
      setIsTesting(false)
    }
  }

  const testUploadEndpoint = async () => {
    try {
      setIsTesting(true)
      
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
      
      console.log('Testing upload with cookies:', document.cookie)
      
      const response = await fetch('/api/upload/upload-profile-image', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      })
      
      const data = await response.json()
      
      const uploadResult = {
        status: response.status,
        ok: response.ok,
        message: data.message || 'No message',
        data: data
      }
      
      setResults(prev => ({ ...prev, upload: uploadResult }))
      console.log('Upload result:', uploadResult)
      
      toast({
        title: "Upload Test",
        description: `Status: ${response.status} - ${data.message}`,
        variant: response.ok ? "default" : "destructive"
      })
      
    } catch (error) {
      console.error('Upload test error:', error)
      const errorResult = {
        error: error.message
      }
      setResults(prev => ({ ...prev, upload: errorResult }))
    } finally {
      setIsTesting(false)
    }
  }

  const testUserUpdate = async () => {
    if (!currentUser) {
      toast({
        title: "Not logged in",
        description: "Please log in first",
        variant: "destructive"
      })
      return
    }

    try {
      setIsTesting(true)
      
      const updateData = {
        profilePicture: "test-url-12345",
        updatedAt: new Date().toISOString()
      }
      
      console.log('Testing user update with cookies:', document.cookie)
      console.log('Update data:', updateData)
      
      const response = await fetch(`/api/user/update/${currentUser._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(updateData),
      })
      
      const data = await response.json()
      
      const updateResult = {
        status: response.status,
        ok: response.ok,
        success: data.success,
        message: data.message || 'No message',
        data: data
      }
      
      setResults(prev => ({ ...prev, update: updateResult }))
      console.log('User update result:', updateResult)
      
      toast({
        title: "User Update Test",
        description: `Status: ${response.status} - ${data.message || 'Success'}`,
        variant: response.ok ? "default" : "destructive"
      })
      
    } catch (error) {
      console.error('User update test error:', error)
      const errorResult = {
        error: error.message
      }
      setResults(prev => ({ ...prev, update: errorResult }))
    } finally {
      setIsTesting(false)
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Authentication & Upload Debug</h2>
      
      <div className="space-y-4 mb-8">
        <Button 
          onClick={testAuth}
          disabled={isTesting}
          className="w-full"
        >
          {isTesting ? "Testing..." : "1. Test Authentication"}
        </Button>
        
        <Button 
          onClick={testUploadEndpoint}
          disabled={isTesting}
          className="w-full"
          variant="outline"
        >
          {isTesting ? "Testing..." : "2. Test Upload Endpoint"}
        </Button>
        
        <Button 
          onClick={testUserUpdate}
          disabled={isTesting}
          className="w-full"
          variant="secondary"
        >
          {isTesting ? "Testing..." : "3. Test User Update"}
        </Button>
      </div>

      {/* Results Display */}
      <div className="space-y-4">
        {results.auth && (
          <div className="p-4 bg-blue-50 rounded">
            <h3 className="font-bold text-blue-800">Authentication Result:</h3>
            <pre className="text-sm mt-2">{JSON.stringify(results.auth, null, 2)}</pre>
          </div>
        )}
        
        {results.upload && (
          <div className="p-4 bg-green-50 rounded">
            <h3 className="font-bold text-green-800">Upload Result:</h3>
            <pre className="text-sm mt-2">{JSON.stringify(results.upload, null, 2)}</pre>
          </div>
        )}
        
        {results.update && (
          <div className="p-4 bg-purple-50 rounded">
            <h3 className="font-bold text-purple-800">User Update Result:</h3>
            <pre className="text-sm mt-2">{JSON.stringify(results.update, null, 2)}</pre>
          </div>
        )}
      </div>
    </div>
  )
}

export default AuthTest

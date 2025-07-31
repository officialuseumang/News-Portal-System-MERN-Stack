import React, { useState, useRef } from 'react'
import { Button } from '../ui/button'

const FileTestPage = () => {
  const [imageSrc, setImageSrc] = useState(null)
  const fileInputRef = useRef()

  const handleFileSelect = (event) => {
    console.log('handleFileSelect called')
    const file = event.target.files?.[0]
    console.log('File selected:', file)
    
    if (file) {
      console.log('File type:', file.type)
      if (file.type.startsWith('image/')) {
        console.log('Valid image, creating FileReader...')
        const reader = new FileReader()
        reader.onload = () => {
          const result = reader.result
          console.log('FileReader loaded, result length:', result?.length)
          setImageSrc(result)
        }
        reader.onerror = (error) => {
          console.error('FileReader error:', error)
        }
        reader.readAsDataURL(file)
      }
    }
  }

  const resetImage = () => {
    setImageSrc(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  console.log('Component render - imageSrc exists:', !!imageSrc)

  return (
    <div className="p-8 max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-6">File Selection Test</h2>
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      <div className="space-y-4">
        <Button 
          onClick={() => {
            console.log('Button clicked, triggering file input')
            fileInputRef.current?.click()
          }}
          className="w-full"
        >
          Select Image File
        </Button>
        
        <Button 
          onClick={resetImage}
          variant="outline"
          className="w-full"
        >
          Reset
        </Button>
        
        <div className="p-4 bg-gray-100 rounded">
          <h3 className="font-bold mb-2">State:</h3>
          <p>imageSrc exists: {imageSrc ? 'YES' : 'NO'}</p>
          {imageSrc && <p>imageSrc length: {imageSrc.length}</p>}
        </div>
        
        {imageSrc && (
          <div className="border rounded p-4">
            <h3 className="font-bold mb-2">Preview:</h3>
            <img 
              src={imageSrc} 
              alt="Preview" 
              className="max-w-full h-40 object-cover rounded"
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default FileTestPage

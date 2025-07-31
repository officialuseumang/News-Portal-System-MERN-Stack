# Facebook-Style Profile Picture Component

A React component that mimics Facebook's profile picture functionality with image cropping, viewing, and uploading capabilities.

## Features

🖼️ **Profile Picture Upload & Crop**

- Upload new profile images
- Interactive cropping with drag to reposition
- Zoom in/out with slider control
- Rotate images with slider
- Circular crop (1:1 aspect ratio)
- Preview cropped result before saving
- Uses `react-easy-crop` for smooth cropping experience

👤 **View Profile Picture**

- Circular profile picture display
- Click to open lightbox/modal viewer
- Full-size image viewing
- Buttons for changing or closing

🎨 **Customizable**

- Multiple size options
- Read-only mode
- Custom image sources
- Responsive design

## Installation

```bash
npm install react-easy-crop @radix-ui/react-slider
```

## Components

### 1. ProfilePicture (Main Component)

The primary component that handles profile picture display and interactions.

### 2. ProfilePictureViewer

Lightbox modal for viewing profile pictures in full size.

### 3. ProfilePictureCropper

Advanced image cropping interface with zoom and rotation controls.

## Usage

### Basic Usage

```jsx
import ProfilePicture from "./components/shared/ProfilePicture";

function UserProfile() {
  const handleImageUpdate = (newImageUrl) => {
    // Update user's profile picture in your backend/state
    console.log("New profile picture:", newImageUrl);
  };

  return (
    <ProfilePicture
      size="w-32 h-32"
      showViewer={true}
      onImageUpdate={handleImageUpdate}
    />
  );
}
```

### Read-Only Mode

```jsx
<ProfilePicture
  size="w-16 h-16"
  showViewer={true}
  onImageUpdate={null} // No update function = read-only
/>
```

### Custom Image Source

```jsx
<ProfilePicture
  src="https://example.com/custom-image.jpg"
  alt="Custom Profile"
  size="w-48 h-48"
  showViewer={true}
  onImageUpdate={handleImageUpdate}
/>
```

### In Header/Navigation (Small, Read-Only)

```jsx
<ProfilePicture
  size="w-8 h-8"
  showViewer={false} // No lightbox
  onImageUpdate={null} // Read-only
/>
```

## Props

| Prop            | Type               | Default                      | Description                                       |
| --------------- | ------------------ | ---------------------------- | ------------------------------------------------- |
| `src`           | `string`           | `currentUser.profilePicture` | Custom image URL                                  |
| `alt`           | `string`           | `"Profile Picture"`          | Alt text for accessibility                        |
| `size`          | `string`           | `"w-32 h-32"`                | Tailwind CSS size classes                         |
| `className`     | `string`           | `""`                         | Additional CSS classes                            |
| `showViewer`    | `boolean`          | `true`                       | Enable/disable lightbox viewer                    |
| `onImageUpdate` | `function \| null` | `null`                       | Callback when image is updated (null = read-only) |

## API Integration

The component expects these backend endpoints:

### Upload Profile Image

```
POST /api/upload/upload-profile-image
Content-Type: multipart/form-data

Body: FormData with 'image' field

Response:
{
  "success": true,
  "message": "Profile image uploaded successfully!",
  "imageUrl": "/uploads/posts/filename.jpg",
  "filename": "filename.jpg"
}
```

### Update User Profile

```
PUT /api/user/update/:userId
Content-Type: application/json

Body:
{
  "profilePicture": "http://localhost:5000/uploads/posts/filename.jpg"
}

Response:
{
  "success": true,
  "user": { ...updatedUserObject }
}
```

## File Structure

```
src/components/shared/
├── ProfilePicture.jsx           # Main component
├── ProfilePictureViewer.jsx     # Lightbox viewer
├── ProfilePictureCropper.jsx    # Cropping interface
└── ProfilePictureDemo.jsx       # Demo/examples
```

## Dependencies

- `react-easy-crop` - Image cropping functionality
- `@radix-ui/react-slider` - Zoom and rotation sliders
- `lucide-react` - Icons
- Tailwind CSS - Styling

## Examples

Visit `/profile-demo` route to see live examples of all component variations.

## Browser Support

- Modern browsers with Canvas support
- Mobile devices with touch gestures
- Responsive design for all screen sizes

## Accessibility

- Proper ARIA labels
- Keyboard navigation support
- Screen reader compatible
- Focus management in modals

## Troubleshooting

### Images not displaying

- Check if backend server is running
- Verify image upload endpoint is working
- Check browser console for CORS errors

### Cropping not working

- Ensure `react-easy-crop` is installed
- Check if Canvas is supported in browser
- Verify file type is supported (JPEG, PNG, GIF, WebP)

### Upload failures

- Check file size limits on backend
- Verify multer configuration
- Check network connectivity

## Development

To test the component:

1. Start the backend server
2. Start the frontend development server
3. Navigate to `/profile-demo` to see examples
4. Login and go to dashboard profile page to test integration

## Contributing

1. Follow existing code style
2. Add proper TypeScript types if converting
3. Test on multiple devices and browsers
4. Update documentation for new features

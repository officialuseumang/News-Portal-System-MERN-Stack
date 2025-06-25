# Firebase Setup Instructions

## The Problem
You're getting `Firebase: Error (auth/configuration-not-found)` which means:
1. The Firebase project doesn't exist or isn't properly configured
2. Google Authentication is not enabled in Firebase Console
3. Domain restrictions are preventing authentication

## Step-by-Step Solution

### Step 1: Create a New Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or use existing project
3. Enter project name: `news-article-app` (or any name you prefer)
4. Disable Google Analytics (optional)
5. Click "Create project"

### Step 2: Enable Authentication
1. In your Firebase project, click "Authentication" in the left sidebar
2. Click "Get started" if it's your first time
3. Go to "Sign-in method" tab
4. Click on "Google" provider
5. Enable it by toggling the switch
6. Add your email as a test user
7. Click "Save"

### Step 3: Add Authorized Domains
1. Still in Authentication, go to "Settings" tab
2. Scroll down to "Authorized domains"
3. Add these domains:
   - `localhost`
   - `127.0.0.1`
4. Click "Add domain" for each

### Step 4: Get Firebase Configuration
1. Go to "Project Settings" (gear icon next to "Project Overview")
2. Scroll down to "Your apps" section
3. Click "Web" icon (</>) to add a web app
4. Enter app nickname: `news-app-frontend`
5. Click "Register app"
6. Copy the configuration object

### Step 5: Update Environment Variables
Replace your `.env` file with the new configuration:

```env
# Firebase Configuration (replace with your values)
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id

# Appwrite Configuration (keep existing if needed)
VITE_APPWRITE_URL=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=685bb2ec0036300e213b
VITE_APPWRITE_ENDPOINT=https://fra.cloud.appwrite.io/v1
```

### Step 6: Test the Setup
1. Restart your development server: `npm run dev`
2. Go to http://localhost:5173/sign-in
3. Click "Continue with Google"
4. If successful, you should be redirected and logged in

### Step 7: Make Users Admin
After successful Google sign-in, run these commands to make users admin:

```bash
cd backend
node make-admin.js subedironak@gmail.com
node make-admin.js umang@gmail.com
node make-admin.js rabi@gmail.com
```

## Alternative: Use Test Firebase Project
If you want to use a test project, I can provide a working configuration, but it's better to create your own project for security reasons.

## Troubleshooting
- If you still get errors, check browser console for specific error codes
- Make sure to restart the development server after changing .env
- Clear browser cache/cookies if needed
- Try in incognito mode

## After Setup
Once Google auth works, all admin features will be visible in the dashboard sidebar:
- Dashboard
- Profile  
- Create Post
- Your Articles
- All Users
- All Comments

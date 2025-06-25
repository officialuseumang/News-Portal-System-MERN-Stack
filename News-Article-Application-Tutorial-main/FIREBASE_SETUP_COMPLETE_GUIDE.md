# Firebase Setup Guide - MUST FOLLOW

## The Problem
The error `Firebase: Error (auth/configuration-not-found)` means your Firebase project is not properly configured.

## Solution: Create a New Firebase Project

### Step 1: Go to Firebase Console
1. Visit https://console.firebase.google.com/
2. Click "Create a project" or "Add project"

### Step 2: Create Project
1. **Project name**: `morningdispatch` (or any name you prefer)
2. **Google Analytics**: You can enable or disable it
3. Click "Create project"

### Step 3: Enable Authentication
1. In the left sidebar, click **Authentication**
2. Click **Get started**
3. Go to **Sign-in method** tab
4. Click on **Google** provider
5. **Enable** the Google sign-in
6. For **Support email**, use your email address
7. Click **Save**

### Step 4: Get Configuration
1. Click the **gear icon** ⚙️ next to "Project Overview"
2. Select **Project settings**
3. Scroll down to **Your apps** section
4. Click **Web** button `</>`
5. **App nickname**: `MorningDispatch Web`
6. **Also set up Firebase Hosting**: Leave unchecked
7. Click **Register app**

### Step 5: Copy Configuration
You'll see something like this:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdefghijk123456789"
};
```

### Step 6: Update Your .env File
Replace the values in your `.env` file with the new configuration:
```
VITE_FIREBASE_API_KEY=your-new-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

### Step 7: Set Authorized Domains
1. In Firebase Console, go to **Authentication**
2. Click **Settings** tab
3. Scroll to **Authorized domains**
4. Add these domains:
   - `localhost`
   - `127.0.0.1`

### Step 8: Test
1. Restart your development server
2. Try Google sign-in
3. Check browser console for success messages

## If You Don't Want to Create New Project
You can use these test credentials temporarily:

```env
VITE_FIREBASE_API_KEY=AIzaSyBvOQHGg-cMEbGW86isIdoy8hFQTNg
VITE_FIREBASE_AUTH_DOMAIN=news-portal-test.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=news-portal-test
VITE_FIREBASE_STORAGE_BUCKET=news-portal-test.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=613190560234
VITE_FIREBASE_APP_ID=1:613190560234:web:0e7e62dd5c39ade8f92a93
```

But I recommend creating your own project for better control.

# Google Authentication Setup Guide

## Current Issues and Solutions

### 1. Firebase Project Configuration

**Check your Firebase Console settings:**

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `morningdispatch-8c727`
3. Navigate to **Authentication** > **Sign-in method**
4. Enable **Google** provider if not already enabled
5. Add authorized domains in **Authentication** > **Settings** > **Authorized domains**

**Required Authorized Domains:**
- `localhost` (for development)
- `127.0.0.1` (for development)
- Your production domain (when deploying)

### 2. Environment Variables Check

Your current Firebase config in `.env`:
```
VITE_FIREBASE_API_KEY=AIzaSyDmu6sd1mHQg-cMEbGW86isIdoy8hFQTNg
VITE_FIREBASE_AUTH_DOMAIN=morningdispatch-8c727.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=morningdispatch-8c727
```

### 3. Common Error Codes and Solutions

**auth/unauthorized-domain**
- Solution: Add your domain to Firebase Console > Authentication > Settings > Authorized domains
- Add: `localhost:5173`, `localhost`, `127.0.0.1`

**auth/operation-not-allowed**
- Solution: Enable Google sign-in in Firebase Console > Authentication > Sign-in method

**auth/popup-blocked**
- Browser blocked the popup
- The app will automatically try redirect method as fallback

**auth/network-request-failed**
- Check your internet connection
- Verify Firebase config is correct

### 4. Testing Steps

1. Open browser console (F12)
2. Go to http://localhost:5173/firebase-test
3. Click "Test Firebase Config" - should show all config values are set
4. Click "Test Google Auth" - this will attempt authentication
5. Check console for detailed error messages

### 5. Manual Verification

If still having issues, verify in Firebase Console:

1. **Authentication** > **Sign-in method**
   - Google should be "Enabled"
   - Should show "Web SDK configuration" with your domain

2. **Authentication** > **Settings**
   - Authorized domains should include `localhost` and `localhost:5173`

3. **Project Settings** > **General**
   - Verify Project ID matches your .env file
   - Check if there are any API restrictions

### 6. Browser Settings

- Allow popups for localhost:5173
- Clear browser cache/cookies
- Try in incognito mode
- Disable ad blockers temporarily

### 7. Debugging Commands

Run these in browser console on the test page:

```javascript
// Check Firebase config
console.log('Firebase config:', firebase.app().options)

// Check current user
console.log('Current user:', firebase.auth().currentUser)

// Test auth state
firebase.auth().onAuthStateChanged(user => {
  console.log('Auth state changed:', user)
})
```

## Next Steps

1. Check Firebase Console settings
2. Test with the Firebase test page
3. Check browser console for specific error messages
4. Follow the error-specific solutions above

If Google authentication still doesn't work after following these steps, please share:
1. The exact error message from browser console
2. Screenshot of Firebase Console Authentication settings
3. Confirmation that authorized domains are set correctly

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"

// Your web app's Firebase configuration from .env file
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
}

// Debug Firebase configuration
console.log("🔧 Firebase Configuration Check:")
console.log("API Key:", firebaseConfig.apiKey ? "✅ Present" : "❌ Missing")
console.log("Auth Domain:", firebaseConfig.authDomain ? "✅ Present" : "❌ Missing")
console.log("Project ID:", firebaseConfig.projectId ? "✅ Present" : "❌ Missing")

// Initialize Firebase
let app = null
let auth = null

try {
  if (firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.authDomain) {
    app = initializeApp(firebaseConfig)
    auth = getAuth(app)
    console.log("✅ Firebase initialized successfully")
    console.log("Project ID:", firebaseConfig.projectId)
  } else {
    console.error("❌ Firebase configuration incomplete")
    console.error("Missing required fields. Please check your .env file")
    console.error("📋 Follow FIREBASE_SETUP_COMPLETE_GUIDE.md to set up Firebase")
  }
} catch (error) {
  console.error("❌ Firebase initialization failed:", error.message)
  console.error("❌ Error code:", error.code)

  if (error.code === 'auth/configuration-not-found') {
    console.error("💡 This means your Firebase project doesn't exist or isn't configured")
    console.error("📋 Follow these steps:")
    console.error("   1. Go to https://console.firebase.google.com/")
    console.error("   2. Create a new project")
    console.error("   3. Enable Authentication > Google provider")
    console.error("   4. Add 'localhost' to authorized domains")
    console.error("   5. Update your .env file with the new config")
    console.error("📋 Full guide: FIREBASE_SETUP_COMPLETE_GUIDE.md")
  }
}

export { app, auth }

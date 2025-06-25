import React from 'react'
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import { app } from '../firebase'

const FirebaseTest = () => {
    const testFirebaseConfig = () => {
        console.log('=== Firebase Configuration Test ===')
        console.log('Firebase app:', app)

        if (app) {
            console.log('✅ Firebase app is initialized')
            console.log('Firebase config:', app.options)

            const auth = getAuth(app)
            console.log('Auth instance:', auth)
            console.log('Auth app:', auth.app)
            console.log('Auth current user:', auth.currentUser)
        } else {
            console.error('❌ Firebase app is not initialized')
        }
    }

    const testGoogleAuth = async () => {
        console.log('=== Google Auth Test ===')

        if (!app) {
            console.error('❌ Firebase not initialized')
            return
        }

        const auth = getAuth(app)
        const provider = new GoogleAuthProvider()
        provider.setCustomParameters({ prompt: 'select_account' })

        try {
            console.log('🔄 Testing Google sign-in popup...')
            const result = await signInWithPopup(auth, provider)
            console.log('✅ Google auth successful:', result)
            console.log('User:', result.user)
        } catch (error) {
            console.error('❌ Google auth failed:', error)
            console.error('Error code:', error.code)
            console.error('Error message:', error.message)

            // Common error codes and solutions
            if (error.code === 'auth/unauthorized-domain') {
                console.log('💡 Solution: Add your domain to Firebase Console > Authentication > Settings > Authorized domains')
            } else if (error.code === 'auth/operation-not-allowed') {
                console.log('💡 Solution: Enable Google sign-in in Firebase Console > Authentication > Sign-in method')
            } else if (error.code === 'auth/popup-blocked') {
                console.log('💡 Solution: Allow popups in your browser or try redirect method')
            }
        }
    }

    return (
        <div style={{ padding: '20px', fontFamily: 'monospace' }}>
            <h2>Firebase Test Component</h2>
            <button onClick={testFirebaseConfig} style={{ margin: '10px', padding: '10px' }}>
                Test Firebase Config
            </button>
            <button onClick={testGoogleAuth} style={{ margin: '10px', padding: '10px' }}>
                Test Google Auth
            </button>
            <p>Check browser console for detailed logs</p>
        </div>
    )
}

export default FirebaseTest

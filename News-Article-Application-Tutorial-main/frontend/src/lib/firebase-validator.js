// Firebase configuration validator
export const validateFirebaseConfig = () => {
    const config = {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
        appId: import.meta.env.VITE_FIREBASE_APP_ID,
    }

    console.log('🔍 Validating Firebase Configuration...')

    const requiredFields = ['apiKey', 'authDomain', 'projectId', 'appId']
    const missingFields = []

    requiredFields.forEach(field => {
        if (!config[field] || config[field].trim() === '') {
            missingFields.push(field)
        }
    })

    if (missingFields.length > 0) {
        console.error('❌ Missing required Firebase configuration fields:', missingFields)
        console.log('💡 Please check your .env file and ensure these environment variables are set:')
        missingFields.forEach(field => {
            console.log(`   - VITE_FIREBASE_${field.toUpperCase().replace(/([A-Z])/g, '_$1')}`)
        })
        return false
    }

    // Validate API key format
    if (!config.apiKey.startsWith('AIza')) {
        console.error('❌ Invalid Firebase API key format. Should start with "AIza"')
        return false
    }

    // Validate auth domain format
    if (!config.authDomain.includes('.firebaseapp.com')) {
        console.error('❌ Invalid Firebase auth domain. Should end with ".firebaseapp.com"')
        return false
    }

    // Validate app ID format
    if (!config.appId.includes(':')) {
        console.error('❌ Invalid Firebase app ID format. Should contain ":"')
        return false
    }

    console.log('✅ Firebase configuration is valid')
    return true
}

export const getFirebaseDebugInfo = () => {
    return {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY ? '✅ Set' : '❌ Missing',
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ? '✅ Set' : '❌ Missing',
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ? '✅ Set' : '❌ Missing',
        storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ? '✅ Set' : '❌ Missing',
        messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ? '✅ Set' : '❌ Missing',
        appId: import.meta.env.VITE_FIREBASE_APP_ID ? '✅ Set' : '❌ Missing',
        measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID ? '✅ Set' : '❌ Missing',
    }
}

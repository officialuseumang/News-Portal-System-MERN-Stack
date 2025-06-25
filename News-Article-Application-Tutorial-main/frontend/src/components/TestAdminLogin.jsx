import React, { useState } from "react"
import { Button } from "./ui/button"
import { useDispatch } from "react-redux"
import { signInSuccess } from "@/redux/user/userSlice"
import { useNavigate } from "react-router-dom"

const TestAdminLogin = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const [isLoading, setIsLoading] = useState(false)

    const testAdminEmails = [
        "subedironak@gmail.com",
        "umang@gmail.com",
        "rabi@gmail.com"
    ]

    const handleTestLogin = async (email) => {
        setIsLoading(true)

        try {
            // Try to login with existing user
            const res = await fetch("/api/auth/test-admin-login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            })

            if (res.ok) {
                const data = await res.json()
                dispatch(signInSuccess(data))
                navigate("/dashboard")
            } else {
                console.log("User not found, you need to sign up first")
                alert(`User ${email} not found. Please sign up first.`)
            }
        } catch (error) {
            console.error("Test login error:", error)
            alert("Test login failed")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="border-2 border-yellow-400 bg-yellow-50 p-4 rounded-lg">
            <h3 className="text-lg font-bold text-yellow-800 mb-3">🧪 Test Admin Login</h3>
            <p className="text-sm text-yellow-700 mb-4">
                Temporary login for testing admin features while Firebase is being set up.
            </p>

            <div className="space-y-2">
                {testAdminEmails.map((email) => (
                    <Button
                        key={email}
                        type="button"
                        variant="outline"
                        className="w-full text-left justify-start"
                        onClick={() => handleTestLogin(email)}
                        disabled={isLoading}
                    >
                        {isLoading ? "Logging in..." : `Login as ${email}`}
                    </Button>
                ))}
            </div>

            <p className="text-xs text-yellow-600 mt-3">
                Note: This is only for testing. Set up Firebase for real Google authentication.
            </p>
        </div>
    )
}

export default TestAdminLogin

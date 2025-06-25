import React from "react"
import { BrowserRouter, Route, Routes } from "react-router-dom"

const SimpleApp = () => {
    console.log("SimpleApp component loading...")

    return (
        <BrowserRouter>
            <div style={{ padding: '20px' }}>
                <h1 style={{ color: 'blue' }}>Simple News App</h1>
                <Routes>
                    <Route path="/" element={<SimplePage />} />
                </Routes>
            </div>
        </BrowserRouter>
    )
}

const SimplePage = () => {
    console.log("SimplePage component loading...")

    return (
        <div>
            <h2>Home Page</h2>
            <p>This is a simple test page to check if React Router is working.</p>
            <div style={{
                backgroundColor: 'lightblue',
                padding: '20px',
                marginTop: '20px',
                borderRadius: '5px'
            }}>
                <p>If you can see this, the basic app structure is working!</p>
            </div>
        </div>
    )
}

export default SimpleApp

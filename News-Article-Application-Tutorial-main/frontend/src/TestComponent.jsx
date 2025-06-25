import React from 'react'

const TestComponent = () => {
    return (
        <div style={{ padding: '20px', backgroundColor: 'lightblue', margin: '20px' }}>
            <h1>TEST COMPONENT IS WORKING!</h1>
            <p>If you can see this, React is rendering correctly.</p>
            <p>Current time: {new Date().toLocaleString()}</p>
        </div>
    )
}

export default TestComponent

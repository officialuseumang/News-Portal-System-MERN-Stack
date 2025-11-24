import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.jsx"
import { Provider } from "react-redux"
import { persistor, store } from "./redux/store"
import { PersistGate } from "redux-persist/integration/react"
import ErrorBoundary from "./components/shared/ErrorBoundary"

console.log("main.jsx loading with Redux...")

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <PersistGate loading={<div style={{
      padding: '20px',
      textAlign: 'center',
      fontSize: '18px',
      backgroundColor: 'lightblue',
      minHeight: '100vh'
    }}>Loading application...</div>} persistor={persistor}>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </PersistGate>
  </Provider>
)

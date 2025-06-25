import { createRoot } from "react-dom/client"
import "./index.css"
import SimpleApp from "./SimpleApp.jsx"

console.log("Simple main.jsx loading...")

createRoot(document.getElementById("root")).render(
    <SimpleApp />
)

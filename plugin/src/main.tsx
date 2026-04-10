import "./globals.css"
import { framer } from "framer-plugin"
import React from "react"
import ReactDOM from "react-dom/client"
import { App } from "./App"

void framer.showUI({
    position: "top right",
    width: 340,
    minHeight: 500,
    resizable: true,
})

try {
    const root = document.getElementById("root")
    if (!root) throw new Error("Root element not found")
    ReactDOM.createRoot(root).render(
        <React.StrictMode>
            <App />
        </React.StrictMode>
    )
} catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    framer.closePlugin(message, { variant: "error" })
}

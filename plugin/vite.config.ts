import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import type { UserConfig } from "vite"
import framer from "vite-plugin-framer"
import mkcert from "vite-plugin-mkcert"

const useHttps = process.env.VITE_NO_HTTPS !== "true"

export default {
    plugins: [react(), ...(useHttps ? [mkcert()] : []), framer(), tailwindcss()],
} satisfies UserConfig

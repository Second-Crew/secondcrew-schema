import fs from "fs"
import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import type { UserConfig } from "vite"
import framer from "vite-plugin-framer"

const useHttps = process.env.VITE_NO_HTTPS !== "true"
const certDir = path.join(process.env.HOME ?? "", ".vite-plugin-mkcert")

export default {
    plugins: [react(), framer(), tailwindcss()],
    server: useHttps && fs.existsSync(path.join(certDir, "cert.pem")) && fs.existsSync(path.join(certDir, "dev.pem"))
        ? {
            https: {
                key: fs.readFileSync(path.join(certDir, "dev.pem")),
                cert: fs.readFileSync(path.join(certDir, "cert.pem")),
            },
        }
        : undefined,
} satisfies UserConfig

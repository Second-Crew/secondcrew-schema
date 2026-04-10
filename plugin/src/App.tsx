import { useEffect, useState } from "react"
import { loadConfig } from "./lib/storage"
import type { Screen, SiteConfig } from "./lib/types"
import { Dashboard } from "./screens/Dashboard"
import { LLMsTxt } from "./screens/LLMsTxt"
import { SchemaEditor } from "./screens/SchemaEditor"
import { Setup } from "./screens/Setup"

export function App() {
    const [screen, setScreen] = useState<Screen>("setup")
    const [config, setConfig] = useState<SiteConfig | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadConfig().then(saved => {
            if (saved?.siteName) {
                setConfig(saved)
                setScreen("dashboard")
            }
            setLoading(false)
        })
    }, [])

    if (loading) {
        return (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
                <span style={{ color: "var(--text-secondary)", fontSize: 13 }}>Loading…</span>
            </div>
        )
    }

    const nav = (
        <Nav current={screen} onChange={setScreen} hasConfig={!!config?.siteName} />
    )

    switch (screen) {
        case "setup":
            return <Setup nav={nav} config={config} onSave={c => { setConfig(c); setScreen("dashboard") }} />
        case "dashboard":
            return <Dashboard nav={nav} config={config} onEdit={() => setScreen("setup")} />
        case "schema":
            return <SchemaEditor nav={nav} config={config} onSave={setConfig} />
        case "llmstxt":
            return <LLMsTxt nav={nav} config={config} onSave={setConfig} />
    }
}

// ─── Nav bar ──────────────────────────────────────────────────────────────────

interface NavProps {
    current: Screen
    onChange: (s: Screen) => void
    hasConfig: boolean
}

const NAV_ITEMS: { id: Screen; label: string; icon: string }[] = [
    { id: "dashboard", label: "Overview", icon: "◈" },
    { id: "schema",    label: "Schema",   icon: "{ }" },
    { id: "llmstxt",   label: "LLMs.txt", icon: "✦" },
    { id: "setup",     label: "Settings", icon: "⚙" },
]

function Nav({ current, onChange, hasConfig }: NavProps) {
    return (
        <nav style={{
            display: "flex",
            borderBottom: "1px solid var(--border)",
            background: "var(--bg-secondary)",
            padding: "0 4px",
        }}>
            {NAV_ITEMS.map(item => {
                const disabled = !hasConfig && item.id !== "setup"
                return (
                    <button
                        key={item.id}
                        onClick={() => !disabled && onChange(item.id)}
                        disabled={disabled}
                        style={{
                            flex: 1,
                            padding: "10px 4px 8px",
                            background: "transparent",
                            border: "none",
                            borderBottom: current === item.id
                                ? "2px solid var(--accent)"
                                : "2px solid transparent",
                            color: current === item.id
                                ? "var(--text)"
                                : disabled ? "var(--border)" : "var(--text-secondary)",
                            fontSize: 11,
                            fontWeight: current === item.id ? 600 : 400,
                            cursor: disabled ? "not-allowed" : "pointer",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 3,
                            transition: "color 0.15s",
                        }}
                    >
                        <span style={{ fontSize: 14 }}>{item.icon}</span>
                        {item.label}
                    </button>
                )
            })}
        </nav>
    )
}

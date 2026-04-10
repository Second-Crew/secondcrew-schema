import { useState } from "react"
import { framer } from "framer-plugin"
import { buildSchemaGraph, buildSchemaScriptTag } from "../lib/schema"
import { saveConfig } from "../lib/storage"
import type { SiteConfig } from "../lib/types"

interface Props {
    nav: React.ReactNode
    config: SiteConfig | null
    onSave: (config: SiteConfig) => void
}

type Tab = "preview" | "raw"

export function SchemaEditor({ nav, config, onSave }: Props) {
    const [tab, setTab] = useState<Tab>("preview")
    const [copied, setCopied] = useState(false)
    const [injecting, setInjecting] = useState(false)

    const schemaJson = config ? buildSchemaGraph(config) : ""
    const scriptTag = config ? buildSchemaScriptTag(config) : ""

    async function injectAndSave() {
        if (!config) return
        setInjecting(true)
        try {
            await framer.setCustomCode({ html: scriptTag, location: "headEnd" })
            await saveConfig(config)
            onSave(config)
            framer.notify("Schema updated in <head> ✓", { variant: "success" })
        } catch {
            framer.notify("Failed to update schema", { variant: "error" })
        }
        setInjecting(false)
    }

    async function copyToClipboard() {
        await navigator.clipboard.writeText(scriptTag)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    if (!config) {
        return (
            <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
                {nav}
                <EmptyState message="Complete setup first to preview your schema." />
            </div>
        )
    }

    const parsed = JSON.parse(schemaJson)
    const graphItems = parsed["@graph"] as Record<string, unknown>[]

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
            {nav}

            {/* Tab bar */}
            <div style={{ display: "flex", borderBottom: "1px solid var(--border)", padding: "0 16px" }}>
                {(["preview", "raw"] as Tab[]).map(t => (
                    <button key={t} onClick={() => setTab(t)} style={{
                        background: "transparent", border: "none", borderBottom: tab === t ? "2px solid var(--accent)" : "2px solid transparent",
                        color: tab === t ? "var(--text)" : "var(--text-secondary)",
                        padding: "8px 12px 6px", cursor: "pointer", fontSize: 12, fontWeight: tab === t ? 600 : 400,
                        textTransform: "capitalize",
                    }}>
                        {t === "preview" ? "Visual" : "JSON-LD"}
                    </button>
                ))}
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
                {tab === "preview" ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {graphItems.map((entity, i) => (
                            <EntityCard key={i} entity={entity} />
                        ))}
                    </div>
                ) : (
                    <pre style={{
                        fontSize: 11, lineHeight: 1.6, color: "var(--text)",
                        background: "var(--bg-secondary)", border: "1px solid var(--border)",
                        borderRadius: 8, padding: 12, overflowX: "auto", whiteSpace: "pre-wrap",
                        wordBreak: "break-all",
                    }}>
                        {scriptTag}
                    </pre>
                )}
            </div>

            <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)", background: "var(--bg-secondary)", display: "flex", gap: 8 }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={copyToClipboard}>
                    {copied ? "✓ Copied" : "Copy"}
                </button>
                <button className="btn btn-primary" style={{ flex: 2 }} onClick={injectAndSave} disabled={injecting}>
                    {injecting ? "Updating…" : "Inject into <head>"}
                </button>
            </div>
        </div>
    )
}

function EntityCard({ entity }: { entity: Record<string, unknown> }) {
    const type = entity["@type"] as string
    const typeColors: Record<string, string> = {
        Organization: "#0070f3",
        WebSite: "#7c3aed",
        LocalBusiness: "#059669",
    }
    const color = typeColors[type] ?? "#6b7280"

    return (
        <div style={{
            background: "var(--bg-secondary)", border: "1px solid var(--border)",
            borderRadius: 8, overflow: "hidden",
        }}>
            <div style={{ background: color, padding: "6px 12px", display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#fff" }}>{type}</span>
            </div>
            <div style={{ padding: 10 }}>
                {Object.entries(entity)
                    .filter(([k]) => !["@type", "@id", "@context"].includes(k))
                    .map(([key, val]) => (
                        <div key={key} style={{ display: "flex", gap: 8, marginBottom: 4, fontSize: 12 }}>
                            <span style={{ color: "var(--text-secondary)", minWidth: 100, flexShrink: 0 }}>{key}</span>
                            <span style={{ color: "var(--text)", wordBreak: "break-all" }}>
                                {typeof val === "string" ? val
                                    : Array.isArray(val) ? val.join(", ")
                                    : typeof val === "object" ? JSON.stringify(val)
                                    : String(val)}
                            </span>
                        </div>
                    ))}
            </div>
        </div>
    )
}

function EmptyState({ message }: { message: string }) {
    return (
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
            <p style={{ color: "var(--text-secondary)", textAlign: "center" }}>{message}</p>
        </div>
    )
}

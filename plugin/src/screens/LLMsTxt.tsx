import { useEffect, useState } from "react"
import { generateLLMsTxt } from "../lib/llmstxt"
import { saveConfig } from "../lib/storage"
import type { SiteConfig } from "../lib/types"

interface Props {
    nav: React.ReactNode
    config: SiteConfig | null
    onSave: (config: SiteConfig) => void
}

export function LLMsTxt({ nav, config, onSave }: Props) {
    const [content, setContent] = useState("")
    const [mode, setMode] = useState<"generated" | "custom">("generated")
    const [saving, setSaving] = useState(false)
    const [copied, setCopied] = useState(false)

    const generated = config ? generateLLMsTxt(config) : ""

    useEffect(() => {
        if (config?.llmsTxt) {
            setContent(config.llmsTxt)
            setMode("custom")
        } else {
            setContent(generated)
        }
    }, [config])

    useEffect(() => {
        if (mode === "generated") setContent(generated)
    }, [mode, generated])

    async function handleSave() {
        if (!config) return
        setSaving(true)
        const updated: SiteConfig = { ...config, llmsTxt: content }
        await saveConfig(updated)
        onSave(updated)
        setSaving(false)
    }

    async function copyToClipboard() {
        await navigator.clipboard.writeText(content)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    if (!config) {
        return (
            <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
                {nav}
                <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
                    <p style={{ color: "var(--text-secondary)", textAlign: "center" }}>Complete setup first to generate your LLMs.txt.</p>
                </div>
            </div>
        )
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
            {nav}
            <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>

                {/* Info card */}
                <div style={{
                    background: "rgba(0,112,243,0.08)", border: "1px solid rgba(0,112,243,0.2)",
                    borderRadius: 8, padding: 12, marginBottom: 16,
                }}>
                    <p style={{ fontWeight: 600, fontSize: 12, color: "var(--accent)", marginBottom: 4 }}>
                        ✦ What is LLMs.txt?
                    </p>
                    <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                        A <code style={{ color: "var(--text)" }}>/llms.txt</code> file at your site root tells AI crawlers
                        (ChatGPT, Perplexity, Gemini) how to read and cite your site. Add it to your Framer
                        custom files or serve it from your domain.
                    </p>
                </div>

                {/* Mode toggle */}
                <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
                    {(["generated", "custom"] as const).map(m => (
                        <button key={m} onClick={() => setMode(m)} className={`btn ${mode === m ? "btn-primary" : "btn-secondary"}`}
                            style={{ flex: 1, justifyContent: "center" }}>
                            {m === "generated" ? "Auto-generated" : "Custom"}
                        </button>
                    ))}
                </div>

                {/* Editor */}
                <textarea
                    value={content}
                    onChange={e => { setContent(e.target.value); setMode("custom") }}
                    rows={20}
                    style={{ fontFamily: "monospace", fontSize: 12, lineHeight: 1.7, resize: "vertical" }}
                />

                {/* Deploy instructions */}
                <div style={{
                    background: "var(--bg-secondary)", border: "1px solid var(--border)",
                    borderRadius: 8, padding: 12, marginTop: 12,
                }}>
                    <p style={{ fontWeight: 600, fontSize: 12, marginBottom: 8 }}>How to deploy</p>
                    <ol style={{ paddingLeft: 16, fontSize: 12, color: "var(--text-secondary)", lineHeight: 2 }}>
                        <li>Copy the content below</li>
                        <li>Create a file named <code style={{ color: "var(--text)" }}>llms.txt</code></li>
                        <li>Upload to your domain root: <code style={{ color: "var(--text)" }}>{config.siteUrl}llms.txt</code></li>
                        <li>Verify at <code style={{ color: "var(--text)" }}>{config.siteUrl}llms.txt</code></li>
                    </ol>
                </div>
            </div>

            <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)", background: "var(--bg-secondary)", display: "flex", gap: 8 }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={copyToClipboard}>
                    {copied ? "✓ Copied" : "Copy"}
                </button>
                <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleSave} disabled={saving}>
                    {saving ? "Saving…" : "Save LLMs.txt"}
                </button>
            </div>
        </div>
    )
}

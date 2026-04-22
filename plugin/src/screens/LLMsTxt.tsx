import { useEffect, useState } from "react"
import { generateLLMsTxt } from "../lib/llmstxt"
import { getStarterPages } from "../lib/presets"
import { saveConfig } from "../lib/storage"
import type { PageEntry, SiteConfig } from "../lib/types"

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
    const [pages, setPages] = useState<PageEntry[]>(config?.pages ?? [])

    const configWithPages = config ? { ...config, pages } : config
    const generated = configWithPages ? generateLLMsTxt(configWithPages) : ""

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

    function addPage() {
        setPages(p => [...p, { path: "/", title: "", description: "" }])
    }

    function updatePage(index: number, field: keyof PageEntry, value: string) {
        setPages(p => p.map((pg, i) => i === index ? { ...pg, [field]: value } : pg))
    }

    function removePage(index: number) {
        setPages(p => p.filter((_, i) => i !== index))
    }

    async function handleSave() {
        if (!config) return
        setSaving(true)
        const updated: SiteConfig = { ...config, pages, llmsTxt: mode === "custom" ? content : "" }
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

                {/* Pages editor */}
                <div style={{
                    background: "var(--bg-secondary)", border: "1px solid var(--border)",
                    borderRadius: 8, padding: 12, marginBottom: 16,
                }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                        <p style={{ fontWeight: 600, fontSize: 12 }}>Key Pages</p>
                        <button className="btn btn-secondary" onClick={addPage} style={{ fontSize: 11, padding: "3px 8px" }}>
                            + Add Page
                        </button>
                    </div>
                    {pages.length === 0 && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <p style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                                No pages added — defaults to About &amp; Contact. Add your service pages for better AI coverage.
                            </p>
                            <button
                                className="btn btn-secondary"
                                onClick={() => setPages(getStarterPages(config.siteType))}
                                style={{ fontSize: 11, padding: "4px 10px", alignSelf: "flex-start" }}
                            >
                                ✦ Load starter pages
                            </button>
                        </div>
                    )}
                    {pages.map((page, i) => (
                        <div key={i} style={{
                            display: "grid", gridTemplateColumns: "80px 1fr auto", gap: 6,
                            alignItems: "start", marginBottom: 6,
                        }}>
                            <input
                                value={page.path}
                                onChange={e => updatePage(i, "path", e.target.value)}
                                placeholder="/path"
                                style={{ fontSize: 11 }}
                            />
                            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                                <input
                                    value={page.title}
                                    onChange={e => updatePage(i, "title", e.target.value)}
                                    placeholder="Page title"
                                    style={{ fontSize: 11 }}
                                />
                                <input
                                    value={page.description ?? ""}
                                    onChange={e => updatePage(i, "description", e.target.value)}
                                    placeholder="Brief description (optional)"
                                    style={{ fontSize: 11 }}
                                />
                            </div>
                            <button
                                onClick={() => removePage(i)}
                                style={{
                                    background: "transparent", border: "none", cursor: "pointer",
                                    color: "var(--text-secondary)", fontSize: 14, padding: "2px 4px",
                                }}
                                title="Remove page"
                            >×</button>
                        </div>
                    ))}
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

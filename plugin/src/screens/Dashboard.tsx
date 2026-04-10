import { useEffect, useState } from "react"
import { framer } from "framer-plugin"
import { buildSchemaScriptTag } from "../lib/schema"
import { runAudit, scoreLabel } from "../lib/audit"
import type { AuditResult, SiteConfig } from "../lib/types"

interface Props {
    nav: React.ReactNode
    config: SiteConfig | null
    onEdit: () => void
}

export function Dashboard({ nav, config, onEdit }: Props) {
    const [audit, setAudit] = useState<AuditResult | null>(null)
    const [injecting, setInjecting] = useState(false)
    const [injected, setInjected] = useState(false)
    const [customCodeStatus, setCustomCodeStatus] = useState<string | null>(null)

    useEffect(() => {
        if (config) setAudit(runAudit(config))
    }, [config])

    // Check if schema is already injected
    useEffect(() => {
        framer.getCustomCode().then(cc => {
            const hasSchema = cc.headEnd?.html?.includes("application/ld+json")
            setInjected(!!hasSchema)
            if (cc.headEnd?.disabled) setCustomCodeStatus("disabled")
        })
    }, [])

    if (!config) {
        return (
            <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
                {nav}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 24 }}>
                    <span style={{ fontSize: 32 }}>◈</span>
                    <p style={{ color: "var(--text-secondary)", textAlign: "center", lineHeight: 1.6 }}>
                        Complete setup to generate your schema and GEO score.
                    </p>
                    <button className="btn btn-primary" onClick={onEdit}>Get Started</button>
                </div>
            </div>
        )
    }

    async function injectSchema() {
        if (!config) return
        setInjecting(true)
        try {
            const html = buildSchemaScriptTag(config)
            await framer.setCustomCode({ html, location: "headEnd" })
            setInjected(true)
            framer.notify("Schema injected into <head> ✓", { variant: "success" })
        } catch (e) {
            framer.notify("Failed to inject schema", { variant: "error" })
        }
        setInjecting(false)
    }

    const { score, checks, schemaTypes } = audit!
    const { label: scoreText, color: scoreColor } = scoreLabel(score)

    const critical = checks.filter(c => !c.passed && c.severity === "critical")
    const important = checks.filter(c => !c.passed && c.severity === "important")
    const passed = checks.filter(c => c.passed)

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
            {nav}
            <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>

                {/* GEO Score card */}
                <div style={{
                    background: "var(--bg-secondary)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                    padding: 16,
                    marginBottom: 16,
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                }}>
                    <div style={{
                        width: 64, height: 64, borderRadius: "50%",
                        background: `conic-gradient(${scoreColor} ${score}%, var(--bg-tertiary) 0)`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0,
                    }}>
                        <div style={{
                            width: 50, height: 50, borderRadius: "50%",
                            background: "var(--bg-secondary)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 15, fontWeight: 700, color: scoreColor,
                        }}>
                            {score}
                        </div>
                    </div>
                    <div>
                        <p style={{ fontSize: 16, fontWeight: 700, color: scoreColor }}>{scoreText}</p>
                        <p style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>GEO Readiness Score</p>
                        <p style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 4 }}>
                            {schemaTypes.join(" · ")}
                        </p>
                    </div>
                </div>

                {/* Inject button */}
                <div style={{
                    background: injected ? "rgba(34,197,94,0.08)" : "var(--bg-secondary)",
                    border: `1px solid ${injected ? "rgba(34,197,94,0.25)" : "var(--border)"}`,
                    borderRadius: 10,
                    padding: 14,
                    marginBottom: 16,
                }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                            <p style={{ fontWeight: 600, fontSize: 13 }}>
                                {injected ? "✓ Schema active" : "Schema not injected"}
                            </p>
                            <p style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
                                {injected
                                    ? "JSON-LD is live in your site <head>"
                                    : "Inject schema markup into your site"}
                            </p>
                            {customCodeStatus === "disabled" && (
                                <p style={{ fontSize: 11, color: "var(--warning)", marginTop: 4 }}>
                                    ⚠ Custom code is disabled in site settings
                                </p>
                            )}
                        </div>
                        <button
                            className="btn btn-primary"
                            onClick={injectSchema}
                            disabled={injecting}
                            style={{ flexShrink: 0 }}
                        >
                            {injecting ? "Injecting…" : injected ? "Re-inject" : "Inject"}
                        </button>
                    </div>
                </div>

                {/* Issues */}
                {critical.length > 0 && (
                    <CheckGroup title="Critical" color="var(--error)" items={critical} />
                )}
                {important.length > 0 && (
                    <CheckGroup title="Improve" color="var(--warning)" items={important} />
                )}
                {passed.length > 0 && (
                    <CheckGroup title="Passing" color="var(--success)" items={passed} collapsed />
                )}
            </div>

            <div style={{ padding: "10px 16px", borderTop: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
                <button className="btn btn-secondary btn-full" onClick={onEdit}>Edit Settings</button>
            </div>
        </div>
    )
}

function CheckGroup({
    title, color, items, collapsed = false,
}: {
    title: string
    color: string
    items: { id: string; label: string; description: string; passed: boolean }[]
    collapsed?: boolean
}) {
    const [open, setOpen] = useState(!collapsed)
    return (
        <div style={{ marginBottom: 12 }}>
            <button
                onClick={() => setOpen(o => !o)}
                style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    width: "100%", background: "transparent", border: "none", cursor: "pointer",
                    padding: "4px 0", marginBottom: open ? 6 : 0,
                }}
            >
                <span style={{ fontSize: 11, fontWeight: 600, color, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    {title} ({items.length})
                </span>
                <span style={{ color: "var(--text-secondary)", fontSize: 11 }}>{open ? "▲" : "▼"}</span>
            </button>
            {open && items.map(c => (
                <div key={c.id} style={{
                    padding: "8px 10px",
                    background: "var(--bg-secondary)",
                    border: "1px solid var(--border)",
                    borderRadius: 6,
                    marginBottom: 6,
                }}>
                    <p style={{ fontWeight: 500, fontSize: 12 }}>
                        <span style={{ color }}>{c.passed ? "✓ " : "✗ "}</span>
                        {c.label}
                    </p>
                    <p style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 3 }}>{c.description}</p>
                </div>
            ))}
        </div>
    )
}

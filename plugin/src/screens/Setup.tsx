import { useState } from "react"
import { saveConfig } from "../lib/storage"
import { validateConfig } from "../lib/schema"
import { DEFAULT_CONFIG } from "../lib/storage"
import type { SiteConfig, SiteType } from "../lib/types"

interface Props {
    nav: React.ReactNode
    config: SiteConfig | null
    onSave: (config: SiteConfig) => void
}

const SITE_TYPES: { value: SiteType; label: string }[] = [
    { value: "local_business", label: "Local Business" },
    { value: "ecommerce",      label: "E-Commerce" },
    { value: "blog",           label: "Blog / Publication" },
    { value: "portfolio",      label: "Portfolio" },
    { value: "saas",           label: "SaaS / Product" },
    { value: "other",          label: "Other" },
]

export function Setup({ nav, config, onSave }: Props) {
    const [form, setForm] = useState<SiteConfig>(config ?? { ...DEFAULT_CONFIG, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)

    const issues = validateConfig(form)
    const errors = issues.filter(i => i.severity === "error")
    const canSave = errors.length === 0 && form.siteName.trim() && form.siteUrl.trim()

    function set(key: keyof SiteConfig, value: unknown) {
        setForm(f => ({ ...f, [key]: value }))
        setSaved(false)
    }

    function setSocial(platform: string, value: string) {
        setForm(f => ({ ...f, socialLinks: { ...f.socialLinks, [platform]: value } }))
        setSaved(false)
    }

    async function handleSave() {
        if (!canSave) return
        setSaving(true)
        await saveConfig(form)
        setSaved(true)
        setSaving(false)
        onSave(form)
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
            {nav}
            <div style={{ flex: 1, overflowY: "auto", padding: "16px" }}>
                <Section title="Site Identity">
                    <Field label="Site Name *">
                        <input value={form.siteName} onChange={e => set("siteName", e.target.value)} placeholder="Acme Inc." />
                    </Field>
                    <Field label="Site URL *">
                        <input value={form.siteUrl} onChange={e => set("siteUrl", e.target.value)} placeholder="https://acme.com" />
                    </Field>
                    <Field label="Site Type">
                        <select value={form.siteType} onChange={e => set("siteType", e.target.value as SiteType)}>
                            {SITE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                    </Field>
                    <Field label="Description">
                        <textarea
                            value={form.description}
                            onChange={e => set("description", e.target.value)}
                            placeholder="What does your site do? (Used in schema + LLMs.txt)"
                            rows={3}
                            style={{ resize: "vertical" }}
                        />
                    </Field>
                    <Field label="Logo URL">
                        <input value={form.logoUrl ?? ""} onChange={e => set("logoUrl", e.target.value)} placeholder="https://acme.com/logo.png" />
                    </Field>
                </Section>

                <Section title="Organization">
                    <Field label="Organization Name">
                        <input value={form.orgName ?? ""} onChange={e => set("orgName", e.target.value)} placeholder="Acme Inc." />
                    </Field>
                    <Field label="Phone">
                        <input value={form.orgPhone ?? ""} onChange={e => set("orgPhone", e.target.value)} placeholder="+1 415 000 0000" />
                    </Field>
                    <Field label="Email">
                        <input value={form.orgEmail ?? ""} onChange={e => set("orgEmail", e.target.value)} placeholder="hello@acme.com" />
                    </Field>
                    <Field label="Street Address">
                        <input value={form.orgAddress ?? ""} onChange={e => set("orgAddress", e.target.value)} placeholder="123 Main St" />
                    </Field>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                        <Field label="City">
                            <input value={form.orgCity ?? ""} onChange={e => set("orgCity", e.target.value)} placeholder="San Francisco" />
                        </Field>
                        <Field label="Country">
                            <input value={form.orgCountry ?? ""} onChange={e => set("orgCountry", e.target.value)} placeholder="US" />
                        </Field>
                    </div>
                    {form.siteType === "local_business" && (
                        <Field label="Business Hours">
                            <input value={form.businessHours ?? ""} onChange={e => set("businessHours", e.target.value)} placeholder="Mo-Fr 09:00-17:00" />
                        </Field>
                    )}
                </Section>

                <Section title="Social Profiles (sameAs)">
                    {(["twitter", "linkedin", "instagram", "facebook", "youtube"] as const).map(p => (
                        <Field key={p} label={p.charAt(0).toUpperCase() + p.slice(1)}>
                            <input
                                value={form.socialLinks[p] ?? ""}
                                onChange={e => setSocial(p, e.target.value)}
                                placeholder={`https://${p}.com/yourhandle`}
                            />
                        </Field>
                    ))}
                </Section>

                <Section title="Active Schemas">
                    {(["organization", "website", "localBusiness", "breadcrumb"] as const).map(key => (
                        <label key={key} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", cursor: "pointer" }}>
                            <input
                                type="checkbox"
                                checked={form.enabledSchemas[key]}
                                onChange={e => set("enabledSchemas", { ...form.enabledSchemas, [key]: e.target.checked })}
                                style={{ width: 14, height: 14, accentColor: "var(--accent)" }}
                            />
                            <span style={{ textTransform: "capitalize", color: "var(--text)" }}>
                                {key === "localBusiness" ? "LocalBusiness" : key.charAt(0).toUpperCase() + key.slice(1)}
                            </span>
                        </label>
                    ))}
                </Section>

                {issues.length > 0 && (
                    <div style={{ marginBottom: 12 }}>
                        {issues.map(i => (
                            <div key={i.field} style={{
                                padding: "6px 10px",
                                borderRadius: 6,
                                marginBottom: 6,
                                fontSize: 12,
                                background: i.severity === "error" ? "rgba(239,68,68,0.1)" : "rgba(245,158,11,0.1)",
                                color: i.severity === "error" ? "var(--error)" : "var(--warning)",
                                border: `1px solid ${i.severity === "error" ? "rgba(239,68,68,0.2)" : "rgba(245,158,11,0.2)"}`,
                            }}>
                                {i.message}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
                <button className="btn btn-primary btn-full" onClick={handleSave} disabled={!canSave || saving}>
                    {saving ? "Saving…" : saved ? "✓ Saved" : "Save & Apply Schema"}
                </button>
            </div>
        </div>
    )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
                {title}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {children}
            </div>
        </div>
    )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div>
            <label style={{ display: "block", fontSize: 12, color: "var(--text-secondary)", marginBottom: 4 }}>
                {label}
            </label>
            {children}
        </div>
    )
}

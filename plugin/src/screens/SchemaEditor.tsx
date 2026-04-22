import { useState } from "react"
import { framer } from "framer-plugin"
import { buildSchemaGraph, buildSchemaScriptTag } from "../lib/schema"
import { getStarterPageSchemas } from "../lib/presets"
import { saveConfig } from "../lib/storage"
import type { FAQItem, HowToStep, PageSchema, PageSchemaType, SiteConfig } from "../lib/types"

interface Props {
    nav: React.ReactNode
    config: SiteConfig | null
    onSave: (config: SiteConfig) => void
}

type Tab = "preview" | "pages" | "raw"

export function SchemaEditor({ nav, config, onSave }: Props) {
    const [tab, setTab] = useState<Tab>("preview")
    const [copied, setCopied] = useState(false)
    const [injecting, setInjecting] = useState(false)
    const [pageSchemas, setPageSchemas] = useState<PageSchema[]>(config?.pageSchemas ?? [])

    const configWithPages = config ? { ...config, pageSchemas } : config
    const schemaJson = configWithPages ? buildSchemaGraph(configWithPages) : ""
    const scriptTag = configWithPages ? buildSchemaScriptTag(configWithPages) : ""

    async function injectAndSave() {
        if (!config) return
        setInjecting(true)
        try {
            const updated = { ...config, pageSchemas }
            const tag = buildSchemaScriptTag(updated)
            await framer.setCustomCode({ html: tag, location: "headEnd" })
            await saveConfig(updated)
            onSave(updated)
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
                {(["preview", "pages", "raw"] as Tab[]).map(t => (
                    <button key={t} onClick={() => setTab(t)} style={{
                        background: "transparent", border: "none", borderBottom: tab === t ? "2px solid var(--accent)" : "2px solid transparent",
                        color: tab === t ? "var(--text)" : "var(--text-secondary)",
                        padding: "8px 12px 6px", cursor: "pointer", fontSize: 12, fontWeight: tab === t ? 600 : 400,
                    }}>
                        {t === "preview" ? "Visual" : t === "pages" ? "Pages" : "JSON-LD"}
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
                ) : tab === "pages" ? (
                    <PageSchemaEditor
                        schemas={pageSchemas}
                        onChange={setPageSchemas}
                        onLoadStarter={() => setPageSchemas(getStarterPageSchemas(config.siteType, config.orgCity))}
                    />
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
        BreadcrumbList: "#6b7280",
        FAQPage: "#d97706",
        Service: "#0891b2",
        Article: "#7c3aed",
        Product: "#dc2626",
        Event: "#c026d3",
        HowTo: "#2563eb",
        AggregateRating: "#ea580c",
        VideoObject: "#e11d48",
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

// ─── Per-page schema editor ──────────────────────────────────────────────────

const ALL_PAGE_TYPES: { type: PageSchemaType; label: string }[] = [
    { type: "FAQPage", label: "FAQ" },
    { type: "Service", label: "Service" },
    { type: "Article", label: "Article" },
    { type: "Product", label: "Product" },
    { type: "Event", label: "Event" },
    { type: "HowTo", label: "HowTo" },
    { type: "Review", label: "Review" },
    { type: "VideoObject", label: "Video" },
]

function PageSchemaEditor({
    schemas,
    onChange,
    onLoadStarter,
}: {
    schemas: PageSchema[]
    onChange: (s: PageSchema[]) => void
    onLoadStarter: () => void
}) {
    function addPage() {
        onChange([...schemas, { pagePath: "/", pageTitle: "", schemaTypes: [] }])
    }

    function update(index: number, patch: Partial<PageSchema>) {
        onChange(schemas.map((s, i) => i === index ? { ...s, ...patch } : s))
    }

    function remove(index: number) {
        onChange(schemas.filter((_, i) => i !== index))
    }

    function toggleType(index: number, type: PageSchemaType) {
        const s = schemas[index]
        const has = s.schemaTypes.includes(type)
        update(index, { schemaTypes: has ? s.schemaTypes.filter(t => t !== type) : [...s.schemaTypes, type] })
    }

    function addListItem<K extends "faqItems" | "howToSteps">(index: number, key: K, blank: NonNullable<PageSchema[K]>[number]) {
        const s = schemas[index]
        update(index, { [key]: [...((s[key] as unknown[]) ?? []), blank] } as Partial<PageSchema>)
    }

    function updateListItem<K extends "faqItems" | "howToSteps">(
        pageIdx: number, itemIdx: number, key: K, field: string, value: string
    ) {
        const s = schemas[pageIdx]
        const items = ((s[key] as unknown[]) ?? []).map((item, i) =>
            i === itemIdx ? { ...(item as Record<string, unknown>), [field]: value } : item
        )
        update(pageIdx, { [key]: items } as Partial<PageSchema>)
    }

    function removeListItem<K extends "faqItems" | "howToSteps">(pageIdx: number, itemIdx: number, key: K) {
        const s = schemas[pageIdx]
        update(pageIdx, { [key]: ((s[key] as unknown[]) ?? []).filter((_, i) => i !== itemIdx) } as Partial<PageSchema>)
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{
                background: "rgba(0,112,243,0.08)", border: "1px solid rgba(0,112,243,0.2)",
                borderRadius: 8, padding: 12,
            }}>
                <p style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    Add per-page schemas for any page type.
                    These generate JSON-LD entities in your site's <code style={{ color: "var(--text)" }}>&lt;head&gt;</code>.
                </p>
            </div>

            {schemas.map((schema, i) => (
                <div key={i} style={{
                    background: "var(--bg-secondary)", border: "1px solid var(--border)",
                    borderRadius: 8, padding: 12,
                }}>
                    {/* Page header */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 10 }}>
                        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                            <input value={schema.pagePath} onChange={e => update(i, { pagePath: e.target.value })}
                                placeholder="/page-path" style={{ fontSize: 12, fontFamily: "monospace" }} />
                            <input value={schema.pageTitle} onChange={e => update(i, { pageTitle: e.target.value })}
                                placeholder="Page title" style={{ fontSize: 12 }} />
                        </div>
                        <button onClick={() => remove(i)} style={{
                            background: "transparent", border: "none", cursor: "pointer",
                            color: "var(--text-secondary)", fontSize: 16, padding: "0 4px", marginLeft: 8,
                        }}>×</button>
                    </div>

                    {/* Schema type toggles */}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 10 }}>
                        {ALL_PAGE_TYPES.map(({ type, label }) => {
                            const active = schema.schemaTypes.includes(type)
                            return (
                                <button key={type} onClick={() => toggleType(i, type)}
                                    className={`btn ${active ? "btn-primary" : "btn-secondary"}`}
                                    style={{ fontSize: 10, padding: "3px 8px" }}>
                                    {active ? "✓ " : ""}{label}
                                </button>
                            )
                        })}
                    </div>

                    {/* Service fields */}
                    {schema.schemaTypes.includes("Service") && (
                        <FieldSection title="Service">
                            <input value={schema.serviceType ?? ""} onChange={e => update(i, { serviceType: e.target.value })}
                                placeholder="Service type (e.g. Artificial Grass Installation)" style={fis} />
                            <input value={schema.serviceDescription ?? ""} onChange={e => update(i, { serviceDescription: e.target.value })}
                                placeholder="Brief description" style={fis} />
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                                <input value={schema.areaServed ?? ""} onChange={e => update(i, { areaServed: e.target.value })}
                                    placeholder="Area served" style={fis} />
                                <input value={schema.priceRange ?? ""} onChange={e => update(i, { priceRange: e.target.value })}
                                    placeholder="Price range ($$)" style={fis} />
                            </div>
                        </FieldSection>
                    )}

                    {/* Article fields */}
                    {schema.schemaTypes.includes("Article") && (
                        <FieldSection title="Article">
                            <input value={schema.articleAuthor ?? ""} onChange={e => update(i, { articleAuthor: e.target.value })}
                                placeholder="Author name" style={fis} />
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                                <input value={schema.articleDatePublished ?? ""} onChange={e => update(i, { articleDatePublished: e.target.value })}
                                    placeholder="Published (YYYY-MM-DD)" style={fis} />
                                <input value={schema.articleDateModified ?? ""} onChange={e => update(i, { articleDateModified: e.target.value })}
                                    placeholder="Modified (YYYY-MM-DD)" style={fis} />
                            </div>
                            <input value={schema.articleImage ?? ""} onChange={e => update(i, { articleImage: e.target.value })}
                                placeholder="Image URL" style={fis} />
                        </FieldSection>
                    )}

                    {/* Product fields */}
                    {schema.schemaTypes.includes("Product") && (
                        <FieldSection title="Product">
                            <input value={schema.productBrand ?? ""} onChange={e => update(i, { productBrand: e.target.value })}
                                placeholder="Brand name" style={fis} />
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                                <input value={schema.productPrice ?? ""} onChange={e => update(i, { productPrice: e.target.value })}
                                    placeholder="Price" style={fis} />
                                <input value={schema.productCurrency ?? ""} onChange={e => update(i, { productCurrency: e.target.value })}
                                    placeholder="Currency (USD)" style={fis} />
                                <select value={schema.productAvailability ?? "InStock"}
                                    onChange={e => update(i, { productAvailability: e.target.value })}
                                    style={{ fontSize: 11 }}>
                                    <option value="InStock">In Stock</option>
                                    <option value="OutOfStock">Out of Stock</option>
                                    <option value="PreOrder">Pre-Order</option>
                                </select>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                                <input value={schema.productRatingValue ?? ""} onChange={e => update(i, { productRatingValue: e.target.value })}
                                    placeholder="Rating (e.g. 4.5)" style={fis} />
                                <input value={schema.productReviewCount ?? ""} onChange={e => update(i, { productReviewCount: e.target.value })}
                                    placeholder="Review count" style={fis} />
                            </div>
                            <input value={schema.articleImage ?? ""} onChange={e => update(i, { articleImage: e.target.value })}
                                placeholder="Product image URL" style={fis} />
                        </FieldSection>
                    )}

                    {/* Event fields */}
                    {schema.schemaTypes.includes("Event") && (
                        <FieldSection title="Event">
                            <input value={schema.eventDescription ?? ""} onChange={e => update(i, { eventDescription: e.target.value })}
                                placeholder="Event description" style={fis} />
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                                <input value={schema.eventStartDate ?? ""} onChange={e => update(i, { eventStartDate: e.target.value })}
                                    placeholder="Start (YYYY-MM-DD)" style={fis} />
                                <input value={schema.eventEndDate ?? ""} onChange={e => update(i, { eventEndDate: e.target.value })}
                                    placeholder="End (YYYY-MM-DD)" style={fis} />
                            </div>
                            <input value={schema.eventLocation ?? ""} onChange={e => update(i, { eventLocation: e.target.value })}
                                placeholder="Location / Venue name" style={fis} />
                            <input value={schema.eventPerformer ?? ""} onChange={e => update(i, { eventPerformer: e.target.value })}
                                placeholder="Performer / Speaker" style={fis} />
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                                <input value={schema.eventOfferPrice ?? ""} onChange={e => update(i, { eventOfferPrice: e.target.value })}
                                    placeholder="Ticket price" style={fis} />
                                <input value={schema.eventOfferCurrency ?? ""} onChange={e => update(i, { eventOfferCurrency: e.target.value })}
                                    placeholder="Currency (USD)" style={fis} />
                            </div>
                            <input value={schema.eventOfferUrl ?? ""} onChange={e => update(i, { eventOfferUrl: e.target.value })}
                                placeholder="Ticket URL" style={fis} />
                        </FieldSection>
                    )}

                    {/* Review / AggregateRating fields */}
                    {schema.schemaTypes.includes("Review") && (
                        <FieldSection title="Aggregate Rating">
                            <input value={schema.reviewItemName ?? ""} onChange={e => update(i, { reviewItemName: e.target.value })}
                                placeholder="Business / item name (defaults to org)" style={fis} />
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                                <input value={schema.reviewRatingValue ?? ""} onChange={e => update(i, { reviewRatingValue: e.target.value })}
                                    placeholder="Rating (e.g. 4.8)" style={fis} />
                                <input value={schema.reviewBestRating ?? ""} onChange={e => update(i, { reviewBestRating: e.target.value })}
                                    placeholder="Best (5)" style={fis} />
                                <input value={schema.reviewCount ?? ""} onChange={e => update(i, { reviewCount: e.target.value })}
                                    placeholder="Count" style={fis} />
                            </div>
                        </FieldSection>
                    )}

                    {/* VideoObject fields */}
                    {schema.schemaTypes.includes("VideoObject") && (
                        <FieldSection title="Video">
                            <input value={schema.videoName ?? ""} onChange={e => update(i, { videoName: e.target.value })}
                                placeholder="Video title" style={fis} />
                            <input value={schema.videoDescription ?? ""} onChange={e => update(i, { videoDescription: e.target.value })}
                                placeholder="Video description" style={fis} />
                            <input value={schema.videoThumbnailUrl ?? ""} onChange={e => update(i, { videoThumbnailUrl: e.target.value })}
                                placeholder="Thumbnail URL (required)" style={fis} />
                            <input value={schema.videoContentUrl ?? ""} onChange={e => update(i, { videoContentUrl: e.target.value })}
                                placeholder="Video file URL or embed URL" style={fis} />
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                                <input value={schema.videoUploadDate ?? ""} onChange={e => update(i, { videoUploadDate: e.target.value })}
                                    placeholder="Upload date (YYYY-MM-DD)" style={fis} />
                                <input value={schema.videoDuration ?? ""} onChange={e => update(i, { videoDuration: e.target.value })}
                                    placeholder="Duration (PT5M30S)" style={fis} />
                            </div>
                        </FieldSection>
                    )}

                    {/* HowTo steps */}
                    {schema.schemaTypes.includes("HowTo") && (
                        <FieldSection title="HowTo Steps">
                            <input value={schema.howToTotalTime ?? ""} onChange={e => update(i, { howToTotalTime: e.target.value })}
                                placeholder="Total time (e.g. PT30M)" style={fis} />
                            {(schema.howToSteps ?? []).map((step, si) => (
                                <div key={si} style={{
                                    background: "var(--bg-tertiary)", borderRadius: 6, padding: 8,
                                    marginBottom: 4, position: "relative",
                                }}>
                                    <button onClick={() => removeListItem(i, si, "howToSteps")} style={{
                                        position: "absolute", top: 4, right: 6,
                                        background: "transparent", border: "none", cursor: "pointer",
                                        color: "var(--text-secondary)", fontSize: 12,
                                    }}>×</button>
                                    <input value={step.name} onChange={e => updateListItem(i, si, "howToSteps", "name", e.target.value)}
                                        placeholder={`Step ${si + 1} title`} style={{ ...fis, marginBottom: 4 }} />
                                    <textarea value={step.text} onChange={e => updateListItem(i, si, "howToSteps", "text", e.target.value)}
                                        placeholder="Step instructions" rows={2} style={{ fontSize: 11, resize: "vertical" }} />
                                </div>
                            ))}
                            <button className="btn btn-secondary" onClick={() => addListItem(i, "howToSteps", { name: "", text: "" } as HowToStep)}
                                style={{ fontSize: 10, padding: "2px 8px" }}>+ Add Step</button>
                        </FieldSection>
                    )}

                    {/* FAQ items */}
                    {schema.schemaTypes.includes("FAQPage") && (
                        <FieldSection title="FAQ Items" action={
                            <button className="btn btn-secondary" onClick={() => addListItem(i, "faqItems", { question: "", answer: "" } as FAQItem)}
                                style={{ fontSize: 10, padding: "2px 8px" }}>+ Add Q&A</button>
                        }>
                            {(schema.faqItems ?? []).map((faq, fi) => (
                                <div key={fi} style={{
                                    background: "var(--bg-tertiary)", borderRadius: 6, padding: 8,
                                    marginBottom: 4, position: "relative",
                                }}>
                                    <button onClick={() => removeListItem(i, fi, "faqItems")} style={{
                                        position: "absolute", top: 4, right: 6,
                                        background: "transparent", border: "none", cursor: "pointer",
                                        color: "var(--text-secondary)", fontSize: 12,
                                    }}>×</button>
                                    <input value={faq.question} onChange={e => updateListItem(i, fi, "faqItems", "question", e.target.value)}
                                        placeholder="Question" style={{ ...fis, marginBottom: 4 }} />
                                    <textarea value={faq.answer} onChange={e => updateListItem(i, fi, "faqItems", "answer", e.target.value)}
                                        placeholder="Answer" rows={2} style={{ fontSize: 11, resize: "vertical" }} />
                                </div>
                            ))}
                            {(!schema.faqItems || schema.faqItems.length === 0) && (
                                <p style={{ fontSize: 11, color: "var(--text-secondary)", fontStyle: "italic" }}>
                                    No FAQ items yet.
                                </p>
                            )}
                        </FieldSection>
                    )}
                </div>
            ))}

            <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={addPage}>
                    + Add Page Schema
                </button>
                {schemas.length === 0 && (
                    <button className="btn btn-secondary" style={{ flex: 1 }} onClick={onLoadStarter}>
                        ✦ Load starter
                    </button>
                )}
            </div>
        </div>
    )
}

const fis: React.CSSProperties = { fontSize: 11 }

function FieldSection({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
    return (
        <div style={{ marginBottom: 10, display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <p style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{title}</p>
                {action}
            </div>
            {children}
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

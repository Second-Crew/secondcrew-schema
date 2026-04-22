import type { AuditCheck, AuditResult, SiteConfig } from "./types"

// ─── GEO readiness audit ──────────────────────────────────────────────────────
// Each check maps to a real signal that AI search engines (ChatGPT, Perplexity,
// Gemini, Claude) and Google use to understand and cite a website.

export function runAudit(config: SiteConfig): AuditResult {
    const checks: AuditCheck[] = [
        {
            id: "site_name",
            label: "Site name defined",
            description: "A clear site name helps LLMs identify and cite your brand.",
            passed: !!config.siteName.trim(),
            severity: "critical",
        },
        {
            id: "site_url",
            label: "Canonical URL set",
            description: "A canonical HTTPS URL anchors your entity in schema @id references.",
            passed: /^https:\/\/.+/.test(config.siteUrl),
            severity: "critical",
        },
        {
            id: "description",
            label: "Site description provided",
            description: "Descriptions are pulled into AI-generated summaries and rich snippets.",
            passed: config.description.trim().length >= 50,
            severity: "important",
        },
        {
            id: "organization_schema",
            label: "Organization schema enabled",
            description: "Establishes your brand as a known entity for knowledge graphs.",
            passed: config.enabledSchemas.organization,
            severity: "critical",
        },
        {
            id: "website_schema",
            label: "WebSite schema enabled",
            description: "Tells search engines the site name and enables Sitelinks Searchbox.",
            passed: config.enabledSchemas.website,
            severity: "important",
        },
        {
            id: "social_links",
            label: "Social profiles linked (sameAs)",
            description: "sameAs connections help AI resolve your brand across the web.",
            passed: Object.values(config.socialLinks).filter(Boolean).length >= 2,
            severity: "important",
        },
        {
            id: "logo",
            label: "Logo URL provided",
            description: "A logo strengthens brand recognition in rich results and AI responses.",
            passed: !!config.logoUrl?.trim(),
            severity: "nice",
        },
        {
            id: "contact_info",
            label: "Contact info in schema",
            description: "Email or phone in schema helps local AI queries surface your business.",
            passed: !!(config.orgEmail?.trim() || config.orgPhone?.trim()),
            severity: "nice",
        },
        {
            id: "llms_txt",
            label: "LLMs.txt generated",
            description: "The /llms.txt file guides AI crawlers on how to read your site.",
            passed: !!config.llmsTxt?.trim(),
            severity: "important",
        },
        {
            id: "local_business",
            label: "LocalBusiness schema (if applicable)",
            description: "Critical for local search AI queries — hours, address, phone.",
            passed: config.siteType === "local_business" ? config.enabledSchemas.localBusiness : true,
            severity: config.siteType === "local_business" ? "critical" : "nice",
        },
        {
            id: "page_schemas",
            label: "Per-page schemas configured",
            description: "FAQPage and Service schemas boost rich results for individual pages.",
            passed: (config.pageSchemas?.length ?? 0) > 0,
            severity: "important",
        },
    ]

    const weights = { critical: 3, important: 2, nice: 1 }
    const totalWeight = checks.reduce((sum, c) => sum + weights[c.severity], 0)
    const earnedWeight = checks
        .filter(c => c.passed)
        .reduce((sum, c) => sum + weights[c.severity], 0)

    const score = Math.round((earnedWeight / totalWeight) * 100)

    const schemaTypes: string[] = []
    if (config.enabledSchemas.organization) schemaTypes.push("Organization")
    if (config.enabledSchemas.website) schemaTypes.push("WebSite")
    if (config.enabledSchemas.localBusiness) schemaTypes.push("LocalBusiness")
    if (config.enabledSchemas.breadcrumb) schemaTypes.push("BreadcrumbList")
    // Review data is nested into Organization as AggregateRating rather than
    // emitted as a standalone entity — surface it under that name, not "Review".
    let hasReviewData = false
    for (const ps of config.pageSchemas ?? []) {
        for (const t of ps.schemaTypes) {
            if (t === "Review") {
                hasReviewData = true
                continue
            }
            if (!schemaTypes.includes(t)) schemaTypes.push(t)
        }
    }
    if (hasReviewData && !schemaTypes.includes("AggregateRating")) {
        schemaTypes.push("AggregateRating")
    }

    return { score, checks, schemaTypes }
}

export function scoreLabel(score: number): { label: string; color: string } {
    if (score >= 80) return { label: "Strong", color: "#22c55e" }
    if (score >= 55) return { label: "Good", color: "#f59e0b" }
    return { label: "Needs Work", color: "#ef4444" }
}

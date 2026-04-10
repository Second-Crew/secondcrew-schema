// ─── Site Config (stored in Framer pluginData) ───────────────────────────────

export type SiteType =
    | "local_business"
    | "ecommerce"
    | "blog"
    | "portfolio"
    | "saas"
    | "other"

export interface SocialLinks {
    twitter?: string
    linkedin?: string
    instagram?: string
    facebook?: string
    youtube?: string
}

export interface SiteConfig {
    // Identity
    siteName: string
    siteUrl: string
    siteType: SiteType
    description: string
    logoUrl?: string

    // Organization
    orgName?: string
    orgPhone?: string
    orgEmail?: string
    orgAddress?: string
    orgCity?: string
    orgCountry?: string
    socialLinks: SocialLinks

    // Business hours (LocalBusiness only)
    businessHours?: string

    // Enabled schemas
    enabledSchemas: EnabledSchemas

    // LLMs.txt content
    llmsTxt?: string

    // Metadata
    createdAt: string
    updatedAt: string
}

export interface EnabledSchemas {
    organization: boolean
    website: boolean
    localBusiness: boolean
    breadcrumb: boolean
}

// ─── Schema validation ────────────────────────────────────────────────────────

export interface ValidationIssue {
    field: string
    message: string
    severity: "error" | "warning"
}

// ─── GEO Audit ───────────────────────────────────────────────────────────────

export interface AuditCheck {
    id: string
    label: string
    description: string
    passed: boolean
    severity: "critical" | "important" | "nice"
}

export interface AuditResult {
    score: number          // 0–100
    checks: AuditCheck[]
    schemaTypes: string[]  // detected/generated types
}

// ─── App navigation ───────────────────────────────────────────────────────────

export type Screen = "setup" | "dashboard" | "schema" | "llmstxt"

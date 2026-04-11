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

export interface PageEntry {
    path: string       // e.g. "/putting-greens"
    title: string      // e.g. "Custom Putting Greens"
    description?: string // brief note for LLMs.txt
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

    // Key pages (used in LLMs.txt and per-page schema)
    pages?: PageEntry[]

    // Per-page schemas (FAQPage, Service)
    pageSchemas?: PageSchema[]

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

// ─── Per-page schema ─────────────────────────────────────────────────────────

export type PageSchemaType =
    | "FAQPage"
    | "Service"
    | "Article"
    | "Product"
    | "Event"
    | "HowTo"
    | "Review"
    | "VideoObject"

export interface FAQItem {
    question: string
    answer: string
}

export interface HowToStep {
    name: string
    text: string
    imageUrl?: string
}

export interface PageSchema {
    pagePath: string       // e.g. "/putting-greens"
    pageTitle: string
    schemaTypes: PageSchemaType[]
    // FAQPage data
    faqItems?: FAQItem[]
    // Service data
    serviceType?: string
    serviceDescription?: string
    areaServed?: string
    priceRange?: string
    // Article data
    articleAuthor?: string
    articleDatePublished?: string
    articleDateModified?: string
    articleImage?: string
    // Product data
    productBrand?: string
    productPrice?: string
    productCurrency?: string
    productAvailability?: string   // "InStock" | "OutOfStock" | "PreOrder"
    productRatingValue?: string
    productReviewCount?: string
    // Event data
    eventStartDate?: string
    eventEndDate?: string
    eventLocation?: string
    eventDescription?: string
    eventPerformer?: string
    eventOfferPrice?: string
    eventOfferCurrency?: string
    eventOfferUrl?: string
    // HowTo data
    howToSteps?: HowToStep[]
    howToTotalTime?: string        // ISO 8601 duration, e.g. "PT30M"
    // Review / AggregateRating data
    reviewItemName?: string
    reviewRatingValue?: string
    reviewBestRating?: string
    reviewCount?: string
    // VideoObject data
    videoName?: string
    videoDescription?: string
    videoThumbnailUrl?: string
    videoUploadDate?: string
    videoContentUrl?: string
    videoDuration?: string         // ISO 8601 duration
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

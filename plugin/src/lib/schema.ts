import type { PageSchema, SiteConfig } from "./types"

// ─── Helpers ─────────────────────────────────────────────────────────────────

function ensureTrailingSlash(url: string): string {
    return url.endsWith("/") ? url : url + "/"
}

function buildSocialLinks(config: SiteConfig): string[] {
    const { socialLinks, siteUrl } = config
    const links: string[] = [siteUrl]
    if (socialLinks.twitter) links.push(socialLinks.twitter)
    if (socialLinks.linkedin) links.push(socialLinks.linkedin)
    if (socialLinks.instagram) links.push(socialLinks.instagram)
    if (socialLinks.facebook) links.push(socialLinks.facebook)
    if (socialLinks.youtube) links.push(socialLinks.youtube)
    return links.filter(Boolean)
}

// ─── Individual schema builders ───────────────────────────────────────────────

function buildOrganizationSchema(config: SiteConfig): object | null {
    if (!config.enabledSchemas.organization) return null
    const schema: Record<string, unknown> = {
        "@type": "Organization",
        "@id": `${config.siteUrl}#organization`,
        name: config.orgName || config.siteName,
        url: config.siteUrl,
        sameAs: buildSocialLinks(config),
    }
    if (config.logoUrl) {
        schema.logo = {
            "@type": "ImageObject",
            url: config.logoUrl,
        }
    }
    if (config.orgEmail) schema.email = config.orgEmail
    if (config.orgPhone) schema.telephone = config.orgPhone
    const rating = getAggregateRating(config)
    if (rating) schema.aggregateRating = rating
    if (config.orgAddress || config.orgCity || config.orgCountry) {
        schema.address = {
            "@type": "PostalAddress",
            ...(config.orgAddress ? { streetAddress: config.orgAddress } : {}),
            ...(config.orgCity ? { addressLocality: config.orgCity } : {}),
            ...(config.orgCountry ? { addressCountry: config.orgCountry } : {}),
        }
    }
    return schema
}

function buildWebSiteSchema(config: SiteConfig): object | null {
    if (!config.enabledSchemas.website) return null
    return {
        "@type": "WebSite",
        "@id": `${config.siteUrl}#website`,
        name: config.siteName,
        url: config.siteUrl,
        description: config.description,
        publisher: {
            "@id": `${config.siteUrl}#organization`,
        },
        potentialAction: {
            "@type": "SearchAction",
            target: {
                "@type": "EntryPoint",
                urlTemplate: `${ensureTrailingSlash(config.siteUrl)}search?q={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
        },
    }
}

function buildLocalBusinessSchema(config: SiteConfig): object | null {
    if (!config.enabledSchemas.localBusiness) return null
    const schema: Record<string, unknown> = {
        "@type": "LocalBusiness",
        "@id": `${config.siteUrl}#localbusiness`,
        name: config.orgName || config.siteName,
        url: config.siteUrl,
        description: config.description,
    }
    if (config.orgPhone) schema.telephone = config.orgPhone
    if (config.orgEmail) schema.email = config.orgEmail
    if (config.logoUrl) schema.image = config.logoUrl
    if (config.orgAddress || config.orgCity || config.orgCountry) {
        schema.address = {
            "@type": "PostalAddress",
            ...(config.orgAddress ? { streetAddress: config.orgAddress } : {}),
            ...(config.orgCity ? { addressLocality: config.orgCity } : {}),
            ...(config.orgCountry ? { addressCountry: config.orgCountry } : {}),
        }
    }
    if (config.businessHours) {
        schema.openingHours = config.businessHours
    }
    return schema
}

// ─── Per-page schema builders ────────────────────────────────────────────────

function buildFAQPageSchema(page: PageSchema, config: SiteConfig): object | null {
    if (!page.schemaTypes.includes("FAQPage")) return null
    if (!page.faqItems || page.faqItems.length === 0) return null
    return {
        "@type": "FAQPage",
        "@id": `${ensureTrailingSlash(config.siteUrl)}${page.pagePath.replace(/^\//, "")}#faqpage`,
        mainEntity: page.faqItems.map(faq => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
                "@type": "Answer",
                text: faq.answer,
            },
        })),
    }
}

function buildServiceSchema(page: PageSchema, config: SiteConfig): object | null {
    if (!page.schemaTypes.includes("Service")) return null
    const schema: Record<string, unknown> = {
        "@type": "Service",
        "@id": `${ensureTrailingSlash(config.siteUrl)}${page.pagePath.replace(/^\//, "")}#service`,
        name: page.serviceType || page.pageTitle,
        url: `${ensureTrailingSlash(config.siteUrl)}${page.pagePath.replace(/^\//, "")}`,
        provider: { "@id": `${config.siteUrl}#organization` },
    }
    if (page.serviceDescription) schema.description = page.serviceDescription
    if (page.areaServed) {
        schema.areaServed = {
            "@type": "Place",
            name: page.areaServed,
        }
    }
    if (page.priceRange) schema.priceRange = page.priceRange
    return schema
}

function buildPageBreadcrumb(page: PageSchema, config: SiteConfig): object {
    return {
        "@type": "BreadcrumbList",
        "@id": `${ensureTrailingSlash(config.siteUrl)}${page.pagePath.replace(/^\//, "")}#breadcrumb`,
        itemListElement: [
            {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: config.siteUrl,
            },
            {
                "@type": "ListItem",
                position: 2,
                name: page.pageTitle,
                item: `${ensureTrailingSlash(config.siteUrl)}${page.pagePath.replace(/^\//, "")}`,
            },
        ],
    }
}

function buildArticleSchema(page: PageSchema, config: SiteConfig): object | null {
    if (!page.schemaTypes.includes("Article")) return null
    const pageUrl = `${ensureTrailingSlash(config.siteUrl)}${page.pagePath.replace(/^\//, "")}`
    const schema: Record<string, unknown> = {
        "@type": "Article",
        "@id": `${pageUrl}#article`,
        headline: page.pageTitle,
        url: pageUrl,
        publisher: { "@id": `${config.siteUrl}#organization` },
    }
    if (page.articleAuthor) schema.author = { "@type": "Person", name: page.articleAuthor }
    if (page.articleDatePublished) schema.datePublished = page.articleDatePublished
    if (page.articleDateModified) schema.dateModified = page.articleDateModified
    if (page.articleImage) schema.image = page.articleImage
    if (page.serviceDescription) schema.description = page.serviceDescription
    return schema
}

function buildProductSchema(page: PageSchema, config: SiteConfig): object | null {
    if (!page.schemaTypes.includes("Product")) return null
    const pageUrl = `${ensureTrailingSlash(config.siteUrl)}${page.pagePath.replace(/^\//, "")}`
    const schema: Record<string, unknown> = {
        "@type": "Product",
        "@id": `${pageUrl}#product`,
        name: page.pageTitle,
        url: pageUrl,
    }
    if (page.serviceDescription) schema.description = page.serviceDescription
    if (page.articleImage) schema.image = page.articleImage
    if (page.productBrand) schema.brand = { "@type": "Brand", name: page.productBrand }
    if (page.productPrice && page.productCurrency) {
        schema.offers = {
            "@type": "Offer",
            price: page.productPrice,
            priceCurrency: page.productCurrency,
            availability: `https://schema.org/${page.productAvailability || "InStock"}`,
            seller: { "@id": `${config.siteUrl}#organization` },
        }
    }
    if (page.productRatingValue) {
        schema.aggregateRating = {
            "@type": "AggregateRating",
            ratingValue: page.productRatingValue,
            reviewCount: page.productReviewCount || "1",
        }
    }
    return schema
}

function buildEventSchema(page: PageSchema, config: SiteConfig): object | null {
    if (!page.schemaTypes.includes("Event")) return null
    const pageUrl = `${ensureTrailingSlash(config.siteUrl)}${page.pagePath.replace(/^\//, "")}`
    const schema: Record<string, unknown> = {
        "@type": "Event",
        "@id": `${pageUrl}#event`,
        name: page.pageTitle,
        url: pageUrl,
    }
    if (page.eventDescription) schema.description = page.eventDescription
    if (page.eventStartDate) schema.startDate = page.eventStartDate
    if (page.eventEndDate) schema.endDate = page.eventEndDate
    if (page.eventLocation) {
        schema.location = { "@type": "Place", name: page.eventLocation }
    }
    if (page.eventPerformer) {
        schema.performer = { "@type": "Person", name: page.eventPerformer }
    }
    if (page.eventOfferPrice) {
        schema.offers = {
            "@type": "Offer",
            price: page.eventOfferPrice,
            priceCurrency: page.eventOfferCurrency || "USD",
            ...(page.eventOfferUrl ? { url: page.eventOfferUrl } : {}),
        }
    }
    if (page.articleImage) schema.image = page.articleImage
    return schema
}

function buildHowToSchema(page: PageSchema, config: SiteConfig): object | null {
    if (!page.schemaTypes.includes("HowTo")) return null
    if (!page.howToSteps?.length) return null
    const pageUrl = `${ensureTrailingSlash(config.siteUrl)}${page.pagePath.replace(/^\//, "")}`
    const schema: Record<string, unknown> = {
        "@type": "HowTo",
        "@id": `${pageUrl}#howto`,
        name: page.pageTitle,
        url: pageUrl,
        step: page.howToSteps.map((step, i) => {
            const s: Record<string, unknown> = {
                "@type": "HowToStep",
                position: i + 1,
                name: step.name,
                text: step.text,
            }
            if (step.imageUrl) s.image = step.imageUrl
            return s
        }),
    }
    if (page.serviceDescription) schema.description = page.serviceDescription
    if (page.howToTotalTime) schema.totalTime = page.howToTotalTime
    if (page.articleImage) schema.image = page.articleImage
    return schema
}

/** Review data is not emitted standalone — it's nested into the Organization entity via getAggregateRating. */
function buildReviewSchema(_page: PageSchema, _config: SiteConfig): object | null {
    return null
}

/** Finds the first Review page schema and returns an AggregateRating object to nest inside a parent entity. */
function getAggregateRating(config: SiteConfig): object | null {
    const reviewPage = config.pageSchemas?.find(
        p => p.schemaTypes.includes("Review") && p.reviewRatingValue
    )
    if (!reviewPage) return null
    return {
        "@type": "AggregateRating",
        ratingValue: reviewPage.reviewRatingValue,
        bestRating: reviewPage.reviewBestRating || "5",
        reviewCount: reviewPage.reviewCount || "1",
    }
}

function buildVideoSchema(page: PageSchema, _config: SiteConfig): object | null {
    if (!page.schemaTypes.includes("VideoObject")) return null
    if (!page.videoName || !page.videoThumbnailUrl) return null
    const schema: Record<string, unknown> = {
        "@type": "VideoObject",
        name: page.videoName,
        thumbnailUrl: page.videoThumbnailUrl,
    }
    if (page.videoDescription) schema.description = page.videoDescription
    if (page.videoUploadDate) schema.uploadDate = page.videoUploadDate
    if (page.videoContentUrl) schema.contentUrl = page.videoContentUrl
    if (page.videoDuration) schema.duration = page.videoDuration
    return schema
}

// ─── Aggregate per-page schemas ─────────────────────────────────────────────

const PAGE_SCHEMA_BUILDERS = [
    buildFAQPageSchema,
    buildServiceSchema,
    buildArticleSchema,
    buildProductSchema,
    buildEventSchema,
    buildHowToSchema,
    buildReviewSchema,
    buildVideoSchema,
] as const

function buildPageSchemas(config: SiteConfig): object[] {
    if (!config.pageSchemas?.length) return []
    const entities: object[] = []
    for (const page of config.pageSchemas) {
        for (const builder of PAGE_SCHEMA_BUILDERS) {
            const entity = builder(page, config as never)
            if (entity) entities.push(entity)
        }
        if (config.enabledSchemas.breadcrumb) {
            entities.push(buildPageBreadcrumb(page, config))
        }
    }
    return entities
}

// ─── Main: build full @graph JSON-LD ─────────────────────────────────────────

export function buildSchemaGraph(config: SiteConfig): string {
    const entities = [
        buildOrganizationSchema(config),
        buildWebSiteSchema(config),
        buildLocalBusinessSchema(config),
        buildBreadcrumbSchema(config),
        ...buildPageSchemas(config),
    ].filter(Boolean)

    const graph = {
        "@context": "https://schema.org",
        "@graph": entities,
    }

    return JSON.stringify(graph, null, 2)
}

export function buildSchemaScriptTag(config: SiteConfig): string {
    // Escape characters that would break out of the <script> tag or JS context.
    // JSON.stringify does not escape "<", U+2028, or U+2029 — all valid in JSON
    // strings but unsafe inside an inline <script>.
    const json = buildSchemaGraph(config)
        .replace(/</g, "\\u003c")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029")
    return `<script type="application/ld+json">\n${json}\n</script>`
}

// ─── Breadcrumb (homepage-level; per-page needs CMS mapping) ────────────────

function buildBreadcrumbSchema(config: SiteConfig): object | null {
    if (!config.enabledSchemas.breadcrumb) return null
    return {
        "@type": "BreadcrumbList",
        "@id": `${config.siteUrl}#breadcrumb`,
        itemListElement: [
            {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: config.siteUrl,
            },
        ],
    }
}

// ─── Validation ───────────────────────────────────────────────────────────────

// Re-export the canonical type from types.ts
import type { ValidationIssue } from "./types"
export type { ValidationIssue }

export function validateConfig(config: SiteConfig): ValidationIssue[] {
    const issues: ValidationIssue[] = []

    if (!config.siteName.trim()) {
        issues.push({ field: "siteName", message: "Site name is required", severity: "error" })
    }
    if (!config.siteUrl.trim()) {
        issues.push({ field: "siteUrl", message: "Site URL is required", severity: "error" })
    } else if (!/^https:\/\/.+/.test(config.siteUrl)) {
        issues.push({ field: "siteUrl", message: "URL must start with https:// — AI crawlers and schema.org @id references require HTTPS", severity: "error" })
    }
    if (!config.description.trim()) {
        issues.push({ field: "description", message: "Description improves AI discoverability", severity: "warning" })
    }
    if (Object.values(config.socialLinks).filter(Boolean).length === 0) {
        issues.push({ field: "socialLinks", message: "Add social profiles to strengthen entity identity", severity: "warning" })
    }
    if (config.enabledSchemas.localBusiness && !config.orgPhone) {
        issues.push({ field: "orgPhone", message: "Phone number recommended for LocalBusiness schema", severity: "warning" })
    }

    return issues
}

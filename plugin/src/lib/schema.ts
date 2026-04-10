import type { SiteConfig } from "./types"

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

// ─── Main: build full @graph JSON-LD ─────────────────────────────────────────

export function buildSchemaGraph(config: SiteConfig): string {
    const entities = [
        buildOrganizationSchema(config),
        buildWebSiteSchema(config),
        buildLocalBusinessSchema(config),
    ].filter(Boolean)

    const graph = {
        "@context": "https://schema.org",
        "@graph": entities,
    }

    return JSON.stringify(graph, null, 2)
}

export function buildSchemaScriptTag(config: SiteConfig): string {
    return `<script type="application/ld+json">\n${buildSchemaGraph(config)}\n</script>`
}

// ─── Validation ───────────────────────────────────────────────────────────────

export interface ValidationIssue {
    field: string
    message: string
    severity: "error" | "warning"
}

export function validateConfig(config: SiteConfig): ValidationIssue[] {
    const issues: ValidationIssue[] = []

    if (!config.siteName.trim()) {
        issues.push({ field: "siteName", message: "Site name is required", severity: "error" })
    }
    if (!config.siteUrl.trim()) {
        issues.push({ field: "siteUrl", message: "Site URL is required", severity: "error" })
    } else if (!/^https?:\/\/.+/.test(config.siteUrl)) {
        issues.push({ field: "siteUrl", message: "URL must start with https://", severity: "error" })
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

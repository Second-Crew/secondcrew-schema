import type { SiteConfig } from "./types"

// ─── LLMs.txt generator ───────────────────────────────────────────────────────
// Follows the llmstxt.org specification:
// - H1: site name (required)
// - Blockquote: short summary
// - Content sections in markdown
// - File lists with [name](url): optional notes

function ensureTrailingSlash(url: string): string {
    return url.endsWith("/") ? url : url + "/"
}

export function generateLLMsTxt(config: SiteConfig): string {
    const { siteName, description, orgName, orgEmail, socialLinks, siteType } = config
    const siteUrl = ensureTrailingSlash(config.siteUrl)

    const typeLabels: Record<string, string> = {
        local_business: "local business",
        ecommerce: "e-commerce store",
        blog: "blog",
        portfolio: "portfolio",
        saas: "SaaS product",
        other: "website",
    }

    const lines: string[] = []

    // Required H1
    lines.push(`# ${siteName}`)
    lines.push("")

    // Blockquote summary
    if (description.trim()) {
        lines.push(`> ${description.trim()}`)
    } else {
        lines.push(`> ${siteName} is a ${typeLabels[siteType]} at ${siteUrl}.`)
    }
    lines.push("")

    // Organization section
    if (orgName || orgEmail) {
        lines.push("## Organization")
        lines.push("")
        if (orgName) lines.push(`- **Name**: ${orgName}`)
        lines.push(`- **Website**: ${siteUrl}`)
        if (orgEmail) lines.push(`- **Contact**: ${orgEmail}`)
        lines.push("")
    }

    // Social profiles section
    const socials = Object.entries(socialLinks).filter(([, v]) => !!v)
    if (socials.length > 0) {
        lines.push("## Social Profiles")
        lines.push("")
        for (const [platform, url] of socials) {
            const label = platform.charAt(0).toUpperCase() + platform.slice(1)
            lines.push(`- [${label}](${url})`)
        }
        lines.push("")
    }

    // Key pages section
    lines.push("## Key Pages")
    lines.push("")
    lines.push(`- [Homepage](${siteUrl}): Main entry point`)

    // User-defined pages
    const pages = config.pages ?? []
    if (pages.length > 0) {
        for (const page of pages) {
            const url = siteUrl + page.path.replace(/^\//, "")
            const note = page.description ? `: ${page.description}` : ""
            lines.push(`- [${page.title}](${url})${note}`)
        }
    } else {
        // Fallback generic pages
        lines.push(`- [About](${siteUrl}about): About the organization`)
        lines.push(`- [Contact](${siteUrl}contact): Contact information`)
    }
    lines.push("")

    // Optional section
    lines.push("## Optional")
    lines.push("")
    lines.push(`- [Sitemap](${siteUrl}sitemap.xml): Full site index`)
    lines.push("")

    return lines.join("\n")
}

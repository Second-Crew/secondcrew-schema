import type { PageEntry, PageSchema, SiteType } from "./types"

// ─── Starter presets ─────────────────────────────────────────────────────────
// Scaffolds realistic PageEntry and PageSchema defaults so users can see the
// plugin do something useful on first run. Users are expected to adjust in-UI.
//
// Presets are keyed by siteType; siteUrl and location details are pulled from
// the current SiteConfig at load time so the result is still specific to them.

export function getStarterPages(siteType: SiteType): PageEntry[] {
    switch (siteType) {
        case "local_business":
            return [
                { path: "/services", title: "Services", description: "Full list of services we offer" },
                { path: "/gallery", title: "Gallery", description: "Examples of past projects" },
                { path: "/about", title: "About", description: "About the team and the business" },
                { path: "/faq", title: "FAQ", description: "Frequently asked questions" },
                { path: "/contact", title: "Contact", description: "Get a quote or book a consultation" },
            ]
        case "ecommerce":
            return [
                { path: "/shop", title: "Shop", description: "All products" },
                { path: "/collections", title: "Collections", description: "Curated product groups" },
                { path: "/about", title: "About", description: "Our story and mission" },
                { path: "/shipping", title: "Shipping & Returns", description: "Policies and timelines" },
                { path: "/contact", title: "Contact", description: "Customer support" },
            ]
        case "blog":
            return [
                { path: "/articles", title: "Articles", description: "All published posts" },
                { path: "/topics", title: "Topics", description: "Browse by topic" },
                { path: "/about", title: "About", description: "About the author and the publication" },
                { path: "/subscribe", title: "Subscribe", description: "Newsletter signup" },
            ]
        case "portfolio":
            return [
                { path: "/work", title: "Work", description: "Selected projects and case studies" },
                { path: "/about", title: "About", description: "Background, experience, and process" },
                { path: "/contact", title: "Contact", description: "Get in touch about a project" },
            ]
        case "saas":
            return [
                { path: "/product", title: "Product", description: "Features and capabilities" },
                { path: "/pricing", title: "Pricing", description: "Plans and pricing" },
                { path: "/docs", title: "Documentation", description: "Guides and API reference" },
                { path: "/changelog", title: "Changelog", description: "Recent product updates" },
                { path: "/contact", title: "Contact", description: "Sales and support" },
            ]
        default:
            return [
                { path: "/about", title: "About", description: "About this site" },
                { path: "/contact", title: "Contact", description: "Get in touch" },
            ]
    }
}

export function getStarterPageSchemas(siteType: SiteType, areaServed?: string): PageSchema[] {
    const area = areaServed?.trim() || ""
    switch (siteType) {
        case "local_business":
            return [
                {
                    pagePath: "/services",
                    pageTitle: "Services",
                    schemaTypes: ["Service"],
                    serviceType: "Professional Services",
                    serviceDescription: "Full range of services offered. Replace this description with your specific service offering.",
                    ...(area ? { areaServed: area } : {}),
                    priceRange: "$$",
                },
                {
                    pagePath: "/faq",
                    pageTitle: "Frequently Asked Questions",
                    schemaTypes: ["FAQPage"],
                    faqItems: [
                        {
                            question: "What areas do you serve?",
                            answer: area
                                ? `We serve ${area} and surrounding areas.`
                                : "Update this answer with the regions you cover.",
                        },
                        {
                            question: "How long does a typical project take?",
                            answer: "Most projects are completed within 1–3 weeks, depending on scope. Replace this with your typical timeline.",
                        },
                        {
                            question: "Do you offer free quotes or consultations?",
                            answer: "Yes. Contact us to schedule a free on-site consultation.",
                        },
                        {
                            question: "Is your work guaranteed?",
                            answer: "We stand behind every project. Replace this with your warranty or guarantee details.",
                        },
                    ],
                },
            ]
        case "ecommerce":
            return [
                {
                    pagePath: "/faq",
                    pageTitle: "Frequently Asked Questions",
                    schemaTypes: ["FAQPage"],
                    faqItems: [
                        { question: "How long does shipping take?", answer: "Standard shipping is 3–5 business days. Replace with your actual timeline." },
                        { question: "What is your return policy?", answer: "Returns accepted within 30 days of purchase in original condition." },
                        { question: "Do you ship internationally?", answer: "Update this answer with the countries you ship to." },
                    ],
                },
            ]
        case "blog":
            return []
        case "portfolio":
            return []
        case "saas":
            return [
                {
                    pagePath: "/faq",
                    pageTitle: "Frequently Asked Questions",
                    schemaTypes: ["FAQPage"],
                    faqItems: [
                        { question: "Is there a free trial?", answer: "Replace with your trial or free-tier details." },
                        { question: "Can I cancel anytime?", answer: "Yes — cancellation is self-serve from your account settings." },
                        { question: "Do you offer a discount for annual billing?", answer: "Replace with your annual discount, if any." },
                    ],
                },
            ]
        default:
            return []
    }
}

import { framer } from "framer-plugin"
import type { SiteConfig } from "./types"

const PLUGIN_DATA_KEY = "secondcrew-schema-config"

export const DEFAULT_CONFIG: SiteConfig = {
    siteName: "",
    siteUrl: "",
    siteType: "other",
    description: "",
    orgName: "",
    orgPhone: "",
    orgEmail: "",
    orgAddress: "",
    orgCity: "",
    orgCountry: "",
    socialLinks: {},
    enabledSchemas: {
        organization: true,
        website: true,
        localBusiness: false,
        breadcrumb: true,
    },
    llmsTxt: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
}

export async function loadConfig(): Promise<SiteConfig | null> {
    const raw = await framer.getPluginData(PLUGIN_DATA_KEY)
    if (!raw) return null
    try {
        return JSON.parse(raw) as SiteConfig
    } catch {
        return null
    }
}

export async function saveConfig(config: SiteConfig): Promise<void> {
    const updated = { ...config, updatedAt: new Date().toISOString() }
    await framer.setPluginData(PLUGIN_DATA_KEY, JSON.stringify(updated))
}

export async function clearConfig(): Promise<void> {
    await framer.setPluginData(PLUGIN_DATA_KEY, null)
}

import type { SiteConfig, ThemeConfig, SettingsConfig, UmamiAnalyticsConfig, AnalyticsConfig } from "../types";

export const SITE: SiteConfig = {
    website: "https://luxueqiang.ac.cn/",
    author: "XUEQIANG LU",
    desc: "Personal academic homepage of Xueqiang Lu — Assistant Professor specializing in geological hazards, landslide and moraine dam breaching, and outburst floods.",
    title: "XUEQIANG LU",
    ogImage: "xueqiang-lu.jpeg",
    postPerPage: 5,
    favicon: "/favicon.svg",
    lang: "en",
};

export const THEME_CONFIG: ThemeConfig = {
    lightAndDark: true,
    themeLight: "light_default",
    themeDark: "dark_notepad",
};

export const SETTINGS: SettingsConfig = {
    showTagsInNavbar: true,
    showRSSInFooter: true,
    addDevToolsInProduction: true,
};

const umami: UmamiAnalyticsConfig = {
    websiteId: "", // e.g., 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx'
    src: "https://cloud.umami.is/script.js", // Default Umami cloud script URL
}

export const ANALYTICS: AnalyticsConfig = {
    // Google Analytics 4 Measurement ID (e.g., 'G-XXXXXXXXXX')
    ga4Id: import.meta.env.PROD ? import.meta.env.PUBLIC_GA4_ID || "" : "",
    // Umami Analytics configuration
    umami: umami
};

import { getCollection, getEntry } from "astro:content";
import { SITE, PAGES } from "../config";
import { PAGES_ZH } from "../config/pages-zh";

export const contentSections = ["publications", "talks", "teaching", "projects", "posts"] as const;
export type ContentSection = typeof contentSections[number];
export type Language = "en" | "zh";

export function activeContentSections(language: Language): ContentSection[] {
    const pages = language === "zh" ? PAGES_ZH : PAGES;
    return contentSections.filter(name => pages[name === "posts" ? "blog" : name].isActive !== false);
}

export function routePath(path: string) {
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");
    if (base && (path === base || path.startsWith(base + "/"))) return path.slice(base.length) || "/";
    return path;
}

export function languageFor(path: string): Language {
    return /^\/zh(?:\/|$)/.test(routePath(path)) ? "zh" : "en";
}

export function languageUrl(path: string, language: Language) {
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");
    return base + (language === "zh" ? "/zh" : "") + (path.startsWith("/") ? path : "/" + path);
}

export async function alternateLanguageUrl(pathname: string) {
    const language = languageFor(pathname) === "zh" ? "en" : "zh";
    const path = routePath(pathname).replace(/^\/zh(?=\/|$)/, "") || "/";
    const [section, slug] = path.split("/").filter(Boolean).map(decodeURIComponent);
    if (!section) return languageUrl("/", language);
    if (section === "cv") return languageUrl("/cv/", language);
    if (section === "tags") {
        const entries = slug
            ? await Promise.all(activeContentSections(language).map(name => getCollection(language === "zh" ? `${name}Zh` : name)))
            : [];
        const hasTag = entries.flat().some(entry => entry.data.tags?.some(tag => tag.trim().toLowerCase() === slug));
        return languageUrl(hasTag ? path : "/tags/", language);
    }
    if (!contentSections.some(name => name === section)) return languageUrl("/", language);
    const collection = section as ContentSection;
    const targetPages = language === "zh" ? PAGES_ZH : PAGES;
    if (targetPages[collection === "posts" ? "blog" : collection].isActive === false) return languageUrl("/", language);
    if (slug) {
        const target = language === "zh" ? `${collection}Zh` as const : collection;
        const entry = await getEntry(target, slug);
        if (entry) return languageUrl(path, language);
        if (collection === "posts" && /^\d+$/.test(slug)) {
            const posts = await getCollection(language === "zh" ? "postsZh" : "posts");
            if (Number(slug) <= Math.ceil(posts.length / SITE.postPerPage)) return languageUrl(path, language);
        }
    }
    return languageUrl(`/${collection}/`, language);
}

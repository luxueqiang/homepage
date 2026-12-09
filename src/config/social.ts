import type { SocialLink } from "../types";

export const SOCIALS: SocialLink[] = [
    { name: "Email", href: "mailto:luxueqiang2018@gmail.com", linkTitle: "Email Xueqiang Lu", isActive: true },
    { name: "ResearchGate", href: "https://www.researchgate.net/profile/Xueqiang-Lu-2", linkTitle: "ResearchGate profile", isActive: true },
    { name: "Twitter", href: "https://twitter.com/LU_XUEQIANG", linkTitle: "Twitter profile", isActive: true },
    { name: "GitHub", href: "https://github.com/luxueqiang", linkTitle: "GitHub profile", isActive: true },
    { name: "Weibo", href: "https://www.weibo.com/u/3722292894", linkTitle: "Weibo profile", isActive: true },
    { name: "Google Scholar", href: "https://scholar.google.com/citations?user=Bg80K9YAAAAJ", linkTitle: "Google Scholar profile", isActive: true },
    { name: "ORCID", href: "https://orcid.org/0000-0002-8457-1657", linkTitle: "ORCID profile", isActive: true },
];

export const SOCIAL_ICONS: Record<string, string> = {
    Email: "Mail",
    GitHub: "Github",
    Linkedin: "LinkedIn",
    "Google Scholar": "GoogleScholar",
};

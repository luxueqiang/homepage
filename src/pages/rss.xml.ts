import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { SITE, PAGES } from "../config";
import { PAGES_ZH } from "../config/pages-zh";
import { languageFor, languageUrl } from "../utils/language";

export async function GET(context: any) {
    const language = languageFor(context.url.pathname);
    const chinese = language === "zh";
    const pages = chinese ? PAGES_ZH : PAGES;
    const posts = pages.blog.isActive !== false ? await getCollection(chinese ? "postsZh" : "posts") : [];
    const publications = pages.publications.isActive !== false ? await getCollection(chinese ? "publicationsZh" : "publications") : [];

    const items = [
        ...posts.map((post: any) => ({
            title: post.data.title,
            pubDate: post.data.date,
            description: post.data.description,
            link: languageUrl(`/posts/${post.id}/`, language),
        })),
        ...publications.map((pub: any) => ({
            title: `${chinese ? "【论文】" : "[Publication] "}${pub.data.title}`,
            pubDate: pub.data.date,
            description: pub.data.description || `Published in ${pub.data.journal || 'Journal'}`,
            link: languageUrl(`/publications/${pub.id}/`, language),
        })),
    ].sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

    return rss({
        title: chinese ? "鲁学强的学术网站" : SITE.title,
        description: chinese ? "博客与科研论文" : SITE.desc,
        site: context.site || SITE.website,
        items,
    });
}

import { getCollection } from 'astro:content';
import { PAGES } from '../config';

type Section = 'publications' | 'talks' | 'projects' | 'posts' | 'teaching';

function activeSections(): Section[] {
    const sections: Section[] = ['publications', 'talks', 'projects'];
    if (PAGES.blog.isActive !== false) sections.push('posts');
    if (PAGES.teaching.isActive !== false) sections.push('teaching');
    return sections;
}

export async function getAllTags() {
    const collections = await Promise.all(activeSections().map(section => getCollection(section)));
    const allEntries = collections.flat();
    const tags: Record<string, number> = {};

    allEntries.forEach(entry => {
        const entryTags = (entry.data as any).tags || [];
        entryTags.forEach((tag: string) => {
            const normalizedTag = tag.trim().toLowerCase();
            if (normalizedTag) {
                tags[normalizedTag] = (tags[normalizedTag] || 0) + 1;
            }
        });
    });

    return Object.entries(tags)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export async function getContentByTag(tag: string) {
    const normalizedSearchTag = tag.toLowerCase();

    const result: any[] = [];
    for (const section of activeSections()) {
        const entries = await getCollection(section);
        for (const entry of entries) {
            const entryTags = (entry.data as any).tags || [];
            if (entryTags.some((t: string) => t.toLowerCase() === normalizedSearchTag)) {
                result.push({ ...entry, collection: section });
            }
        }
    }

    return result.sort((a, b) => {
        const dateA = new Date((a.data as any).date || 0);
        const dateB = new Date((b.data as any).date || 0);
        return dateB.getTime() - dateA.getTime();
    });
}

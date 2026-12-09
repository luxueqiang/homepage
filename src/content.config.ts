import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'zod';

const publications = {
    schema: z.object({
        title: z.string(),
        publication_type: z.enum(["journal", "conference"]).default("journal"),
        author: z.string().optional(),
        corresponding_author: z.string().optional(),
        date: z.string().optional(),
        journal: z.string().optional(),
        doi: z.string().optional(),
        google_scholar: z.object({
            id: z.string().regex(/^[\w-]+:[\w-]+$/),
            count: z.number().int().nonnegative().optional(),
            checked_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        }).optional(),
        external_url: z.string().optional(),
        image: z.string().optional(),
        description: z.string().optional(),
        tags: z.array(z.string()).optional(),
    }),
};

const talks = {
    schema: z.object({
        title: z.string(),
        date: z.string().optional(),
        event: z.string().optional(),
        external_url: z.string().optional(),
        description: z.string().optional(),
        tags: z.array(z.string()).optional(),
        image: z.string().optional(),
    }),
};

const posts = {
    schema: z.object({
        title: z.string(),
        date: z.string().optional(),
        description: z.string().optional(),
        author: z.string().optional(),
        tags: z.array(z.string()).optional(),
        external_url: z.string().optional(),
        image: z.string().optional(),
    }),
};

const teaching = {
    schema: z.object({
        title: z.string(),
        institution: z.string().optional(),
        description: z.string().optional(),
        tags: z.array(z.string()).optional(),
        external_url: z.string().url().optional(),
    }),
};

const bio = {
    schema: z.object({
        pageTitle: z.string().optional(),
        pageSubtitle: z.string().optional(),
        name: z.string(),
        avatar: z.string(),
        shortBio: z.string().optional(),
        institution: z.string().optional(),
        location: z.string().optional(),
    }),
};

const projects = {
    schema: z.object({
        title: z.string(),
        description: z.string().optional(),
        tags: z.array(z.string()).optional(),
        external_url: z.string().optional(),
        image: z.string().optional(),
    }),
};

const cv = {
    schema: z.object({
        pageTitle: z.string().optional(),
        pageSubtitle: z.string().optional(),
        experience: z.array(z.object({
            role: z.string(),
            institution: z.string(),
            period: z.string(),
            description: z.string(),
        })).optional(),
        education: z.array(z.object({
            degree: z.string(),
            institution: z.string(),
            period: z.string(),
            thesis: z.string().optional(),
            description: z.string().optional(),
        })).optional(),
    }),
};

function fromFolder(folder: string, pattern = "**/*.md") {
    return glob({ pattern, base: folder });
}

export const collections = {
    publications: defineCollection({ ...publications, loader: fromFolder("./content_ENG/1-publications") }),
    publicationsZh: defineCollection({ ...publications, loader: fromFolder("./content_CN/1-publications") }),
    talks: defineCollection({ ...talks, loader: fromFolder("./content_ENG/2-talks") }),
    talksZh: defineCollection({ ...talks, loader: fromFolder("./content_CN/2-talks") }),
    posts: defineCollection({ ...posts, loader: fromFolder("./content_ENG/5-blog") }),
    postsZh: defineCollection({ ...posts, loader: fromFolder("./content_CN/5-blog") }),
    teaching: defineCollection({ ...teaching, loader: fromFolder("./content_ENG/3-teaching") }),
    teachingZh: defineCollection({ ...teaching, loader: fromFolder("./content_CN/3-teaching") }),
    bio: defineCollection({ ...bio, loader: fromFolder("./content_ENG/0-about") }),
    bioZh: defineCollection({ ...bio, loader: fromFolder("./content_CN/0-about") }),
    projects: defineCollection({ ...projects, loader: fromFolder("./content_ENG/4-projects") }),
    projectsZh: defineCollection({ ...projects, loader: fromFolder("./content_CN/4-projects") }),
    cv: defineCollection({ ...cv, loader: fromFolder("./content_ENG/6-cv") }),
    cvZh: defineCollection({ ...cv, loader: fromFolder("./content_CN/6-cv") }),
};

import type { PagesConfig } from "../types";
import blog from "../../content_ENG/5-blog/page.json";
import publications from "../../content_ENG/1-publications/page.json";
import talks from "../../content_ENG/2-talks/page.json";
import projects from "../../content_ENG/4-projects/page.json";
import teaching from "../../content_ENG/3-teaching/page.json";

export const PAGES: PagesConfig = {
    home: {
        title: "About Me",
        subtitle: "",
        isActive: true,
    },
    blog,
    publications,
    talks,
    projects,
    teaching,
    tags: {
        title: "Tags",
        subtitle: "Explore content by topic.",
        isActive: true,
    },
    cv: {
        title: "Curriculum Vitae",
        subtitle: "Academic and professional history.",
        isActive: true,
    },
};

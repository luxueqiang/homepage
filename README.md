# 🎓 Academic Portfolio Astro

## Edit Your Website

Use the language switcher in the upper-right corner. English content lives in [`content_ENG`](content_ENG/) and Chinese content in [`content_CN`](content_CN/). Both use the same folder structure and can be edited independently. Replace the sample text in the Chinese CV and content entries with your own material. Give both versions of an article the same `slug` so readers can switch languages directly. If a translation is unavailable, the switcher takes readers to the corresponding section.

Open [`content_ENG`](content_ENG/) in the repository root and find the folder for the section you want to edit. Save your changes with **⌘S** and check them in the [local preview](http://127.0.0.1:4321/).

| Website content | File or folder |
| --- | --- |
| **About** Homepage text and sidebar name, affiliation, bio, and photo | [`content_ENG/0-about/About Me.md`](content_ENG/0-about/About%20Me.md) |
| **Publications** | [`content_ENG/1-publications/`](content_ENG/1-publications/) |
| **Talks** | [`content_ENG/2-talks/`](content_ENG/2-talks/) |
| **Teaching** | [`content_ENG/3-teaching/`](content_ENG/3-teaching/) |
| **Projects** | [`content_ENG/4-projects/`](content_ENG/4-projects/) |
| **Blog** | [`content_ENG/5-blog/`](content_ENG/5-blog/) |
| **CV** Page title, experience, education, skills, and body text | [`content_ENG/6-cv/Curriculum Vitae.md`](content_ENG/6-cv/Curriculum%20Vitae.md) |

- **Change the name.** Edit `name` in `About Me.md` to update the sidebar on every page. Set the browser tab title and footer attribution with `title` and `author` in [`site.ts`](src/config/site.ts).
- **Change the profile photo.** Put the image in [`public`](public/) and set `avatar` in `About Me.md` to its filename, such as `"my-photo.jpg"`.
- **Change the homepage or CV heading.** Update `pageTitle` and `pageSubtitle` at the top of the relevant `.md` file. Keep the `---` lines around the front matter and write the page text below the second line.
- **Add a publication, post, or project.** Copy a `.md` file from the relevant folder. Rename the copy, update its `title`, and give it a unique `slug`, such as `flume-notes`. When retitling an existing entry, keep its `slug` to preserve its URL and comments. Edit the section's `page.json` to change the listing title and subtitle. The **Tags** page is generated from each entry's `tags`.
- **Edit navigation or sidebar links.** Use [`navigation.ts`](src/config/navigation.ts) for menu labels and [`social.ts`](src/config/social.ts) for links such as email and GitHub.

To restart the local preview, run `npm run dev -- --base /` from the repository root.

## Publication Citation Counts

The `doi` in each publication's Markdown file is used to look up its Crossref citation count. To display a Google Scholar count alongside it, add the publication's `citation_for_view` ID, last verified `count`, and `checked_on` date under `google_scholar`. Use the same Google Scholar ID for both language versions.

Add `SERPAPI_KEY` in **Settings → Secrets and variables → Actions** in the site repository. The scheduled GitHub Pages build runs weekly and refreshes citation counts using the [SerpApi Google Scholar Author API](https://serpapi.com/google-scholar-author-citation). If the key is missing or a lookup fails, the site displays the last available or manually verified count. For local testing, set the same variable in the terminal that starts Astro. This key is for server-side use only.

## Anonymous Comments

Comments appear at the bottom of the CV and each publication, talk, teaching entry, project, and blog post. English and Chinese versions with the same `slug` share a comment thread. Visitors can leave the nickname blank. The local Waline server stores comments in `.waline/waline.sqlite`, which persists across restarts.

Blog posts use `/posts/<slug>` as the comment path, other content uses `/<collection>/<slug>`, and the CV uses `/cv`.

The local comment server requires Node.js 26. From the project root, run `npm ci --prefix scripts/local-comments` once to install its dependencies. Then run `npm run dev -- --base /` and `npm run comments:dev` in separate terminals and open the [homepage preview](http://127.0.0.1:4321/).

For production, deploy the [Waline comment server](https://waline.js.org/en/guide/deploy/) at a public HTTPS address. Add `PUBLIC_WALINE_SERVER_URL` under **Settings → Secrets and variables → Actions → Variables** so the deployment workflow can pass it to Astro. GitHub Pages hosts the site and Waline stores the comments. Keep the local `.waline` data directory out of Git.

On first launch, the local server initializes its database from the [official Waline SQLite template](https://github.com/walinejs/waline/blob/main/assets/waline.sqlite).

Production comments use Cloudflare Turnstile. Set `PUBLIC_WALINE_TURNSTILE_KEY` in GitHub Actions and `TURNSTILE_KEY` on the Waline Worker to the same public site key. Store `TURNSTILE_SECRET` only in the Worker's Secrets.

## Visitor Map

The map on both homepages shows visitor cities from the last 30 minutes and from historical data. The local preview reads the live service at `http://127.0.0.1:4323/visitors`. The production site falls back to `public/visitor-data.json` when no public service is configured and displays the snapshot timestamp. City center coordinates come from [GeoNames](https://www.geonames.org/export/), and cities without coordinates still appear in the list. The basemap comes from [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/).

1. Enable the Google Analytics Data API in Google Cloud, create a service account for the visitor map, and grant it **Viewer** access to GA4 property `437463510`. [Google setup guide](https://developers.google.com/analytics/devguides/reporting/data/v1/quickstart)
2. Extract [GeoNames cities500](https://download.geonames.org/export/dump/cities500.zip). Run `npm ci --prefix scripts/visitor-map`, then start the service with `GEONAMES_CITIES_FILE=/path/to/cities500.txt GOOGLE_APPLICATION_CREDENTIALS=/path/to/credentials.json npm start --prefix scripts/visitor-map`. Store the credentials outside the repository. The local Astro preview reads `http://127.0.0.1:4323/visitors`. If the property tracks multiple sites, set `GA4_STREAM_ID` to the numeric ID of the existing site's data stream.
3. Set `PUBLIC_GA4_ID=G-NXWEYZXBF3` under **Settings → Secrets and variables → Actions → Variables** to collect visits on the published site. To update the snapshot manually, leave the local service running, run `npm run visitor-map:snapshot`, then commit and push `public/visitor-data.json`. The published map shows when the snapshot was updated. If you deploy the visitor map service over HTTPS, set `PUBLIC_VISITOR_MAP_URL` to its `/visitors` endpoint to use live data. Keep the service account credentials on the server.
4. For automatic daily snapshots, add the full credentials JSON as `GOOGLE_SERVICE_ACCOUNT_JSON` under **Settings → Secrets and variables → Actions → Secrets**. Local credentials are stored in `~/.config/lxq-visitor-map/`. The `ga4-reader.json` service account needs **Viewer** access to the GA4 property. If the GA4 property tracks multiple sites, set `GA4_STREAM_ID` under Variables. The default property ID is `437463510` and can be overridden with `GA4_PROPERTY_ID`.

The **Refresh visitor map snapshot** workflow is scheduled daily at 09:00 Beijing time (01:00 UTC). Each successful refresh commits `public/visitor-data.json` and triggers deployment even if visitor counts are unchanged. The timestamp shows the actual refresh time, which may be later than scheduled. Missing credentials or incomplete reports leave the last valid snapshot and its timestamp intact.

[![Astro](https://img.shields.io/badge/ASTRO-FF5D01?style=for-the-badge&logo=astro&logoColor=white)](https://astro.build/)
[![Tailwind](https://img.shields.io/badge/TAILWIND-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/MIT-44CC11?style=for-the-badge)](https://opensource.org/license/mit)

![Page Screenshot](public/main_page.jpeg)

A fast, minimalist, and highly customizable Astro template designed specifically for researchers, professors, PhD students, and academics. 

Strongly inspired by [Academic Pages](https://github.com/academicpages/academicpages.github.io) and [AstroPaper](https://github.com/satnaing/astro-paper), this template prioritizes content readability, SEO discoverability, and ease of configuration without touching the UI code.

> 🌟 **[View the Live Demo](https://astro-academics-page.vercel.app/)**

## ✨ Features

- **Markdown-Driven Collections:** Easily manage your `Bio`, `Blog`, `Publications`, `Projects`, `Talks`, `CV`, and `Teaching` experience purely through `.md` files, **no programming knowledge required**.
- **Academic Standard Support:** Out-of-the-box $\LaTeX$ rendering support via `remark-math`/`rehype-katex`.
- **Extensive Theming System:** Built-in Light/Dark mode toggle with a highly customizable underlying design system and several preset color palettes.
- **Toggleable Sections:** Don't need a "Talks" or "Teaching" section? Disable them globally with a single boolean flag in your config.
- **Peak Performance:** Built with Astro and Tailwind CSS v4 (via `@tailwindcss/vite`), yielding near-perfect Lighthouse scores and minimal client-side JavaScript.
- **Analytics:** Includes native configuration options for self-hosted Umami analytics (`umami.websiteId`), as well as GA4 support (`ga4Id`).
- **Two-Column Architecture:** Optimized layout with a sticky left profile sidebar and a scrollable main content area.

## 🚀 Getting Started

### 1. Bootstrap the Repository

**Via GitHub CLI (Recommended):**
```bash
gh repo create my-portfolio --template="rubzip/academic-portfolio-astro" --clone
cd my-portfolio
```

**Via Standard Git:**
```bash
git clone https://github.com/rubzip/academic-portfolio-astro.git my-portfolio
cd my-portfolio
```

### 2. Install Dependencies
This project uses Node.js (requires **Node.js >= 22.12.0**).
```bash
npm install
```

### 3. Start Development Server
```bash
npm run dev
```
Your local server will start at `http://localhost:4321`.

## 📂 Architecture & Structure

This project follows a centralized configuration architecture and is driven entirely by Markdown/MDX content.

```text
/
├── public/                 # Static assets (images, favicon, robots.txt)
├── content_CN/             # Chinese content with the same structure as the English content
├── content_ENG/            # English content, grouped by page
│   ├── 0-about/About Me.md
│   ├── 1-publications/
│   ├── 2-talks/
│   ├── 3-teaching/
│   ├── 4-projects/
│   ├── 5-blog/
│   └── 6-cv/Curriculum Vitae.md
├── src/
│   ├── assets/             # Global icons (`icons.ts`)
│   ├── components/         # Reusable Astro UI components (Tailwind classes used for styling)
│   ├── config/             # ⚙️ ALL GLOBAL CONFIGURATION LIVES HERE
│   │   ├── site.ts         # Meta details & Analytics (SITE, THEME_CONFIG, SETTINGS)
│   │   ├── pages.ts        # Loads listing-page settings from content_ENG/*/page.json
│   │   ├── themes.ts       # Color palettes
│   │   ├── navigation.ts   # Navbar links (NAV_LINKS)
│   │   └── social.ts       # Social media links (SOCIALS)
│   ├── layouts/            # Page layout wrappers
│   ├── pages/              # Astro routing
│   ├── styles/             # Global CSS (`global.css` - Theme colors, base styles)
│   ├── types/              # TypeScript interfaces (content, display, config, themes)
│   └── content.config.ts   # Zod schemas for all markdown collections
```

## 📖 Documentation & Setup

For a comprehensive, step-by-step guide on how to configure your site, modify the design, and write new content, please refer to the dedicated setup post included in this template:

**👉 [Setting up Your Academic Portfolio](content_ENG/5-blog/Setting%20up%20Your%20Academic%20Portfolio.md)**


## 📋 Configuration

Site-wide settings are in `src/config`, and individual page settings are in `content_ENG`. Modify these files to personalize your portfolio without touching any UI code:

| File | Purpose |
| :--- | :--- |
| [`content_ENG/`](content_ENG/) | Edit page text and titles. Listing-page settings are in each section's `page.json`. |
| [`themes.ts`](src/config/themes.ts) | Define and manage all color palettes. Use `THEME_CONFIG` in `site.ts` to apply. |
| [`site.ts`](src/config/site.ts) | Manage metadata, analytics keys (Umami/GA4), and critical file paths. |
| [`navigation.ts`](src/config/navigation.ts) | Define the primary navigation bar links. |
| [`social.ts`](src/config/social.ts) | Configure social media links appearing in the footer and header. |


## 🛠️ Build Commands

All standard build commands run through `npm`:

| Command | Action |
| :--- | :--- |
| `npm run dev` | Starts the local development server on `localhost:4321` |
| `npm run build` | Builds your project for production output into `./dist/` |
| `npm run preview` | Previews your production build locally |
| `npm run format` | Runs Prettier on all files to format code |

## 🤝 Contributing & License

Contributions, issues, and feature requests are always welcome! Feel free to check the [issues page](https://github.com/rubzip/academic-portfolio-astro/issues).

This project is licensed under the **MIT License** - see the `LICENSE` file for details.

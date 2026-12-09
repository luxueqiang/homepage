# 🎓 Academic Portfolio Astro

## 修改自己的网站

右上角的 **中文 / English** 切换语言。英文资料在 [`content_ENG`](content_ENG/)，中文资料在 [`content_CN`](content_CN/)。两套栏目结构相同，分别编辑即可。中文简历和多数条目正文带有简短示例，用来替换成你的正式资料。同一篇文章的中英文文件使用相同的 `slug`，可以从文章页直接切换，缺少另一语言版本时会回到对应栏目。

打开根目录的 [`content_ENG`](content_ENG/)，按网页栏目找到对应的文件夹。改完按 **⌘S** 保存，再回到[本地预览](http://127.0.0.1:4321/)查看。

| 网页上看到的内容 | 打开哪个文件 |
| --- | --- |
| **About** 首页正文、左栏姓名、单位、简介和头像 | [`content_ENG/0-about/About Me.md`](content_ENG/0-about/About%20Me.md) |
| **Publications** 论文 | [`content_ENG/1-publications/`](content_ENG/1-publications/) |
| **Talks** 报告 | [`content_ENG/2-talks/`](content_ENG/2-talks/) |
| **Teaching** 教学 | [`content_ENG/3-teaching/`](content_ENG/3-teaching/) |
| **Projects** 项目 | [`content_ENG/4-projects/`](content_ENG/4-projects/) |
| **Blog** 博客 | [`content_ENG/5-blog/`](content_ENG/5-blog/) |
| **CV** 页标题、工作经历、教育经历、技能和简历正文 | [`content_ENG/6-cv/Curriculum Vitae.md`](content_ENG/6-cv/Curriculum%20Vitae.md) |

- **换姓名**：在 `About Me.md` 改 `name`，各页左栏都会更新。浏览器标签的网站名称和页脚署名在 [`site.ts`](src/config/site.ts) 的 `title` 和 `author`。
- **换头像**：把照片放进 [`public`](public/)，再把 `About Me.md` 的 `avatar` 改成照片文件名，例如 `"my-photo.jpg"`。
- **改首页或 CV 标题**：在对应的 `.md` 文件开头改 `pageTitle` 和 `pageSubtitle`。保留开头成对的 `---`。第二个 `---` 下面可以直接写正文。
- **加一篇论文、博客或项目**：复制相应文件夹里的一份 `.md`，把副本的文件名和开头的 `title` 一起改成新标题，并给新文章填一个独立的 `slug`，例如 `flume-notes`。已有文章改标题时保留 `slug`，原链接和评论可继续使用。该栏目列表的标题和副标题在同文件夹的 `page.json`。**Tags** 会从各条目的 `tags` 自动生成。
- **改顶部菜单或左栏图标链接**：菜单名称在 [`navigation.ts`](src/config/navigation.ts)，邮箱、GitHub 等地址在 [`social.ts`](src/config/social.ts)。

重新启动本地预览时，在项目根目录运行 `npm run dev -- --base /`。

## 论文被引次数

论文 Markdown 的 `doi` 用于自动查询 Crossref。要并列显示 Google Scholar 的被引次数，在 `google_scholar` 中填入该论文在 Google Scholar 的 `citation_for_view` ID、最近确认的 `count` 和日期 `checked_on`。中英文论文使用同一个 Google Scholar ID。

正式发布时，在新网站仓库的 **Settings → Secrets and variables → Actions** 添加 `SERPAPI_KEY`。GitHub Pages 工作流每天通过 [SerpApi 的 Google Scholar 论文接口](https://serpapi.com/google-scholar-author-citation) 更新统计并重新发布。未配置密钥或查询暂时失败时，页面显示最近成功读取或手动确认的次数。本地调试也可以从启动 Astro 的终端设置这个环境变量。密钥仅供服务端使用。

## 匿名评论

每个内容详情页（论文、报告、教学、项目、博客）底部，以及 CV 页面底部，都有评论区。同一 `slug` 的中英文版本共享评论。访客只需填写正文，也可以自选昵称。评论数据保存在项目的 `.waline/waline.sqlite`，通常重启服务后仍在。

评论路径：博客为 `/posts/<slug>`，其他内容为 `/<collection>/<slug>`，CV 为 `/cv`。

本地评论服务需要 Node.js 26。第一次在这台电脑上配置时，在项目根目录运行 `npm ci --prefix scripts/local-comments`。之后在两个终端分别运行 `npm run dev -- --base /` 和 `npm run comments:dev`，再打开[首页预览](http://127.0.0.1:4321/)。

正式发布时，用公开的 HTTPS 地址部署 [Waline 评论服务](https://waline.js.org/en/guide/deploy/)，并在仓库 **Settings → Secrets and variables → Actions → Variables** 添加 `PUBLIC_WALINE_SERVER_URL`（部署工作流会自动传给 Astro 构建）。GitHub Pages 继续托管 Astro 页面，Waline 单独保存评论。`.waline` 是本地数据目录，无需提交到 Git。

本地首次启动使用 Waline 官方的[空白 SQLite 数据库模板](https://github.com/walinejs/waline/blob/main/assets/waline.sqlite)。

线上评论使用 Cloudflare Turnstile 验证。GitHub Actions 的 `PUBLIC_WALINE_TURNSTILE_KEY` 和 Waline Worker 的 `TURNSTILE_KEY` 使用同一个公开站点密钥，`TURNSTILE_SECRET` 只保存在 Worker 的 Secrets 中。

## 访客地图

中英文主页的地图显示最近 30 分钟和历史访客城市。本地预览读取本机 `http://127.0.0.1:4323/visitors` 的实时服务；线上没有公开服务时，读取提交在仓库里的快照 `public/visitor-data.json`，并在页面下方显示数据更新时间。城市中心坐标来自 [GeoNames](https://www.geonames.org/export/)，找不到坐标的城市仍会显示在列表里。地图底图来自 [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/)。

1. 在 Google Cloud 启用 Google Analytics Data API，为读取服务创建服务账号，并在 GA4 媒体资源 `437463510` 的访问权限管理中授予它 **Viewer** 权限。[Google 指南](https://developers.google.com/analytics/devguides/reporting/data/v1/quickstart)
2. 解压 [GeoNames cities500](https://download.geonames.org/export/dump/cities500.zip)。运行 `npm ci --prefix scripts/visitor-map`，再运行 `GEONAMES_CITIES_FILE=/路径/cities500.txt GOOGLE_APPLICATION_CREDENTIALS=/路径/服务账号凭据.json npm start --prefix scripts/visitor-map`。凭据保存在项目目录之外。本地 Astro 预览读取 `http://127.0.0.1:4323/visitors`。如媒体资源共用多个站点，设置 `GA4_STREAM_ID` 为旧站数据流的数字 ID。
3. 线上统计与刷新快照：在仓库 **Settings → Secrets and variables → Actions → Variables** 添加 `PUBLIC_GA4_ID=G-NXWEYZXBF3`，否则新站不会记录新访问，快照也不会有新数据。手动刷新快照时保持本地服务运行，执行 `npm run visitor-map:snapshot`，然后提交并推送 `public/visitor-data.json`；线上会显示“快照更新于 …”。如果以后把读取服务部署为 HTTPS，再添加 `PUBLIC_VISITOR_MAP_URL`（服务的 `/visitors` 地址），线上会优先使用实时服务而不是快照。服务账号凭据只放在后台。
4. 每天自动刷新：在仓库 **Settings → Secrets and variables → Actions → Secrets** 添加 `GOOGLE_SERVICE_ACCOUNT_JSON`，值为凭据 JSON 文件的完整内容（不是 Variables）。本机凭据在 `~/.config/lxq-visitor-map/`：`ga4-reader.json` 是服务账号，需要在 GA4 媒体资源的访问权限中授予它 **Viewer** 权限；`ga4-local-oauth.json` 是本机已授权的 OAuth 凭据，可直接使用，但绑定你的 Google 账号。`Refresh visitor map snapshot` 工作流每天 01:23 UTC 运行：生成快照、数据有变化才提交 `public/visitor-data.json`，然后触发部署。媒体资源共用多个站点时，可在 Variables 添加 `GA4_STREAM_ID`；默认属性 ID 为 `437463510`，也可以用 `GA4_PROPERTY_ID` 覆盖。未配置 `GOOGLE_SERVICE_ACCOUNT_JSON` 时该工作流会自动跳过。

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
├── content_CN/             # 中文资料，栏目结构与英文相同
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

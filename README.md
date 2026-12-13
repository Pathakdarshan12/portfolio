# Personal Website

Portfolio and technical blog of Darshan Pathak, built with [Astro](https://astro.build), MDX and Tailwind CSS. Live at <https://pathakdarshan12.github.io/portfolio/>.

## Development

```sh
npm install
npm run dev       # http://localhost:4321/portfolio/
npm run build     # static output in dist/
npm run preview   # serve the built site
```

Pushing to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

## Structure

```
src/
  assets/images/      images used in posts (optimized by astro:assets)
  components/         Header, Footer, BlogCard, Callout, CodeBlock, DarkModeToggle
  content/blog/       blog posts (.mdx)
  content.config.ts   blog collection schema
  layouts/            BaseLayout (SEO/meta), BlogLayout
  pages/              routes: home, about, projects, blog, tags, rss.xml
  styles/global.css   Tailwind + article typography
  utils/              date, reading-time and TOC helpers
public/               files served as-is (favicons)
```

## Writing a post

Create `src/content/blog/<slug>.mdx`:

```mdx
---
title: "Post title"
description: "One-line summary"
pubDate: 2026-01-01
tags: ["data-engineering"]
draft: false
image: "../../assets/images/cover.png"   # optional, used for social previews
---

import { Image } from "astro:assets";
import cover from "../../assets/images/cover.png";

<Image src={cover} alt="..." />
```

The site is served under `/portfolio/`. Build internal links with `import.meta.env.BASE_URL`, not a hard-coded prefix.

# siviez.com

A local travel guide to **Siviez**, a small alpine village at 1730 m in Valais,
Switzerland — the quiet gateway to the **4 Vallées** ski area. The site also
presents **Rosablanche C34**, a ski-in/ski-out apartment for 7.

Live at **[siviez.com](https://siviez.com)** · Part of
[PUPVANH Projects](https://pupvanh.vercel.app).

---

## Tech stack

| Layer        | Choice                                             |
| ------------ | -------------------------------------------------- |
| Framework    | [Astro](https://astro.build/) (static site)        |
| Hosting      | [Vercel](https://vercel.com/) — auto-deploy on push |
| Analytics    | Vercel Web Analytics + custom events               |
| Sitemap      | `@astrojs/sitemap` (auto-generated on build)       |
| Languages    | English (default), Dutch, French — client-side switch |
| Fonts        | Playfair Display · JetBrains Mono · Inter (Google Fonts) |

No database, no CMS, no build step beyond Astro. Content lives directly in the
`.astro` page files.

---

## Project structure

```
siviez.com/
├── public/                     # Static assets, served as-is at the site root
│   ├── favicon.svg
│   ├── robots.txt              # Points crawlers to the sitemap
│   ├── logo/
│   │   └── siviez-bergen.png   # Mountain wordmark used in the nav
│   └── photos/                 # All photography, grouped by theme
│       ├── hero/               # Homepage hero (responsive variants)
│       ├── hike/               # Hiking trails & summer scenery
│       ├── ski/                # Winter & 4 Vallées
│       ├── apartment/          # Rosablanche C34 apartment
│       └── village/            # Siviez village, lakes, nature
│
├── src/
│   ├── components/
│   │   └── SiviezNav.astro     # Shared top navigation (logo + links + language)
│   ├── layouts/
│   │   └── Layout.astro        # HTML shell: <head>, meta, fonts, analytics
│   ├── pages/                  # One file = one route
│   │   ├── index.astro         # Homepage (/) — village overview + 4 sections
│   │   ├── hike.astro          # /hike  — hiking guide
│   │   ├── ski.astro           # /ski   — winter & ski area
│   │   ├── discover/
│   │   │   └── village.astro   # /discover/village — the village guide
│   │   ├── appartement.astro   # /appartement — the apartment (Airbnb), incl. FAQ
│   │   └── 404.astro           # page shown for addresses that don't exist
│   ├── styles/
│   │   └── global.css          # Global styles & CSS variables
│   └── data/
│       └── siviez-places.json  # Local knowledge base (restaurants, lifts, landmarks)
│
├── docs/                       # Texts & SEO document + old update notes — not part of the site
├── astro.config.mjs            # Astro config (site URL, sitemap integration)
├── vercel.json                 # Redirects (www → apex)
├── package.json
└── README.md                   # You are here
```

---

## Photo naming convention

Photos are grouped into `public/photos/<theme>/` and named **descriptively**,
in English, lowercase, hyphen-separated:

```
public/photos/hike/hikers-alpine-valley-cleuson.jpg
public/photos/village/mountain-chapel-siviez.jpg
public/photos/apartment/rosablanche-c34-balcony-view.jpg
```

**Why:** descriptive names are readable for other developers, help SEO
(filenames are a ranking signal), and make Google Image search work. Never use
camera defaults like `IMG_1234.jpg`.

When adding a photo:

1. Drop the file in the matching `public/photos/<theme>/` folder.
2. Give it a descriptive name: `theme-subject-detail.jpg`.
3. Reference it in the page with a full, descriptive `alt` text.

---

## Pages & routes

| Route           | File                     | Purpose                          |
| --------------- | ------------------------ | -------------------------------- |
| `/`             | `pages/index.astro`      | Village overview, 4 entry points |
| `/hike`         | `pages/hike.astro`       | Hiking guide (trails, bisses)    |
| `/ski`          | `pages/ski.astro`        | Winter & 4 Vallées ski area      |
| `/discover/village` | `pages/discover/village.astro` | Village guide          |
| `/appartement`  | `pages/appartement.astro`| Rosablanche C34 apartment + FAQ  |
| (any wrong URL) | `pages/404.astro`        | "Page not found" with links home / apartment |

The **navigation** (incl. the language switch) lives in
`src/components/SiviezNav.astro` and is included on every page.

The **`<head>`** (meta tags, Open Graph, fonts, analytics) lives in
`src/layouts/Layout.astro` and is used by **every** page. A page passes its own
`title`, `description` and `ogImage`; extra head tags for one page go in
`<Fragment slot="head">` (the homepage uses this to preload its hero photo).

**Styling:** the guide pages import `src/styles/global.css`. The apartment page
does not — it has its own styling (own colours, `--sv-…` variables) in its
`<style>` block.

---

## Local content data

`src/data/siviez-places.json` holds the structured local knowledge base for
Siviez — restaurants, the ski school, the lifts from the village, landmarks
(Lac de Cleuson, the Cleuson dam, Chapelle Saint-Barthélémy, the Printse, and
the hiking refuges), and parking. It mixes the owner's first-hand knowledge
with verified public facts, and feeds the Discover / Eat & drink / Practical
pages as they get built.

## Languages

Every page exists in three languages, each with its own address (good for Google):

| Language | Address              |
| -------- | -------------------- |
| English  | `siviez.com/ski`     |
| Dutch    | `siviez.com/nl/ski`  |
| French   | `siviez.com/fr/ski`  |

**Where the texts live:** English is written in the page itself. The Dutch and
French texts are in the `translations` block at the bottom of each page in
`src/pages/` (each text has a key, e.g. `data-i18n="hero.kicker"`). Change a
text there in all three languages.

**How the NL/FR pages are made:** after `astro build`, the script
`scripts/build-languages.mjs` copies each English page to `/nl/...` and `/fr/...`
and fills in the translations. Titles and descriptions for Google (NL/FR) are in
`src/data/page-meta.json`. Every page tells Google about its other versions with
`hreflang` links (in `Layout.astro`), and the sitemap lists all 15 addresses.

**Language buttons:** NL/EN/FR in the nav go to the same page in the other
language. The choice is remembered (`localStorage`, key `siviez-lang`); a first
visitor with a Dutch or French browser is sent to that version automatically.
The shared code is in `SiviezNav.astro`.

**New page?** Add it to `src/data/page-meta.json` and to the `pages` list in
`astro.config.mjs` (for the sitemap).

---

## Local development

Requires [Node.js](https://nodejs.org/) 18 or newer.

```bash
npm install     # install dependencies (first time only)
npm run dev     # start local dev server
```

The site opens at **http://localhost:4321**. Edits reload automatically.

```bash
npm run build   # production build into dist/
npm run preview # preview the production build locally
```

---

## Deployment

Every push to the `main` branch **auto-deploys to Vercel** (~30–60 s).
No manual step. The sitemap and robots.txt are served automatically.

After a build, verify:

- `https://siviez.com/sitemap-index.xml` — the generated sitemap
- `https://siviez.com/robots.txt` — points to the sitemap

---

## Conventions & notes for contributors

- **One route per file** in `src/pages/`. The filename is the URL.
- **Descriptive photo names**, grouped by theme (see above).
- **Every `<img>` needs an `alt`** — describe what's in the photo.
- **Don't reuse a photo across pages** where it changes meaning; each photo
  should suit its context.
- **Analytics events** use `data-track="event_name"` attributes; a small script
  per page forwards clicks to Vercel Analytics.
- **CSS variables** (colours, fonts) are defined in `global.css` (guide pages)
  and in `appartement.astro` (apartment page).

---

© 2026 · Hosted by Luc · Built by Pepijn Vanhauwere · Part of PUPVANH Projects

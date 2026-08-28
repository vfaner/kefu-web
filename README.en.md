# Intelligent Customer Service · Official Website

> A pure static single-page website for the
> [Intelligent Customer Service](https://github.com/vfaner/intelligent-customer-service) project.
> Zero framework, zero build step, zero dependencies —
> one HTML file, fully functional. SEO-friendly, bilingual (EN/ZH),
> deploys automatically via GitHub Actions.

[![GitHub](https://img.shields.io/badge/GitHub-vfaner%2Fkefu--web-blue?logo=github)](https://github.com/vfaner/kefu-web)
[![Gitee](https://img.shields.io/badge/Gitee-super__rgh%2Fkefu--web-c71d23?logo=gitee)](https://gitee.com/super_rgh/kefu-web)
[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

[中文版本 (Chinese)](README.md)

## 👀 Preview

<picture>
  <source srcset="assets/kefu_shot.webp" type="image/webp" />
  <img src="assets/kefu_shot.png" alt="Website preview" />
</picture>

**Live demo:**

- 🌐 GitHub Pages: <https://vfaner.github.io/kefu-web>
- 🇨🇳 China mirror: <https://kefu.qqmu.com>

## ✨ What is this?

This is a **product landing page** template built to showcase and promote
the open-source Intelligent Customer Service system. Use it as:

- 🏢 **Open-source project website** — showcase features, screenshots, deployment docs
- 📦 **SaaS / product landing page** — marketing front page for tools and software
- 🚀 **Quick-launch promo page** — no backend, no database, drop it on any static host
- 🎨 **Static site template** — swap the copy, screenshots, and colors for a totally new site

## 🛠 Architecture

```
┌──────────────────────────────────────────────────┐
│                   Browser rendering              │
│  ┌──────────┐  ┌────────────┐  ┌──────────────┐ │
│  │ index.html│  │ style.css  │  │   main.js    │ │
│  │ semantic │  │ CSS vars   │  │  vanilla JS  │ │
│  │ single-pg│  │ dark mode  │  │  zero deps   │ │
│  └──────────┘  │ responsive │  │  animation   │ │
│                └────────────┘  └──────────────┘ │
│  ┌───────────────────────────────────────────┐  │
│  │               i18n.js                     │  │
│  │  EN/ZH bilingual · auto-detect timezone   │  │
│  └───────────────────────────────────────────┘  │
└──────────────────────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────┐
│  Deployment: any static host                     │
│  GitHub Pages / BT-Panel / Nginx / Vercel / etc. │
└──────────────────────────────────────────────────┘
```

**Tech stack at a glance:**

| Layer | Choice | Why |
|---|---|---|
| **HTML** | Semantic tags | `<header>` / `<main>` / `<section>` / `<footer>` = better SEO |
| **CSS** | Hand-written, CSS variables | Dark mode, responsive, glassmorphism — no Tailwind / Sass |
| **JS** | Vanilla JS | No jQuery, no framework, no bundler — drop-in and it works |
| **i18n** | 220+ entry dictionary | Auto-detect language by timezone, persists in localStorage |
| **Images** | WebP + PNG fallback | `<picture>` tag for graceful degradation, 73% smaller with WebP |
| **Build** | Zero build | No npm / webpack / vite — edit and refresh |
| **Deploy** | GitHub Actions | Push to `main`, site updates in 1-2 minutes |
| **SEO** | Structured data + Baidu push | SoftwareApplication / FAQPage JSON-LD |

## 🎯 Page Sections

Single-page layout with 9 sections, smooth-scroll anchor navigation:

| Section | Anchor | Content |
|---|---|---|
| Nav bar | — | Logo, menu (7 items), language toggle, theme toggle, GitHub, CTA |
| Hero | `#top` | Headline + subhead + stats bar + dual screenshot (admin + floating widget) |
| Features | `#features` | 9 feature cards in a 3-column grid |
| Preview | `#preview` | 8 admin screenshot tabs with side-by-side layout |
| Get Started | `#start` | 3-step guide + embed code + system requirements table |
| Deployment | `#deploy` | Docker / systemd approaches + pitfalls + Nginx config |
| FAQ | `#faq` | 8 collapsible Q&A entries |
| Donate modal | — | Popup with WeChat / Alipay / QQ payment options |
| CTA | — | Call-to-action + download button |
| Footer | — | 4-column link grid + copyright |

## 🚀 Quick start

### Local preview

```bash
# either one works
python3 -m http.server 5173
npx serve -l 5173
```

Then open http://localhost:5173

> You can also just double-click `index.html`, but the clipboard API won't work
> under `file://` (it falls back to `execCommand`). Use http for best results.

### Deploy to GitHub Pages

1. Push the code to a GitHub repo
2. Go to **Settings → Pages → Source** and select **GitHub Actions**
3. Every push to `main` triggers a deploy, live in ~1-2 minutes

### Deploy to Gitee Pages (China mirror)

Mirror repository: <https://gitee.com/super_rgh/kefu-web>

1. Go to the Gitee repo → Services → **Gitee Pages**
2. Choose branch `main`, leave the directory blank (root)
3. Click "Start", wait about a minute for the page to go live
4. You can also bind a custom domain for faster domestic access

> Free Gitee Pages requires a manual "Update" click after each code push.
> For auto-deploys, set up a Gitee Go pipeline.

### Deploy on your own server (BT-Panel / Nginx)

Just upload all files to the website root directory — no runtime needed.
Works great with BT-Panel's **Git auto-deploy** plugin for push-to-update.

## 📁 Project structure

```
.
├── index.html              Single page — all content lives here
├── css/
│   └── style.css           All styles (dark mode, responsive, animations)
├── js/
│   ├── main.js             Interactions (theme / tabs / copy / modal / animations)
│   └── i18n.js             Bilingual dictionary + switch logic
├── assets/                 Images (PNG + WebP dual format)
├── robots.txt              SEO crawler rules
├── sitemap.xml             Sitemap
├── .nojekyll               Skip Jekyll processing on GitHub Pages (empty file)
├── .gitignore              Ignore patterns
├── .github/workflows/
│   └── deploy.yml          GitHub Actions auto-deploy
├── README.md               Chinese documentation
└── README.en.md            English documentation (this file)
```

## 🎨 Customization guide

### Change copy

Open `index.html` and find the section you want to edit — all Chinese copy lives in the markup.
To add or update English translations, edit the `en` dictionary in `js/i18n.js`.

### Change theme colors

Edit the CSS variables at the top of `css/style.css`:

```css
:root {
  --brand: #4f46e5;    /* Primary (indigo) */
  --accent: #ec4899;   /* Accent (pink) */
  --accent-warm: #f59e0b;  /* Warm (amber) */
}
```

### Common edit locations

| Change | Where to look |
|---|---|
| Nav menu | `<header class="nav">` |
| Hero headline / copy | `<section class="hero">` |
| Stats numbers | `data-to` attribute inside `.stats` |
| Feature cards (9 total) | `<section id="features">` |
| Preview screenshots (8 tabs) | `<section id="preview">`, match `data-p` with panel `id` |
| Commands / get-started | `<section id="start">` / `<section id="deploy">` |
| FAQ entries | `<section id="faq">` |
| Payment QR codes | `assets/wechat.png` / `alipay.png` / `qq.png` |

Want scroll-in animation on new elements? Just add `class="reveal"`.

### Replace screenshots and regenerate WebP

```bash
# macOS: brew install webp
for f in assets/*.png; do cwebp -q 82 "$f" -o "${f%.png}.webp"; done
```

### Add a new language

Edit `js/i18n.js`, add a new language object to `DICT` (e.g. `ja`),
then wire up the toggle button to cycle through the new option.

## ♿ Accessibility & compatibility

- ✅ Semantic HTML structure
- ✅ Keyboard navigation (Tab / Enter / ESC)
- ✅ Dark mode — follows system, toggleable manually
- ✅ Respects `prefers-reduced-motion`
- ✅ Responsive — 1024px (tablet) / 768px (mobile) breakpoints
- ✅ Lazy-loaded images + WebP optimization
- ✅ Works on all modern browsers (Chrome / Edge / Safari / Firefox, last 2 years)

## 📈 SEO features

Built-in:

- Full `<title>` / `description>` / `keywords>`
- Open Graph + Twitter Card social meta
- `robots.txt` + `sitemap.xml`
- **SoftwareApplication** structured data (rich results)
- **FAQPage** structured data (FAQ rich results)
- Baidu auto-push script (faster indexing in China)
- Semantic tags + proper heading hierarchy

After deploying, submit your sitemap to
[Baidu Ziyuan](https://ziyuan.baidu.com) and
[Google Search Console](https://search.google.com/search-console).

## 📄 License

MIT — free to modify and use commercially. Just keep the copyright notice.

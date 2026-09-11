# Intelligent Customer Service · Official Website

> A pure static **multi-page** website for the
> [Intelligent Customer Service](https://github.com/vfaner/intelligent-customer-service) project.
> Zero framework, zero build step, zero dependencies —
> plain HTML/CSS/JS. SEO-friendly, bilingual (EN/ZH),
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
│  index/features/preview/quickstart/deploy/        │
│  faq/donate.html · style.css (CSS variables)     │
│  main.js (vanilla, activates per element)        │
│  i18n.js (EN/ZH, per-page title/meta via         │
│           body[data-page])                       │
│  sponsors.js / friends.js (static data)          │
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
| **i18n** | 500+ entry dictionary | Auto-detect language by timezone, persists in localStorage |
| **Data** | Static JS files | Sponsor list / friend links live in `js/*.js`, loaded via plain `<script>` (works on `file://`) |
| **Images** | WebP + PNG fallback | `<picture>` tag for graceful degradation |
| **Build** | Zero build | No npm / webpack / vite — edit and refresh |
| **Deploy** | GitHub Actions | Push to `main`, site updates in 1-2 minutes |
| **SEO** | Per-page meta + JSON-LD + Baidu push | BreadcrumbList on every subpage, SoftwareApplication and FAQPage |

## 🗂 Pages

Every menu item is a separate HTML page — richer content, better search indexing.
**All links stay relative**, so the same build serves both the custom domain
(kefu.qqmu.com) and the GitHub Pages subpath (/kefu-web/).

| Page | File | Content |
|---|---|---|
| Home | `index.html` | Hero, stats, featured cards, preview teaser, 3-step teaser, friend links, CTA |
| Features | `features.html` | 13 feature cards, 15 provider table, 3 vector DBs, one-click rebuild, Chinese-aware chunking, answer strategy |
| Screenshots | `preview.html` | 11 tabs of admin / widget screenshots |
| Quick start | `quickstart.html` | 3 steps, embed snippet, requirements, run.py CLI flags |
| Deployment | `deploy.html` | Docker Compose / systemd, pitfalls, Nginx SSE config, security checklist |
| FAQ | `faq.html` | 17 collapsible Q&A entries (FAQPage JSON-LD) |
| Donate | `donate.html` | WeChat / Alipay / QQ QR codes, sponsor list, registration, other ways to support |
| Admin | `admin/index.html` | Sponsor + friend-link editors (`noindex`, not in sitemap) |

Old single-page anchors still work: `index.html#features`, `#preview`, `#start`,
`#deploy`, `#faq`, `#donate` redirect to the matching subpage (HASH_REDIRECTS in `js/main.js`).

## 🚀 Quick start

### Local preview

```bash
# either one works
python3 -m http.server 5173
npx serve -l 5173
```

Then open http://localhost:5173

> You can also just double-click the HTML files, but the clipboard API won't work
> under `file://` (it falls back to `execCommand`). Use http for best results.
> The admin page (`admin/index.html`) reads data via plain `<script>` tags,
> so it works fine when opened directly from `file://` too.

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
├── index.html              Home
├── features.html           Features
├── preview.html            Screenshots (11 tabs)
├── quickstart.html         Quick start
├── deploy.html             Deployment
├── faq.html                FAQ
├── donate.html             Donate
├── css/
│   └── style.css           All styles (dark mode, responsive, animations)
├── js/
│   ├── main.js             Interactions (theme / tabs / copy / sponsor & friend rendering / hash redirects)
│   ├── i18n.js             Bilingual dictionary + switch logic
│   ├── sponsors.js         Sponsor list data (generated by admin)
│   └── friends.js          Friend-link data (generated by admin)
├── admin/
│   ├── index.html          Sponsor / friend-link editor (noindex)
│   └── nginx-auth.example.conf  Nginx auth_basic example
├── assets/                 Images (PNG + WebP dual format)
│   └── friends/            Local friend-link icons
├── robots.txt              SEO crawler rules (Disallow /admin/)
├── sitemap.xml             Sitemap (relative URLs)
├── check.sh                Pre-release checks (19 items)
└── README*.md              Documentation
```

## 🧑‍💼 Maintaining sponsors and friend links

A static site has no database. The admin supports three workflows — **option 1 is
recommended for day-to-day edits**:

### Option 1: Save to this site (one click, live immediately)

On `https://kefu.qqmu.com/admin/`, edit the table and click
**"💾 Save to site"**. The browser POSTs the generated content to `save.php` in
the same folder, which **overwrites `js/sponsors.js` / `js/friends.js` on the
server atomically — refresh and it's live**. No token, no download, no git pull.

One-time setup (full details in `admin/nginx-auth.example.conf`):

1. BT-Panel: Site → Settings → **PHP version**, pick 7.4/8.x (not "static only");
2. Inside the `location ^~ /admin/` block, nest a fastcgi location for
   `save.php` and pass `fastcgi_param REMOTE_USER $remote_user;`
   (the example file has the whole snippet ready to paste);
3. Make `js/` writable by the PHP user: `chown -R www:www js` (a root `git pull`
   resets ownership, re-run it afterwards);
4. Each save keeps one `js/xxx.js.bak` backup; Nginx is configured to deny `.bak` downloads.

> Option 1 only changes the server, not the GitHub repo. Click "☁️ Save to
> GitHub" afterwards to sync the same content back, otherwise a later server
> `git pull` could revert it.

### Option 2: Save to GitHub (local edits / repo sync)

The admin calls the **GitHub Contents API** straight from your browser and commits
the data files back to the repo:

1. First time only: follow the collapsed instructions in the "☁️ Save to GitHub"
   card to create a **fine-grained PAT** (single repo `kefu-web`, Contents
   read/write), paste it and save. The token lives only in this browser's
   localStorage (origin-scoped), never in the repo or on the site server.
2. Click "☁️ Save to GitHub"; the file is committed and Actions redeploys Pages (~1 minute).
3. If kefu.qqmu.com deploys from git, use the BT-Panel Git webhook or a cron pull:

   ```cron
   */3 * * * * /usr/bin/git -C /www/wwwroot/kefu pull -q origin main
   ```

On a shared computer click "Clear" when done; if the token leaks, revoke it on GitHub.

### Option 3: Download/copy and replace manually (offline fallback)

1. Open `admin/index.html` (double-click via file:// works too).
2. Edit the tables; the full `js/sponsors.js` / `js/friends.js` content is generated live.
3. Download (or copy), replace the file in the project, deploy.

Admin protection by deployment shape:

| Layer | Effect | Boundary |
|---|---|---|
| Nginx `auth_basic` (own server) | 401 at the request layer; `save.php` additionally requires `REMOTE_USER` | Self-hosted (kefu.qqmu.com) only; GitHub Pages can't do it |
| `save.php` server-side checks | Filename whitelist (only the two js files), `X-ICS-Admin` custom header (CSRF), same-origin, structural validation, unmasked-email rejection, atomic replace + `.bak` | Needs PHP enabled with the nested location |
| `rm -rf admin` before Pages upload (`deploy.yml`) | `vfaner.github.io/kefu-web/admin/` physically 404s, `save.php` included | Source stays visible in the public repo (it holds no secrets) |
| In-page domain lock (only kefu.qqmu.com / localhost / file:// allowed) | Other domains/IPs/mirrors get a 404 card and the scripts don't initialize | Client-side only — curl/JS-off can bypass it; it merely hides the entry |

> Deploy kefu.qqmu.com from the full repo (git pull / rsync), not from the
> GitHub Pages artifact, which omits `admin/`.
> `save.php` contains no password and no token — it can't read the htpasswd
> file; the real gate is Nginx basic auth. Never commit actual secrets
> (e.g. full email addresses) into the data files or the repo.

Security details: emails are auto-masked on blur (`z***@qq.com`) and `check.sh`
rejects unmasked ones (the data files are publicly downloadable); links are
restricted to http(s) (`javascript:` URLs never render); sponsor links carry
`rel="sponsored nofollow noopener"`; the friends section stays hidden when there
are no visible records; broken friend icons fall back to an initial-letter tile.
The admin page is `noindex` and excluded from the sitemap.

## 🧪 Pre-release checks

```bash
./check.sh
```

19 checks: pages present, nav/footer identical across pages, active link points
to itself, all relative resources exist, zero external resource requests,
unique title/description/canonical, JS syntax, JSON-LD validity, exactly one h1
per page, crumb text matches BreadcrumbList, tab/panel correspondence,
masked sponsor emails, executable data files, sitemap/robots coverage,
noindex admin, and zh/en i18n key parity.

## 🎨 Customization guide

### Change copy

Chinese is the default copy in each HTML file; edit it directly in the relevant page.
English translations live in the `en` dictionary in `js/i18n.js`, keyed by the
`data-i18n` attributes. Per-page title/description/keywords use a per-page
namespace (`meta.title.features` etc., falling back to `meta.title`),
selected via `<body data-page="...">`.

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
| Nav / footer | Top/bottom of every HTML file (must stay identical — check.sh compares hashes) |
| Hero / stats | `index.html` (`data-to` drives the count-up) |
| Feature cards (13) | `features.html` |
| Screenshots (11 tabs) | `preview.html`, match `data-p` with panel `id` |
| Steps / deploy commands | `quickstart.html` / `deploy.html` |
| FAQ entries | `faq.html` (update the FAQPage JSON-LD block too) |
| Payment QR codes | `donate.html`, images in `assets/wechat|alipay|qq.png/.webp` |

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

- Per-page `<title>` / `description>` / `keywords>` / relative canonical / OG tags
- Open Graph + Twitter Card social meta
- `robots.txt` + `sitemap.xml`
- **SoftwareApplication** structured data on the home page
- **BreadcrumbList** structured data on every subpage
- **FAQPage** structured data on the FAQ page
- Baidu auto-push script (now in main.js, fires from every page)
- Old single-page anchors redirect to the new subpages, so existing links keep working
- Semantic tags + exactly one h1 per page

After deploying, submit your sitemap to
[Baidu Ziyuan](https://ziyuan.baidu.com) and
[Google Search Console](https://search.google.com/search-console).

## 📄 License

MIT — free to modify and use commercially. Just keep the copyright notice.

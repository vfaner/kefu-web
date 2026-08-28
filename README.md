# 智能客服系统 · 官方网站

> 为 [智能客服系统](https://github.com/vfaner/intelligent-customer-service) 打造的纯静态单页官网。
> 零框架、零构建、零依赖，一个 HTML 文件跑完整站。
> SEO 友好，支持中英双语，GitHub Actions 推送即部署。

[![GitHub](https://img.shields.io/badge/GitHub-vfaner%2Fkefu--web-blue?logo=github)](https://github.com/vfaner/kefu-web)
[![Gitee](https://img.shields.io/badge/Gitee-super__rgh%2Fkefu--web-c71d23?logo=gitee)](https://gitee.com/super_rgh/kefu-web)
[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## 👀 效果预览

<picture>
  <source srcset="assets/kefu_shot.webp" type="image/webp" />
  <img src="assets/kefu_shot.png" alt="官网效果预览" />
</picture>

**在线体验：**

- 🌐 GitHub Pages：<https://vfaner.github.io/kefu-web>
- 🇨🇳 国内镜像：<https://kefu.qqmu.com>

## ✨ 项目定位

这是一个**产品官网 Landing Page**，用来展示和推广开源智能客服系统。
适合作为：

- 🏢 **开源项目官网** — 介绍产品功能、截图、部署文档
- 📦 **软件产品落地页** — SaaS / 工具类产品的营销首页
- 🚀 **快速上线的宣传页** — 无需后端、无需数据库，扔到任何静态服务器就能跑
- 🎨 **纯静态官网模板** — 换文案、换截图、换配色就是一个新站

## 🛠 技术架构

```
┌──────────────────────────────────────────────────┐
│                    浏览器渲染                      │
│  ┌──────────┐  ┌────────────┐  ┌──────────────┐ │
│  │ index.html│  │ style.css  │  │   main.js    │ │
│  │  语义化    │  │  CSS 变量  │  │  原生 JS     │ │
│  │  单页结构  │  │  深浅模式  │  │  零依赖      │ │
│  └──────────┘  │  响应式    │  │  动画/交互   │ │
│                └────────────┘  └──────────────┘ │
│  ┌───────────────────────────────────────────┐  │
│  │              i18n.js                       │  │
│  │  中英双语 · 时区自动检测 · 本地化持久化    │  │
│  └───────────────────────────────────────────┘  │
└──────────────────────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────┐
│  部署层：任意静态托管                             │
│  GitHub Pages / 宝塔 / Nginx / Vercel / Netlify  │
└──────────────────────────────────────────────────┘
```

**核心特点：**

| 维度 | 选型 | 说明 |
|---|---|---|
| **HTML** | 原生语义化标签 | `<header>` / `<main>` / `<section>` / `<footer>`，利于 SEO |
| **CSS** | 纯手写 + CSS 变量 | 深色模式、响应式、玻璃拟态，无 Tailwind / Sass |
| **JS** | 原生 Vanilla JS | 无 jQuery / 无框架 / 无打包，直接引用 |
| **i18n** | 220+ 词条词典 | 时区自动判定中英文，localStorage 记忆选择 |
| **图片** | WebP + PNG 双格式 | `<picture>` 标签优雅降级，体积减少 73% |
| **构建** | 零构建 | 没有 npm / webpack / vite，改完直接刷新 |
| **部署** | GitHub Actions | push 到 main 自动发布，也可放任意静态服务器 |
| **SEO** | 结构化数据 + 百度推送 | SoftwareApplication / FAQPage JSON-LD |

## 🎯 页面模块

单页结构，共 9 个区块，`#锚点` 平滑滚动跳转：

| 区块 | id | 内容 |
|---|---|---|
| 导航栏 | — | Logo、菜单（7项）、语言切换、主题切换、GitHub、下载按钮 |
| Hero 首屏 | `#top` | 主标题 + 副标题 + 数据条 + 双截图叠放（后台 + 浮动客服窗） |
| 产品介绍 | `#features` | 9 张功能卡片，横向 3 列 |
| 效果预览 | `#preview` | 8 个 Tab 切换后台截图，左右布局（文字 + 大图） |
| 快速开始 | `#start` | 3 步上手 + 嵌入代码 + 环境要求表格 |
| 部署文档 | `#deploy` | Docker / systemd 两套方案 + 避坑指南 + Nginx 配置 |
| 常见问题 | `#faq` | 8 条可折叠问答 |
| 捐赠弹窗 | — | 点击导航栏「捐赠」弹出，微信 / 支付宝 / QQ 切换 |
| CTA | — | 行动召唤 + 下载按钮 |
| 页脚 | — | 4 列链接 + 版权信息 |

## 🚀 快速开始

### 本地预览

```bash
# 任选一种
python3 -m http.server 5173
npx serve -l 5173
```

然后打开 http://localhost:5173

> 直接双击 `index.html` 也能看，但 `file://` 协议下剪贴板 API 不可用
> （代码块复制会退回到 `execCommand` 兼容路径），建议用 http。

### 部署到 GitHub Pages

1. 推送代码到 GitHub 仓库
2. 仓库 **Settings → Pages → Source** 选 **GitHub Actions**
3. 推送 `main` 分支自动部署，1-2 分钟生效

### 部署到 Gitee Pages（国内镜像）

仓库已同步到 Gitee：<https://gitee.com/super_rgh/kefu-web>

1. 进入 Gitee 仓库 → 服务 → **Gitee Pages**
2. 部署分支选 `main`，部署目录留空（根目录）
3. 点击「启动」，等 1 分钟左右生成访问地址
4. 也可以绑定自己的域名，国内访问速度更快

> 每次代码更新后，Gitee Pages 需要手动点「更新」（免费版不支持自动部署），
> 或者配置 Gitee Go 流水线实现自动更新。

### 部署到宝塔 / 自己的服务器

直接把所有文件上传到网站根目录即可，不需要任何运行环境。
推荐配合宝塔的 **Git 自动部署** 插件，实现 push 即更新。

## 📁 目录结构

```
.
├── index.html              单页（所有内容都在这里）
├── css/
│   └── style.css           全部样式（深色模式、响应式、动画）
├── js/
│   ├── main.js             交互（主题/Tab/复制/动画/捐赠弹窗）
│   └── i18n.js             中英双语词典 + 切换逻辑
├── assets/                 图片资源（PNG + WebP 双格式）
├── robots.txt              SEO 爬虫规则
├── sitemap.xml             站点地图
├── .nojekyll               GitHub Pages 跳过 Jekyll（空文件）
├── .gitignore              忽略规则
├── .github/workflows/
│   └── deploy.yml          GitHub Actions 自动部署
└── README.md               ← 你正在看的
```

## 🎨 自定义指南

### 改文案

直接打开 `index.html` 找对应区块改就行，中文内容都写在标签里。
如果要加/改英文翻译，编辑 `js/i18n.js` 里的 `en` 字典。

### 改主题色

在 `css/style.css` 顶部修改变量：

```css
:root {
  --brand: #4f46e5;    /* 主色（紫） */
  --accent: #ec4899;   /* 强调色（粉） */
  --accent-warm: #f59e0b;  /* 暖色（金）*/
}
```

### 改功能卡片 / 截图 / FAQ

| 想改什么 | 位置 |
|---|---|
| 导航菜单 | `<header class="nav">` |
| Hero 标题 / 副文案 | `<section class="hero">` |
| 数据条数字 | `.stats` 里的 `data-to` 属性 |
| 功能卡片（9个） | `<section id="features">` |
| 预览截图（8个Tab） | `<section id="preview">`，`data-p` 与 `id` 对应 |
| 快速开始 / 部署命令 | `<section id="start">` / `<section id="deploy">` |
| 常见问题 | `<section id="faq">` |
| 赞赏码图片 | `assets/wechat.png` / `alipay.png` / `qq.png` |

新增元素想要滚动进入动画，加 `class="reveal"` 即可。

### 替换截图并生成 WebP

```bash
# macOS 先装：brew install webp
for f in assets/*.png; do cwebp -q 82 "$f" -o "${f%.png}.webp"; done
```

### 加新语言

编辑 `js/i18n.js`，在 `DICT` 里加一个语言对象（比如 `ja`），
然后在切换按钮逻辑里加上对应选项即可。

## ♿ 可访问性 & 兼容性

- ✅ 语义化 HTML 结构
- ✅ 支持键盘导航（Tab / Enter / ESC）
- ✅ 深色模式自动跟随系统，可手动切换
- ✅ 尊重 `prefers-reduced-motion`（减弱动效用户不播放动画）
- ✅ 响应式：1024px（平板）/ 768px（手机）两个断点
- ✅ 图片懒加载 + WebP 优化
- ✅ 现代浏览器全覆盖（Chrome / Edge / Safari / Firefox 近两年版本）

## 📈 SEO 配置

已内置：

- 完整的 `<title>` / `description` / `keywords`
- Open Graph + Twitter Card 社交分享卡片
- `robots.txt` + `sitemap.xml`
- **SoftwareApplication** 结构化数据（软件富摘要）
- **FAQPage** 结构化数据（问答富摘要）
- 百度自动推送脚本（加快收录）
- 语义化标签 + 规范的标题层级

部署上线后建议去**百度搜索资源平台**和**Google Search Console**提交 sitemap。

## 📄 License

MIT，可自由修改、商用，保留版权声明即可。

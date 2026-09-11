# 智能客服系统 · 官方网站

> 为 [智能客服系统](https://github.com/vfaner/intelligent-customer-service) 打造的纯静态多页官网。
> 零框架、零构建、零依赖，原生 HTML/CSS/JS。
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

这是一个**产品官网**，用来展示和推广开源智能客服系统。
适合作为：

- 🏢 **开源项目官网** — 介绍产品功能、截图、部署文档
- 📦 **软件产品站** — SaaS / 工具类产品的营销站
- 🚀 **快速上线的宣传站** — 无需后端、无需数据库，扔到任何静态服务器就能跑
- 🎨 **纯静态官网模板** — 换文案、换截图、换配色就是一个新站

## 🗂 页面结构（多页站）

官网不再是单页，每个菜单对应一个独立 HTML —— 内容更丰富，也更利于搜索引擎收录。
**全站链接保持相对路径**，同一份代码同时服务于独立域名（kefu.qqmu.com）与
GitHub Pages 子路径（/kefu-web/）。

| 页面 | 文件 | 内容 |
|---|---|---|
| 首页 | `index.html` | Hero、数据条、精选功能卡、预览精选、三步上手、友情链接、CTA |
| 产品介绍 | `features.html` | 13 张功能卡、15 家模型厂商表、3 种向量库、重建向量库、中文切分、回答策略 |
| 效果预览 | `preview.html` | 11 个 Tab 切换后台/组件截图 |
| 快速开始 | `quickstart.html` | 三步上手、嵌入代码、环境要求、run.py 命令行参数 |
| 部署文档 | `deploy.html` | Docker Compose / systemd 两套方案、避坑、Nginx SSE 配置、安全清单 |
| 常见问题 | `faq.html` | 17 条可折叠问答（FAQPage 结构化数据） |
| 捐赠 | `donate.html` | 微信/支付宝/QQ 收款码、赞助名单、登记方式、其他支持方式 |
| 后台 | `admin/index.html` | 赞助名单 + 友情链接管理（`noindex`，不进 sitemap） |

旧的单页锚点链接仍可访问：`index.html#features`、`#preview`、`#start`、`#deploy`、
`#faq`、`#donate` 会自动跳转到对应子页面（见 `js/main.js` 的 HASH_REDIRECTS）。

## 🛠 技术架构

```
┌──────────────────────────────────────────────────┐
│                    浏览器渲染                      │
│  index/features/preview/quickstart/deploy/        │
│  faq/donate.html  ·  css/style.css（CSS 变量）    │
│  js/main.js（原生 JS，按元素存在与否分页生效）     │
│  js/i18n.js（中英 500+ 词条，body[data-page]      │
│              按页切换 title/description/keywords）│
│  js/sponsors.js · js/friends.js（纯静态数据）     │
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
| **HTML** | 原生语义化标签 | 每页恰好一个 h1，面包屑 + JSON-LD，利于 SEO |
| **CSS** | 纯手写 + CSS 变量 | 深色模式、响应式，无 Tailwind / Sass |
| **JS** | 原生 Vanilla JS | 无 jQuery / 无框架 / 无打包，直接引用 |
| **i18n** | 500+ 词条词典 | 时区自动判定中英文，localStorage 记忆选择 |
| **数据** | 静态 JS 文件 | 赞助名单/友链存于 `js/*.js`，普通 `<script>` 加载，`file://` 也能用 |
| **图片** | WebP + PNG 双格式 | `<picture>` 标签优雅降级 |
| **构建** | 零构建 | 没有 npm / webpack / vite，改完直接刷新 |
| **部署** | GitHub Actions | push 到 main 自动发布，也可放任意静态服务器 |
| **SEO** | 结构化数据 + 百度推送 | 每页独立 meta/OG/canonical + BreadcrumbList，FAQPage，全站自动推送 |

## 🚀 快速开始

### 本地预览

```bash
# 任选一种
python3 -m http.server 5173
npx serve -l 5173
```

然后打开 http://localhost:5173

> 直接双击 HTML 也能看，`file://` 协议下剪贴板 API 不可用
> （代码块复制会退回到 `execCommand` 兼容路径），建议用 http。
> 后台页 `admin/index.html` 特意用普通 `<script>` 读数据，双击打开也能正常用。

### 部署到 GitHub Pages

1. 推送代码到 GitHub 仓库
2. 仓库 **Settings → Pages → Source** 选 **GitHub Actions**
3. 推送 `main` 分支自动部署，1-2 分钟生效

### 部署到宝塔 / 自己的服务器

直接把所有文件上传到网站根目录即可，不需要任何运行环境。
推荐配合宝塔的 **Git 自动部署** 插件，实现 push 即更新。

## 📁 目录结构

```
.
├── index.html              首页
├── features.html           产品介绍
├── preview.html            效果预览（11 个截图 Tab）
├── quickstart.html         快速开始
├── deploy.html             部署文档
├── faq.html                常见问题
├── donate.html             捐赠页
├── css/
│   └── style.css           全部样式（深色模式、响应式、动画）
├── js/
│   ├── main.js             交互（主题/Tab/复制/动画/赞助与友链渲染/锚点跳转）
│   ├── i18n.js             中英双语词典 + 切换逻辑
│   ├── sponsors.js         赞助名单数据（由后台生成）
│   └── friends.js          友情链接数据（由后台生成）
├── admin/
│   ├── index.html          赞助/友链管理后台（noindex）
│   └── nginx-auth.example.conf  Nginx auth_basic 配置示例
├── assets/                 图片资源（PNG + WebP 双格式）
│   └── friends/            友链本地图标目录
├── robots.txt              SEO 爬虫规则（Disallow /admin/）
├── sitemap.xml             站点地图（相对地址）
├── check.sh                发布前自检脚本（19 项）
└── README.md               ← 你正在看的
```

## 🧑‍💼 赞助名单 / 友情链接维护

纯静态站没有数据库。后台支持三种维护方式，**日常首选方式一**：

### 方式一：保存到本站（推荐，点一下立即生效）

在 `https://kefu.qqmu.com/admin/` 表格里增删改，点 **「💾 保存到本站」**，
浏览器把生成内容 POST 给同目录的 `save.php`，**直接覆盖服务器上的
`js/sponsors.js` / `js/friends.js`，刷新即生效** —— 无令牌、无下载、无 git pull。

一次性准备（详见 `admin/nginx-auth.example.conf`）：

1. 宝塔：网站 → 设置 → **PHP版本** 选 7.4/8.x 任一（不要选纯静态）；
2. 在站点配置的 `location ^~ /admin/` 里嵌套 `save.php` 的 fastcgi 配置，
   并传 `fastcgi_param REMOTE_USER $remote_user`（示例文件里有整段可抄）；
3. 给 `js/` 目录写权限：`chown -R www:www js`（git pull 若以 root 执行，
   文件属主会变回 root，需要重新授权）；
4. 保存接口的旧文件自动备份为 `js/xxx.js.bak`，Nginx 已配置 `.bak` 拒绝下载。

> 方式一只改服务器文件，GitHub 仓库不变。方便时在后台再点一次
> 「☁️ 保存到 GitHub」把同样的内容同步回仓库（否则下次服务器 `git pull`
> 可能用仓库旧版覆盖回去）。

### 方式二：保存到 GitHub（本地维护 / 同步仓库）

后台通过浏览器直接调用 **GitHub Contents API** 把数据文件提交回仓库：

1. 第一次使用：在「☁️ 云端直存」卡片按折叠说明申请一个 **fine-grained PAT**
   （只授权 `kefu-web` 单仓库、Contents 读写），粘贴保存；令牌只存在本机浏览器；
2. 点「☁️ 保存到 GitHub」→ 文件以提交形式回到仓库，Actions 自动部署 Pages（约 1 分钟）；
3. kefu.qqmu.com 若由 git 部署，配宝塔 Git 自动部署或定时拉取即可同步：

   ```cron
   */3 * * * * /usr/bin/git -C /www/wwwroot/kefu pull -q origin main
   ```

令牌安全：只保存在站长自己浏览器的 localStorage（按域名隔离），不写入仓库、
不上传本站服务器；在公共电脑用完点「清除」，怀疑泄露去 GitHub Revoke 即可。

### 方式三：下载/复制后手动替换（离线兜底）

1. 浏览器打开 `admin/index.html`（file:// 双击也可以）
2. 在表格里增删改，页面实时生成数据文件全文
3. 点「下载」（或复制），替换项目里的同名文件，部署即生效

**后台在各部署形态下的防护：**

| 层 | 作用 | 边界 |
|---|---|---|
| Nginx `auth_basic`（自己的服务器） | 请求层 401，curl/源码都绕不过；`save.php` 还强制校验 `REMOTE_USER` | 仅 kefu.qqmu.com 这类自主部署；GitHub Pages 不支持 |
| `save.php` 服务端校验 | 白名单只覆盖两个 js 文件；要求自定义头 `X-ICS-Admin`（防 CSRF）+ 同源 + 内容结构合法 + 赞助邮箱已脱敏；原子替换并留 `.bak` | 需开启 PHP 并配好嵌套 location |
| GitHub Actions 发布前 `rm -rf admin`（见 `deploy.yml`） | `vfaner.github.io/kefu-web/admin/` 物理 404，save.php 也不存在 | 仓库源码公开仍可见（但本就无秘密） |
| 页面域名锁（仅放行 kefu.qqmu.com / localhost / file://） | 其他域名/IP/镜像只显示 404 卡片，脚本不初始化 | 纯前端检查，curl/禁用 JS 可绕过，只负责「不露入口」 |

> `kefu.qqmu.com` 走服务器全量部署（git pull / rsync 整个仓库）；
> 不要从 GitHub Pages 产物同步，否则 admin/ 会缺失。
> save.php 不含密码、不含令牌 —— 读不到 htpasswd，真正的门是 Nginx 层的
> auth_basic。机密（如完整邮箱）永远不要写进数据文件或仓库。

安全细节：

- **邮箱自动脱敏**：输入完整邮箱失焦后变成 `z***@qq.com`，写进文件的永远是脱敏值
  （数据文件公开可下载）；`check.sh` 会拦截未脱敏邮箱
- **链接白名单**：赞助者主页与友链只接受 http(s)，`javascript:` 等协议写进去也不渲染；
  赞助外链统一带 `rel="sponsored nofollow noopener"`
- **友链区块按需出现**：首页没有任何「显示中」的友链时，整个区块不渲染
- **图标容错**：友链图标加载失败自动退化为首字母方块；图标可放 `assets/friends/`
- 后台页 `noindex,nofollow`、不进 sitemap、robots 禁抓，但真正的门是服务器层的
  auth_basic —— 页面本身不含任何秘密，读到的数据本来就是公开的

## 🧪 发布前自检

```bash
./check.sh
```

检查项包括：7 个公开页齐全、导航/页脚跨页一致、active 指向自身、相对资源都存在、
零站外资源请求、每页 title/description/canonical 唯一、JS 语法检查、
JSON-LD 可解析、每页恰好一个 h1、面包屑文案与结构化数据一致、Tab 与面板一一对应、
赞助邮箱已脱敏、数据文件可被 node 执行、sitemap/robots 覆盖、admin 未被收录等。

## 🎨 自定义指南

### 改文案

页面里的中文是默认文案，直接在对应 HTML 里改；
英文翻译在 `js/i18n.js` 的 `en` 字典里，键名通过 `data-i18n` 挂在标签上。
各页的 title/description/keywords 走按页命名空间
（`meta.title.features` 这类，缺省回退 `meta.title`），由 `<body data-page="...">` 选择。

### 改主题色

在 `css/style.css` 顶部修改变量：

```css
:root {
  --brand: #4f46e5;    /* 主色（紫） */
  --accent: #ec4899;   /* 强调色（粉） */
  --accent-warm: #f59e0b;  /* 暖色（金）*/
}
```

### 改各页内容

| 想改什么 | 位置 |
|---|---|
| 导航菜单 / 页脚 | 每个 HTML 顶部/底部（各页必须保持一致，check.sh 会比对哈希） |
| 首页 Hero / 数据条 | `index.html`（`.stats` 的 `data-to` 控制数字动画） |
| 功能卡片（13 张） | `features.html` |
| 预览截图（11 个 Tab） | `preview.html`，`data-p` 与面板 `id` 对应 |
| 上手步骤 / 部署命令 | `quickstart.html` / `deploy.html` |
| 常见问题 | `faq.html`（同时改顶部 FAQPage JSON-LD） |
| 收款码图片 | `donate.html`，图源 `assets/wechat|alipay|qq.png/.webp` |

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

- ✅ 语义化 HTML 结构，每页一个 h1
- ✅ 支持键盘导航（Tab / Enter / 方向键切截图）
- ✅ 深色模式自动跟随系统，可手动切换，防 FOUC
- ✅ 尊重 `prefers-reduced-motion`
- ✅ 响应式：1024px（平板）/ 768px（手机）两个断点
- ✅ 图片懒加载 + WebP 优化
- ✅ 现代浏览器全覆盖（Chrome / Edge / Safari / Firefox 近两年版本）

## 📈 SEO 配置

已内置：

- 每页独立的 `<title>` / `description` / `keywords` / canonical（相对地址）/ OG 标签
- Open Graph + Twitter Card 社交分享卡片
- `robots.txt` + `sitemap.xml`
- **SoftwareApplication** 结构化数据（首页）
- **BreadcrumbList** 结构化数据（每个子页）
- **FAQPage** 结构化数据（faq 页）
- 百度自动推送脚本（已挪入 main.js，每个页面都推送）
- 旧锚点链接 301 式跳转，保证外链不失效

部署上线后建议去**百度搜索资源平台**和**Google Search Console**提交 sitemap。

## 📄 License

MIT，可自由修改、商用，保留版权声明即可。

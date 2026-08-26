# 智能客服系统 · 官网

[智能客服系统](https://github.com/vfaner/intelligent-customer-service) 的宣传官网。
纯静态：手写 HTML / CSS / JS，**无框架、无构建步骤、无 npm 依赖**。

## 本地预览

任选一种，然后打开 http://localhost:5173

```bash
python3 -m http.server 5173
# 或
npx serve -l 5173
```

> 直接双击 `index.html` 也能看，但 `file://` 协议下剪贴板 API 不可用
> （代码块复制会退回到 `execCommand` 兼容路径），建议用 http。

## 部署到 GitHub Pages

**首次设置**（只需一次）：

1. 新建一个 GitHub 仓库（比如 `ai-kefu-site`）
2. 推送本目录的代码：

   ```bash
   git init
   git add -A
   git commit -m "官网首次提交"
   git branch -M main
   git remote add origin https://github.com/你的用户名/仓库名.git
   git push -u origin main
   ```

3. 到仓库 **Settings → Pages**，把 **Source** 设为 **GitHub Actions**

之后**每次 `git push` 到 `main` 都会自动重新部署**，1-2 分钟生效。
部署进度在仓库的 Actions 标签页查看。

站点地址：`https://你的用户名.github.io/仓库名/`

### 绑定自定义域名（可选）

1. 在本目录建 `CNAME` 文件，内容为你的域名（如 `ics.example.com`）
2. 域名 DNS 加一条 CNAME 记录指向 `你的用户名.github.io`
3. 仓库 Settings → Pages → Custom domain 填入同一域名，勾选 Enforce HTTPS

## 目录结构

```
.
├── index.html              单页，所有内容
├── css/style.css           样式（含深色模式、响应式）
├── js/main.js              交互（主题、Tab、复制、动画）
├── assets/
│   ├── ai_kefu_*.png       后台截图
│   ├── ai_kefu_*.webp      同上的 WebP 版（体积约 1/3）
│   ├── wechat|alipay|qq.*  赞赏码
│   ├── github.svg          图标
│   └── favicon.svg         站点图标
├── .github/workflows/
│   └── deploy.yml          推送即自动部署
├── .gitignore              忽略 .DS_Store 等
└── .nojekyll               跳过 Jekyll 处理（空文件）
```

## 关于图片

所有截图都做了 WebP 版本，用 `<picture>` 标签配 PNG 回退：

```html
<picture>
  <source srcset="assets/xxx.webp" type="image/webp" />
  <img src="assets/xxx.png" alt="..." loading="lazy" />
</picture>
```

支持 WebP 的浏览器加载 WebP（**2.58MB → 710KB，减少 73%**），
旧浏览器自动回退 PNG。

替换截图后重新生成 WebP：

```bash
for f in assets/*.png; do cwebp -q 82 "$f" -o "${f%.png}.webp"; done
```

macOS 装 cwebp：`brew install webp`

## 改内容

站点是单个 `index.html`，按注释里的区块标记找对应位置即可：

| 想改什么 | 找哪里 |
|---|---|
| 导航菜单 | `<header class="nav">` |
| 首屏标题/副标题 | `<section class="hero">` |
| 数据条的数字 | `.stats` 里的 `data-to` 属性 |
| 功能卡片 | `<section id="features">` |
| 截图和说明 | `<section id="preview">`，Tab 与 panel 靠 `data-p` / `id` 对应（共 8 个）|
| 命令示例 | `<section id="start">` 和 `id="deploy"` 里的 `.code` |
| 常见问题 | `<section id="faq">` |
| 赞赏码 | `js/main.js` 的 `PAY` 对象 |
| 主题色 | `css/style.css` 顶部的 `--brand` / `--accent` |

新增区块想要滚动进入动画，加 `class="reveal"` 即可，JS 会自动接管。

## 兼容性

- 现代浏览器（Chrome/Edge/Safari/Firefox 近两年版本）
- 用到 `color-mix()`（CSS Color 5）做半透明色。不支持的浏览器会退化成
  无背景色，布局不受影响
- 尊重 `prefers-reduced-motion`，开了减弱动效的用户不会看到浮动和滚动动画

## License

MIT，与主项目一致。

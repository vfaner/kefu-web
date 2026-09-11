/* ==========================================================================
   智能客服系统 · 官网多语言
   中英双语，默认语言根据浏览器时区猜测（中国大陆时区 → 中文，其他 → 英文），
   用户手动切换后写进 localStorage，之后以用户选择为准。
   ========================================================================== */
(function () {
  'use strict';

  const LANG_KEY = 'ics-lang';

  /* 时区 → 语言的简易映射（离线判断，不调外部 API）。
     中国大陆时区默认中文，其他默认英文。
     香港/台湾/澳门也列在这里，要不要默认中文可以按需调整，目前都算中文。*/
  const ZH_TIMEZONES = new Set([
    'Asia/Shanghai', 'Asia/Chongqing', 'Asia/Harbin', 'Asia/Urumqi',
    'Asia/Hong_Kong', 'Asia/Macau', 'Asia/Taipei', 'Asia/Beijing',
  ]);

  function detectDefault() {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'zh' || saved === 'en') return saved;

    // 优先看时区（比 navigator.language 更准，境外华人浏览器可能是英文）
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (ZH_TIMEZONES.has(tz)) return 'zh';
    } catch (_) { /* 不支持就退到 navigator.language */ }

    const lang = (navigator.language || 'en').toLowerCase();
    return lang.startsWith('zh') ? 'zh' : 'en';
  }

  /* ─── 翻译词典 ────────────────────────────────────────────
     键用点路径，值可以是字符串或带 HTML 的字符串。
     所有会出现在页面上的中文都要在这里有对应英文。*/
  const DICT = {
    zh: {
      // —— meta
      'meta.title': '智能客服系统 · 开源 RAG 客服平台 | 装完点运行，剩下全在网页上配',
      'meta.description': '基于 FastAPI + RAG 的开源智能客服系统。支持 15 家模型厂商、双协议适配、三种向量库，文档上传即用，管理后台带登录鉴权与四语言界面，前端组件零依赖可嵌入任意网站。MIT 协议，免费商用。',
      'meta.keywords': '智能客服,RAG,开源客服系统,FastAPI,向量数据库,知识库问答,多语言客服,DeepSeek,通义千问,火山方舟',
      'og.title': '智能客服系统 · 开源 RAG 客服平台',
      'og.description': '装完依赖点一下运行，剩下全在网页上配。15 家厂商、三种向量库、结构感知切分、后台登录鉴权、四语言界面，MIT 免费商用。',

      // —— 导航
      'nav.home': '首页',
      'nav.features': '产品介绍',
      'nav.preview': '效果预览',
      'nav.start': '快速开始',
      'nav.deploy': '部署文档',
      'nav.faq': '常见问题',
      'nav.donate': '捐赠',
      'nav.donateBadge': '支持',
      'nav.download': '免费下载',
      'nav.theme': '切换深浅色',
      'nav.langLabel': '中',
      'nav.menu': '菜单',

      // —— Hero
      'hero.pill': 'MIT 开源 · 免费商用',
      'hero.title1': '把智能客服',
      'hero.title2': '交给网页去配',
      'hero.sub': '基于 <b>FastAPI + RAG</b> 的智能客服系统。装完依赖点一下运行，换模型、调参数、传知识库全部在管理后台完成 —— <b>不改配置文件，不跑初始化脚本，不重启服务。</b>',
      'hero.tag1': '15 家模型厂商',
      'hero.tag2': '三种向量库',
      'hero.tag3': '后台登录鉴权',
      'hero.tag4': '四语言界面',
      'hero.ctaPrimary': '前往 GitHub 下载',
      'hero.meta1': 'Python 3.11+',
      'hero.meta2': '无需 GPU',
      'hero.meta3': '315 项自动化测试',
      'hero.meta4': '中英双语文档',

      // —— 数据条
      'stat.label1': '模型厂商预设',
      'stat.label2': 'API 端点',
      'stat.label3': '自动化测试',
      'stat.label4': '界面语言',

      // —— 产品介绍
      'features.tag': '产品介绍',
      'features.title': '不只是能跑，是能交给别人维护',
      'features.sub': '大多数 RAG 项目绕不开「改配置 → 跑脚本 → 重启」。这个项目把这些全搬到了网页上。',
      'features.c1.title': '15 家厂商，选中就自动填',
      'features.c1.desc': 'DeepSeek、通义千问、火山方舟、智谱、Kimi、千帆、OpenAI、Claude、Gemini、Ollama… 选中厂商自动填 Base URL 和模型名，点「🔄」还能拉取你账号真正可用的模型列表。',
      'features.c2.title': '双协议适配',
      'features.c2.desc': 'OpenAI 的 <code>/chat/completions</code> 和 Anthropic 的 <code>/messages</code> 都支持，切协议自动更新地址。认证头两种都发，兼容各家网关的实现差异。',
      'features.c3.title': '结构感知切分',
      'features.c3.desc': '识别<code>【章节】</code>、Markdown 标题、<code>第X章</code>、Q&amp;A 对、Excel 工作表，沿语义边界切分并保留标题上下文。实测检索得分从 0.719 提升到 0.791。',
      'features.c4.title': '三种向量库',
      'features.c4.desc': 'Chroma（本地文件、零部署）、Qdrant（生产级）、Milvus（含零安装 Lite 模式）。同一套接口，页面上切换。',
      'features.c5.title': '回答策略可选',
      'features.c5.desc': '默认严格 RAG：资料外一律拒答，每句话都能追溯到你的文档。也可以开关允许 AI 用自身知识补充回答。',
      'features.c6.title': '组件零依赖',
      'features.c6.desc': '单文件原生 JS，免构建免打包，不引入任何第三方库。内置 Markdown 渲染和链接识别，支持文件上传和四语言切换。丢到任何页面都能跑。',
      'features.c7.title': '断点续传入库',
      'features.c7.desc': '大知识库入库遇到厂商配额限制会自动降批、退避重试。中断后进度保留，再点「入库」从上次位置继续，不重复消耗配额。',
      'features.c8.title': '跨平台嵌入',
      'features.c8.desc': '网站、微信小程序 <code>web-view</code>、Electron、Tauri、iOS/Android WebView 全覆盖。三种嵌入方式，代码一键复制。',
      'features.c9.title': 'MIT 协议',
      'features.c9.desc': '完全开源免费，可商用、可二次开发、可闭源分发。代码里留了大量「为什么是这个值」的注释，方便你改。',
      'features.c10.title': '后台登录鉴权',
      'features.c10.desc': '管理后台需要登录，首次启动自动建号（<code>admin</code> / <code>123456</code>），有效期 7 天。配置类和文档类接口全部受保护，聊天接口与嵌入组件仍对访客公开。改密码会立即让其他设备下线。',
      'features.c11.title': '四语言 · 离线也判断得对',
      'features.c11.desc': '简中 / 繁中 / 日语 / 英语，后台、组件、独立聊天页都能切。默认语言<b>按浏览器时区判断，不查 IP</b> —— 纯内网、断网部署一样选得对。切换后 AI 回答也跟着换语言。',
      'features.c12.title': '检测更新，但不擅自改代码',
      'features.c12.desc': '比对当前版本与 GitHub 最新 Release，有新版时按钮上出现红点，展示更新说明和更新命令 —— <b>只检测，不自动 pull</b>。自动拉取会覆盖你未提交的改动，不适合放在一个按钮后面。',

      // —— 效果预览
      'preview.tag': '效果预览',
      'preview.title': '每个界面都在解决一个具体问题',
      'preview.sub': '点击标签切换查看',
      'preview.tabs.t9': '🔐 登录授权',
      'preview.tabs.t10': '📊 系统概览',
      'preview.tabs.t1': '🤖 模型配置',
      'preview.tabs.t2': '🔍 RAG 设置',
      'preview.tabs.t3': '🧠 向量库',
      'preview.tabs.t8': '📄 知识文档',
      'preview.tabs.t4': '💬 客服信息',
      'preview.tabs.t11': '👤 用户信息',
      'preview.tabs.t5': '🪟 聊天预览',
      'preview.tabs.t6': '🌐 嵌入指南',
      'preview.tabs.t7': '✨ 实际效果',

      'preview.p9.title': '进后台先登录',
      'preview.p9.desc': '访问 <code>/admin/</code> 下的任何页面都会先跳到登录页，登录后自动跳回你原本要去的地址。',
      'preview.p9.i1': '默认账号 <code>admin</code> / <code>123456</code>，<strong>首次启动自动创建</strong>',
      'preview.p9.i2': '登录页本身支持<strong>中 / 繁 / 日 / 英</strong>切换',
      'preview.p9.i3': '仍在用默认密码时，后台顶部<strong>常驻提醒横幅</strong>',
      'preview.p9.i4': '已做<strong>开放重定向防护</strong>，<code>?next=</code> 只认站内地址',

      'preview.p10.title': '一眼看清系统状态',
      'preview.p10.desc': '当前模型、向量库、文档数全在首屏，还附了一份四步快速开始指引。',
      'preview.p10.i1': '没配好的地方会<strong>直接给出黄色横幅和跳转</strong>',
      'preview.p10.i2': '首次进入点<strong>「🚀 一键初始化」</strong>建表建目录写默认配置',
      'preview.p10.i3': '后端状态每 <strong>15 秒自检</strong>，离线时悬停可看完整错误',
      'preview.p10.i4': '桌面端<strong>侧栏和顶栏固定</strong>，只有内容区滚动',

      'preview.p11.title': '账号资料和密码',
      'preview.p11.desc': '设计上就是<strong>单账号</strong>，不做多用户管理 —— 两张卡片，改资料和改密码。',
      'preview.p11.i1': '用户名 / 昵称 / 邮箱，用户名 3~32 字符且不含空格',
      'preview.p11.i2': '改密码<strong>立即让其他所有设备下线</strong>，当前设备不受影响',
      'preview.p11.i3': '改用户名<strong>不会踢任何设备</strong> —— token 认的是数字 id',
      'preview.p11.i4': '忘了密码可以跑 <code>reset_admin_password.py</code> 重置',

      'preview.p1.title': '选厂商就自动填好',
      'preview.p1.desc': '15 项厂商预设，选中后 Base URL 和默认模型自动填充，协议下拉按该厂商实际支持的协议动态生成。',
      'preview.p1.i1': '填完 Key 点<strong>「测试连接」</strong>，直接看到模型真实回复',
      'preview.p1.i2': '点<strong>「🔄」</strong>调厂商接口，拉取你账号能用的模型列表',
      'preview.p1.i3': '向量模型可<strong>一键复用</strong>对话模型的 Key 和地址',
      'preview.p1.i4': '<strong>自动探测维度</strong>并同步到向量库配置',

      'preview.p2.title': '参数不用猜，能预览',
      'preview.p2.desc': 'Top-K、相似度阈值、切分策略都在这里。关键是那个「🔍 预览切分效果」按钮。',
      'preview.p2.i1': '选文档或粘贴文本，<strong>立刻看到切成多少片</strong>',
      'preview.p2.i2': '显示每片长度分布和<strong>章节归属</strong>',
      'preview.p2.i3': '不用真的入库，<strong>不消耗 embedding 配额</strong>',
      'preview.p2.i4': '回答策略开关：严格 RAG / 允许自主回答',

      'preview.p3.title': '三选一，只显示相关字段',
      'preview.p3.desc': '选中哪个向量库就只显示它需要的参数，不会让你对着一堆无关配置发愁。',
      'preview.p3.i1': '<strong>Chroma</strong> — 本地文件持久化，零部署',
      'preview.p3.i2': '<strong>Qdrant</strong> — Rust 实现，生产级',
      'preview.p3.i3': '<strong>Milvus</strong> — 填 <code>.db</code> 路径即用 Lite 模式，无需 etcd/minio',
      'preview.p3.i4': '维度不匹配时页面会<strong>自动同步修正</strong>',

      'preview.p8.title': '拖进去，剩下自动做',
      'preview.p8.desc': '支持 txt / md / docx / xlsx / pdf，单文件默认上限 20MB，上传后自动解析入库。',
      'preview.p8.i1': '拖拽上传，<strong>实时显示入库进度</strong>和分片数',
      'preview.p8.i2': '遇厂商配额限制会<strong>自动降批、退避重试</strong>',
      'preview.p8.i3': '中断后进度保留，再点「入库」<strong>从上次位置继续</strong>',
      'preview.p8.i4': '状态标记为<strong>就绪</strong>才会进入检索',

      'preview.p4.title': '改一次，所有站点生效',
      'preview.p4.desc': '名称、头像、欢迎语、联系方式在这里配置。',
      'preview.p4.i1': '所有已嵌入的组件<strong>启动时自动来读</strong>这份配置',
      'preview.p4.i2': '不用去改每个站点的嵌入代码',
      'preview.p4.i3': '头像支持图片 URL，<strong>加载失败自动退回首字</strong>',
      'preview.p4.i4': '联系方式会显示在客服窗口头部',

      'preview.p5.title': '后台里直接测',
      'preview.p5.desc': '配完不用切页面，就在管理后台里提问验证效果。',
      'preview.p5.i1': '用 iframe 内嵌<strong>真实组件</strong>，与线上表现一致',
      'preview.p5.i2': 'Markdown 正常渲染：<strong>加粗、列表、代码块</strong>',
      'preview.p5.i3': '文章链接是<strong>可点击的超链接</strong>',
      'preview.p5.i4': 'SSE 流式输出，逐字显示',

      'preview.p6.title': '三种方式，一键复制',
      'preview.p6.desc': '不管你的站点是什么技术栈，总有一种能接。',
      'preview.p6.i1': '<strong>&lt;script&gt; 标签</strong> — 两行代码，最简单',
      'preview.p6.i2': '<strong>iframe</strong> — 完全隔离，样式互不影响',
      'preview.p6.i3': '<strong>小程序 web-view</strong> — 微信/支付宝/抖音',
      'preview.p6.i4': '代码里的域名会<strong>自动替换成你的实际地址</strong>',

      'preview.p7.title': '装到网站上是这样',
      'preview.p7.desc': '右下角一个浮动按钮，点开就是聊天窗口。',
      'preview.p7.i1': '浮动按钮位置<strong>可选左右</strong>',
      'preview.p7.i2': '主题色可配，<strong>适配你的品牌</strong>',
      'preview.p7.i3': '支持在聊天窗口里<strong>直接上传文件</strong>',
      'preview.p7.i4': 'PC / 平板 / 手机<strong>响应式适配</strong>',

      // —— 快速开始
      'start.tag': '快速开始',
      'start.title': '三步跑起来',
      'start.sub': '全程不需要编辑任何配置文件',
      'start.video.sectag': '视频演示',
      'start.video.secTitle': '5 分钟跟着视频走一遍',
      'start.video.secSub': '安装 → 网页配置 → 接入网站的完整流程，照着点就能跑起来。',
      'start.video.source': '哔哩哔哩 · BV1zRYM6VEDJ',
      'start.video.openbili': '在 B 站观看 ↗',
      'start.video.hint': '点击播放 · 哔哩哔哩在线视频（点击后才加载第三方播放器）',
      'start.video.alt': '智能客服 5 分钟演示视频封面：管理后台数据总览',
      'start.video.play': '播放演示视频',
      'start.s1.title': '装依赖',
      'start.s1.desc': '克隆仓库，建虚拟环境，装依赖。',
      'start.s1.note': '启动后会打印管理后台地址，浏览器直接点开即可。',
      'start.s2.title': '启动',
      'start.s2.desc': 'PyCharm 右键 <code>run.py</code> → Run，或者命令行：',
      'start.s2.note': '启动后打印管理后台地址，直接点开即可。',
      'start.s3.title': '网页上配置',
      'start.s3.desc': '访问 <code>localhost:8000/admin/</code>，用 <code>admin</code> / <code>123456</code> 登录',
      'start.s3.note': '<b>不需要</b>编辑 <code>.env</code> 或执行 <code>init_db.py</code>。默认账号首次启动自动创建。',
      'start.step3.l1': '# 1. 顶部横幅 → 点「一键初始化」',
      'start.step3.l2': '# 2. 模型配置 → 填 Key → 测试连接',
      'start.step3.l3': '# 3. 向量模型 → 复用 Key → 探测维度',
      'start.step3.l4': '# 4. 知识文档 → 拖入文件 → 自动入库',
      'start.step3.l5': '# 5. 聊天预览 → 提问验证',
      'start.step3.l6': '# 6. 用户信息 → 改掉默认密码',

      'start.embed.title': '🪟 嵌入到你的网站',
      'start.embed.desc': '两行代码，把客服装到任意页面。',
      'start.embed.note': '客服名称、头像、欢迎语<b>不用写在这里</b> —— 组件会自动读取后台「客服信息」的配置。<code>?v=1</code> 是缓存版本号，更新组件后递增。',

      'start.env.title': '⚙️ 环境要求',
      'start.env.desc': '门槛很低，不需要 GPU。',
      'start.env.tbl.h1': '项目',
      'start.env.tbl.h2': '要求',
      'start.env.tbl.r1.k': 'Python',
      'start.env.tbl.r1.v': '3.11+（已在 3.14 验证）',
      'start.env.tbl.r2.k': '数据库',
      'start.env.tbl.r2.v': 'SQLite（默认，零配置）',
      'start.env.tbl.r3.k': '向量库',
      'start.env.tbl.r3.v': 'Chroma（默认，零部署）',
      'start.env.tbl.r4.k': '模型',
      'start.env.tbl.r4.v': '任一厂商的 API Key',
      'start.env.tbl.r5.k': 'GPU',
      'start.env.tbl.r5.v': '<b>不需要</b>（推理在厂商侧）',
      'start.env.tbl.r6.k': 'Node.js',
      'start.env.tbl.r6.v': '仅前端自检需要',

      // —— 部署文档
      'deploy.tag': '部署文档',
      'deploy.title': '部署到服务器',
      'deploy.sub': '两套方案任选，仓库里有完整的 <code>docs/DEPLOYMENT.md</code>',
      'deploy.d1.title': '🐳 Docker Compose',
      'deploy.d1.desc': '环境隔离，一条命令起停，迁移方便。',
      'deploy.d2.title': '🔧 systemd + Nginx',
      'deploy.d2.desc': '不用 Docker，直接在宿主机跑。',

      'deploy.pitfalls.title': '⚠️ 三个必须知道的坑',
      'deploy.pitfalls.desc': '这三条是部署时最容易出问题的地方。',
      'deploy.pitfalls.tbl.h1': '问题',
      'deploy.pitfalls.tbl.h2': '说明',
      'deploy.pitfalls.r1.k': '上线第一件事：改默认密码',
      'deploy.pitfalls.r1.v': '后台<b>已内置登录</b>，但默认账号是公开的 <code>admin</code> / <code>123456</code>。没改就对外，等于把 API Key 配置页开放给所有人。同时把 <code>APP_SECRET_KEY</code> 换成随机值 —— 它负责签发登录 token。应用只绑 <code>127.0.0.1:8000</code>，公网只让 Nginx 露出来。',
      'deploy.pitfalls.r2.k': 'SSE 必须关缓冲',
      'deploy.pitfalls.r2.v': '不关的话回答不会逐字出现，而是等全部生成完才一次性蹦出来，长回答还可能超时断开。',
      'deploy.pitfalls.r3.k': 'iframe 尺寸要给够',
      'deploy.pitfalls.r3.v': '需要 <code>400 × 636</code>，且 <code>background: transparent</code>。给小了面板被裁，不透明会露出白底。',

      'deploy.nginxComment': 'Nginx 关键配置：SSE 流式问答必须关闭缓冲',
      'deploy.ingestComment': '文档入库耗时长，超时要放宽',

      'deploy.securityNote': '<b>安全清单</b>：改掉后台默认密码 <code>admin</code>/<code>123456</code> · 换掉 <code>APP_SECRET_KEY</code>（签发登录 token） · <code>AUTH_ENABLED</code> 保持 <code>true</code> · <code>APP_DEBUG=false</code> · <code>CORS_ORIGINS</code> 限定域名 · 启用 HTTPS · 不用 root 跑 · 给聊天接口限流 · 定期备份 <code>backend/data/</code>（<b>存着你的 API Key</b>，已被 <code>.gitignore</code> 排除）',

      'deploy.btn.full': '📖 查看完整部署文档',
      'deploy.btn.api': '📡 API 文档',
      'deploy.btn.embed': '🌐 嵌入指南',

      // —— FAQ
      'faq.tag': '常见问题',
      'faq.title': '你可能会问',
      'faq.q1.q': '真的完全免费吗？可以商用？',
      'faq.q1.a1': '是。MIT 协议，可商用、可二次开发、可闭源分发，不用付费也不用署名（保留 LICENSE 即可）。',
      'faq.q1.a2': '唯一的成本是<b>模型厂商的 API 费用</b>，这部分直接跟厂商结算，项目本身不收任何费用、不做中间层。',
      'faq.q2.q': '没有 GPU 能跑吗？服务器要什么配置？',
      'faq.q2.a1': '<b>不需要 GPU</b> —— 模型推理都在厂商侧，本机只做检索和编排。',
      'faq.q2.a2': '小规模（&lt;1 万片段）2 核 2G 就够；中等规模建议 2 核 4G。注意向量数据比想象的占空间：实测 12,596 个片段（2048 维）的 Chroma 目录约 163MB。',
      'faq.q3.q': '支持哪些文档格式？中文效果怎么样？',
      'faq.q3.a1': '支持 <code>txt</code> / <code>md</code> / <code>docx</code> / <code>xlsx</code> / <code>pdf</code>，单文件默认上限 20MB。',
      'faq.q3.a2': '切分器<b>针对中文做了专门处理</b>：识别<code>【章节】</code>、<code>第X章</code>、中文标点边界，Q&amp;A 问答对不会被拆开。相关性阈值也是按中文 embedding 的实际分数分布调的 —— 中文里即使内容无关相似度也有 0.65 左右，所以单独引入了一个 0.76 的相关性分界线。',
      'faq.q4.q': '问什么都回「知识库中没有相关信息」怎么办？',
      'faq.q4.a1': '按顺序检查：① 文档状态是否为<b>就绪</b>且分片数 &gt; 0；② 把<b>相似度阈值</b>调低（默认 0.5）；③ 用「预览切分效果」确认文档被合理切分。',
      'faq.q4.a2': '如果希望资料外的问题也能回答，到「RAG 设置」开启<b>自主回答</b>开关。',
      'faq.q5.q': '入库很慢或者中途失败？',
      'faq.q5.a1': '多半是 embedding 厂商的配额限制（实测火山方舟的配额是长周期累计的）。',
      'faq.q5.a2': '项目已做<b>断点续传</b>：中断后进度保留，再点「入库」从上次位置继续，已完成的片段不会重复消耗配额。大知识库建议用 <code>scripts/ingest_retry.py</code> 挂后台跑。',
      'faq.q6.q': '管理后台有登录吗？部署后安全吗？',
      'faq.q6.a1': '<b>有内置登录</b>。访问 <code>/admin/</code> 下任何页面都会先跳登录页，默认账号 <code>admin</code> / <code>123456</code> 首次启动自动创建，登录有效期 7 天。配置类和文档类接口全部需要管理员 token；聊天接口和嵌入组件保持公开 —— 否则嵌到别人网站上的组件根本跑不通。',
      'faq.q6.a2': '但<b>默认密码必须改掉</b>，这是上线第一件事，同时把 <code>APP_SECRET_KEY</code> 换成随机值。要再加一层，部署文档里给了 SSH 端口转发 / IP 白名单 / Basic 认证三选一。另外 API Key 目前只做了 base64 混淆<b>不是加密</b>，生产环境应该换成 KMS / Vault。',
      'faq.q7.q': '可以只用某一个厂商吗？会不会绑定？',
      'faq.q7.a1': '不绑定。15 项预设只是帮你省去查文档填地址的功夫，随时可以在页面上切换。',
      'faq.q7.a2': '还有两个<b>自定义槽位</b>：任何兼容 OpenAI 或 Anthropic 接口的服务都能接 —— 自建 vLLM、one-api、LiteLLM、Ollama 本地模型都可以。',
      'faq.q8.q': '能嵌到微信小程序里吗？',
      'faq.q8.a1': '可以，通过小程序的 <code>web-view</code> 组件加载。仓库里的 <code>docs/EMBED_GUIDE.md</code> 有微信/支付宝/抖音各平台的具体做法，以及 Electron、Tauri、iOS/Android WebView 的接入方式。',
      'faq.q8.a2': '注意需要在小程序后台把域名加入<b>业务域名白名单</b>。',
      'faq.q9.q': '界面支持多语言吗？内网离线能自动选对语言？',
      'faq.q9.a1': '支持<b>简体中文 / 繁體中文 / 日本語 / English</b> 四种，管理后台、聊天组件、独立聊天页都能切，选择记在 <code>localStorage</code>，后台和组件共用一个键。',
      'faq.q9.a2': '默认语言<b>先看浏览器时区，再看语言偏好，不查 IP</b> —— 内网里客户端地址是 <code>10.x</code> / <code>192.168.x</code> 本身不带地区信息，离线环境也连不上任何 IP 库，所以纯内网部署一样判断得对。切换语言后 AI 回答也跟着换：知识库仍是中文、检索逻辑一个字没改，只在提示词后面追加一段用目标语言写的作答指令。',

      // —— 捐赠
      'donate.tag': '捐赠支持',
      'donate.title': '请作者喝杯咖啡',
      'donate.desc': '这个项目是免费开源的。如果它帮你省下了时间，可以考虑打赏 —— 完全自愿。',
      'donate.pay.wechat': '💬 微信',
      'donate.pay.alipay': '🅰 支付宝',
      'donate.pay.qq': '🐧 QQ',
      'donate.hint.wechat': '用微信扫一扫',
      'donate.hint.alipay': '用支付宝扫一扫',
      'donate.hint.qq': '用 QQ 扫一扫',
      'donate.note': '<b>不打赏也完全没关系。</b>点个 Star ⭐、提个 Issue、或者把项目推荐给需要的人，对开源项目来说都是同样有价值的支持。',

      // —— 子页面独立 meta（按 body[data-page] 命名空间，缺项回退全站默认）
      'meta.title.features': '功能特性 · 15 家模型厂商、三种向量库、一键重建向量库 | 智能客服系统',
      'meta.description.features': '15 家模型厂商预设（火山包月/按量分开）、OpenAI 与 Anthropic 双协议、Chroma/Qdrant/Milvus 三种向量库、结构感知切分（0.719→0.791）、换 Embedding 模型一键重建向量库、严格 RAG 回答策略。',
      'meta.keywords.features': '模型厂商,火山方舟,ark-code-latest,Chroma,Qdrant,Milvus,结构感知切分,RAG 回答策略,一键重建向量库,维度锁',
      'meta.title.preview': '效果预览 · 11 张后台界面截图 | 智能客服系统',
      'meta.description.preview': '登录鉴权、系统概览、模型配置、RAG 设置、向量库、知识文档、客服信息、聊天预览、嵌入指南、实际效果——逐个界面截图讲解。',
      'meta.title.quickstart': '快速开始 · 三步跑起来，全程不碰配置文件 | 智能客服系统',
      'meta.description.quickstart': '附 5 分钟视频演示。克隆仓库、装依赖、python run.py 启动，浏览器打开后台点一键初始化即可。支持 --port/--host/--no-reload/--open/--install 参数，附网站嵌入代码与环境要求。',
      'meta.title.deploy': '部署文档 · Docker Compose 与 systemd+Nginx 两种方案 | 智能客服系统',
      'meta.description.deploy': 'Docker Compose 与 systemd+Nginx 两套部署方案，SSE 必须关 proxy_buffering、上线先改默认密码、iframe 尺寸三个必知坑，附完整安全清单与 Nginx 配置。',
      'meta.title.faq': '常见问题 · 免费商用、API Key、向量库重建、火山 401、SSE 断流 | 智能客服系统',
      'meta.description.faq': '17 个常见问题：免费商用、GPU 配置、文档格式、默认密码重置、没有 API Key、维度不匹配 2048/1024、火山 401 套餐选择、429 限流、SSE 断流、硬刷新、Python 3.14。',
      'meta.title.donate': '赞助支持 · 请作者喝杯咖啡 | 智能客服系统',
      'meta.description.donate': '项目完全免费开源。如果帮你省下了时间，可以微信/支付宝/QQ 扫码自愿打赏；也可以点 Star、提 Issue 支持。赞助名单公开，邮箱一律脱敏。',

      // —— 面包屑（当前页名直接复用 nav.* 键）
      'crumb.home': '首页',

      // —— 首页各区块入口
      'home.allFeatures': '查看全部 13 项功能 →',
      'home.previewTease.title': '11 个界面，每个都在解决一个具体问题',
      'home.previewTease.desc': '模型配置、RAG 设置、向量库、知识文档、聊天预览、嵌入指南……标签切换逐个看。',
      'home.previewLink': '查看全部 11 张界面截图 →',
      'home.startTease.title': '三步跑起来，全程不碰配置文件',
      'home.startTease.desc': '装依赖、点运行、网页上配好模型和知识库 —— 五分钟。',
      'home.startLink': '查看完整快速开始 →',

      // —— 友情链接（首页底部，无可见记录时区块不显示）
      'friends.tag': '友情链接',
      'friends.title': '这些朋友也值得看看',
      'friends.sub': '朋友们的网站与项目，按收录顺序排列。想交换友链可以联系作者。',

      // —— 功能页：第 13 张卡 + 明细区块
      'features.c13.title': '♻️ 换 Embedding 模型，一键重建向量库',
      'features.c13.desc': '向量集合与建库时的模型终身绑定：维度不同直接报 <code>dimension of 2048, got 1024</code>，维度相同也会让检索静默变成噪声。点「测试并探测维度」发现不兼容时弹确认框，确认后<b>后台自动删集合、重建、把全部文档重新嵌入</b>，进度可见、限流退避、断点续跑。',

      'features.providers.tag': '模型厂商',
      'features.providers.title': '15 项预设，两家火山产品分开列',
      'features.providers.sub': '选中厂商自动填 Base URL 和默认模型，点 🔄 还能拉取你账号下真正可用的模型列表。',
      'features.providers.hName': '厂商',
      'features.providers.hProto': '协议',
      'features.providers.hNote': '说明',
      'features.proto.openai': 'OpenAI 兼容',
      'features.proto.anthropic': 'Anthropic 原生',
      'features.proto.both': '双协议',
      'features.providers.p1.name': 'DeepSeek（深度求索）',
      'features.providers.p1.note': '性价比高',
      'features.providers.p2.name': '阿里云 · 通义千问 / 百炼',
      'features.providers.p2.note': '共用 DashScope 兼容地址',
      'features.providers.p3.name': '火山方舟 · <b>包月套餐</b>',
      'features.providers.p3.note': '<code>/api/plan/v3</code>（OpenAI）与 <code>/api/plan/v1</code>（Anthropic），模型固定填 <code>ark-code-latest</code>',
      'features.providers.p4.name': '火山方舟 · <b>豆包</b>（按量付费）',
      'features.providers.p4.note': '<code>/api/v3</code>',
      'features.providers.p5.name': '智谱 GLM',
      'features.providers.p5.note': '—',
      'features.providers.p6.name': 'Kimi（Moonshot 月之暗面）',
      'features.providers.p6.note': '—',
      'features.providers.p7.name': '百度千帆（ERNIE）',
      'features.providers.p7.note': 'v2 端点',
      'features.providers.p8.name': 'OpenAI',
      'features.providers.p8.note': '国内访问需代理',
      'features.providers.p9.name': 'Anthropic Claude',
      'features.providers.p9.note': '官方 Messages 协议',
      'features.providers.p10.name': '胜算云（模型路由）',
      'features.providers.p10.note': '一个 Key 聚合多家模型',
      'features.providers.p11.name': '优云智算 ⚠',
      'features.providers.p11.note': '预填参数未经实测，请自行核实',
      'features.providers.p12.name': 'Google Gemini ⚠',
      'features.providers.p12.note': '通过 OpenAI 兼容端点接入',
      'features.providers.p13.name': 'Ollama（本地部署）⚠',
      'features.providers.p13.note': '<code>localhost:11434</code>，Key 随便填',
      'features.providers.p14.name': '自定义 · OpenAI 协议',
      'features.providers.p14.note': 'vLLM / one-api / LiteLLM / 自建网关',
      'features.providers.p15.name': '自定义 · Anthropic 协议',
      'features.providers.p15.note': '任何 Anthropic 兼容层',
      'features.providers.unverified': '<b>⚠ 标记</b>表示预填地址/模型未经实测核实，页面会显示橙色提示。请对照厂商文档确认，或点 🔄 拉取真实模型列表；其余各项均已实际验证可用。',

      'features.volc.title': '⚠️ 火山方舟用户：两个计费产品别选错',
      'features.volc.sub': 'ARK 有两个计费不同的产品，Base URL 不通用 —— <b>用错地址会产生额外费用</b>。',
      'features.volc.hSituation': '你的情况',
      'features.volc.hChoice': '选哪项',
      'features.volc.hUrl': 'Base URL',
      'features.volc.r1.k': '买了 <b>Coding Plan 包月套餐</b>',
      'features.volc.r1.v': '火山方舟 · 包月套餐',
      'features.volc.r1.u': '<code>/api/plan/v3</code>（OpenAI）或 <code>/api/plan/v1</code>（Anthropic）',
      'features.volc.r2.k': '<b>按量付费</b>',
      'features.volc.r2.v': '火山方舟 · 豆包',
      'features.volc.r2.u': '<code>/api/v3</code>',
      'features.volc.footer': '包月套餐模型名固定填 <code>ark-code-latest</code>，路由到哪个具体模型在火山控制台选。报 401 十有八九是这里选错了。',

      'features.vectors.tag': '向量库',
      'features.vectors.title': '三种向量库，同一个切换入口',
      'features.vectors.sub': '页面上切换，选中哪个就只显示它需要的参数。<b>切换向量库需重启后端并重新入库</b>（向量数据不跨库迁移）；只是换 Embedding 模型则不用手动删库，见下面的一键重建。',
      'features.vectors.hType': '类型',
      'features.vectors.hDesc': '说明',
      'features.vectors.hExtra': '需要额外服务？',
      'features.vectors.r1.k': '<b>Chroma</b>（默认）',
      'features.vectors.r1.v': '本地文件持久化到 <code>./data/chroma_db</code>',
      'features.vectors.r1.e': '❌ 开箱即用',
      'features.vectors.r2.k': '<b>Qdrant</b>',
      'features.vectors.r2.v': 'Rust 实现，生产级',
      'features.vectors.r2.e': '✅ <code>docker compose up -d qdrant</code>',
      'features.vectors.r3.k': '<b>Milvus</b>',
      'features.vectors.r3.v': '企业级；填 <code>.db</code> 路径走 <b>Milvus Lite</b>（零安装），填 <code>http://host:19530</code> 连服务器，也支持 Zilliz Cloud',
      'features.vectors.r3.e': '视模式而定',

      'features.reindex.tag': '一键重建',
      'features.reindex.title': '换了 Embedding 模型？一键重建向量库',
      'features.reindex.sub': '向量集合与建库时的 Embedding 模型终身绑定，换模型后旧向量无法继续使用：',
      'features.reindex.p1': '<b>维度不同</b>（如 2048 维多模态模型 → 1024 维 <code>text-embedding</code>）：新向量写不进去，入库直接报 <code>Collection expecting embedding with dimension of 2048, got 1024</code>。<b>即使把文档全删光也没用</b> —— 空集合依然锁着旧维度；',
      'features.reindex.p2': '<b>维度相同但模型不同</b>：不报错，但两个模型的向量空间互不相通，检索会静默变成噪声。',
      'features.reindex.stepsTitle': '正确做法：清空集合 + 全部文档重新嵌入，已做成页面上的一键操作',
      'features.reindex.s1': '「模型配置」页改好向量模型，点 <b>🔌 测试并探测维度</b>',
      'features.reindex.s2': '检测到不兼容时<b>弹确认框</b>：旧模型 → 新模型、两边维度、涉及文档数、预计消耗配额 —— 你确认了才执行',
      'features.reindex.s3': '后台流水线执行：<b>探针嵌入</b>（Key 不对在动数据前就失败）→ 删集合并按真实维度重建 → 重置文档行 → 逐篇重新解析/切分/嵌入，进度实时可见',
      'features.reindex.dpTitle': '几个设计细节',
      'features.reindex.hPoint': '设计点',
      'features.reindex.hBehavior': '行为',
      'features.reindex.dp1.k': '弹确认框，不全自动',
      'features.reindex.dp1.v': '只是试模型也会点「测试连接」，全自动可能在你还没决定时给 9000 片段的知识库白烧配额',
      'features.reindex.dp2.k': '限流自动退避',
      'features.reindex.dp2.v': '429 / 限流 / 超时自动等待重试（60 秒起、最多 4 倍）；坏文件、Key 失效这类确定性错误立即失败并列出文件名',
      'features.reindex.dp3.k': '断点续跑',
      'features.reindex.dp3.v': '每 50 个片段一批；中断或重启后再点重试，已完成的文档和片段不重复嵌入、不重复耗配额',
      'features.reindex.dp4.k': '模型签名',
      'features.reindex.dp4.v': '配置里记录建库用的 <code>{provider, model, base_url, dim}</code>；只轮换 API Key 不触发重建',
      'features.reindex.dp5.k': '空集合维度锁探测',
      'features.reindex.dp5.v': '直接读现存集合锁定的维度，「文档全删了集合是空的却还报维度错」进页面就能看到提示',

      'features.chunk.tag': '智能分词',
      'features.chunk.title': '结构感知切分：检索得分 0.719 → 0.791',
      'features.chunk.sub': '默认策略。相比按字数硬切，它沿语义边界切分并保留标题上下文。以 595 字的示例知识库为例：',
      'features.chunk.hCol': '',
      'features.chunk.hFixed': '固定窗口',
      'features.chunk.hSmart': '结构感知',
      'features.chunk.r1.k': '片段数',
      'features.chunk.r1.fixed': '2',
      'features.chunk.r1.smart': '<b>6</b>',
      'features.chunk.r2.k': '问题',
      'features.chunk.r2.fixed': '四个章节混在一片；另一片从 Q3 中间开始，丢了章节上下文',
      'features.chunk.r2.smart': '每章节独立成片，标题完整保留',
      'features.chunk.r3.k': '问「保修期」Top-1 得分',
      'features.chunk.r3.fixed': '0.719',
      'features.chunk.r3.smart': '<b>0.791</b>',
      'features.chunk.structs': '<b>能识别的结构</b>：<code>【章节】</code> · Markdown <code>#</code>~<code>######</code>（含层级）· <code>第X章</code> · <code>Q:/A:</code> 问答对 · <code>## Sheet:</code>（Excel）· <code>## Page N</code>（PDF）。编号列表如「1. 整机保修期为 12 个月」不会被误判成标题。',
      'features.chunk.uiTitle': '在页面上调（RAG 设置 → 文本切分）',
      'features.chunk.ui1': '<b>切分策略</b> —— 结构感知 / 固定窗口',
      'features.chunk.ui2': '<b>标题前缀开关</b> —— 长章节被拆时每片带 <code>[技术规格]</code> 前缀',
      'features.chunk.ui3': '<b>🔍 预览切分效果</b> —— 立刻看到片段数、长度分布、章节归属，不用真的入库、不耗 embedding 配额',
      'features.chunk.thresholdTitle': '为什么还需要一条 0.76 的相关性分界线',
      'features.chunk.thresholdBody': '中文 embedding 即使完全无关也有 <b>0.65 左右</b>的相似度；而 <code>similarity_threshold</code> 必须保持低值（0.5），否则「登录页」这类短查询会什么都检索不到。实测本站知识库：站内问题分数 0.813~0.905，站外问题 0.649~0.711，中间间隔 +0.102，于是用 <code>relevance_threshold = 0.76</code> 区分「检索到了」和「检索到了答案」。',

      'features.strategy.tag': '回答策略',
      'features.strategy.title': '严格 RAG，还是允许自主回答',
      'features.strategy.sub': '「RAG 设置 → 回答策略」的开关，默认<b>关闭</b>（严格 RAG）。',
      'features.strategy.hItem': '',
      'features.strategy.hOff': '关闭（默认）',
      'features.strategy.hOn': '开启',
      'features.strategy.r1.k': '知识库<b>有</b>相关内容',
      'features.strategy.r1.off': '依据资料回答',
      'features.strategy.r1.on': '依据资料回答，资料不足时可补全',
      'features.strategy.r2.k': '知识库<b>没有</b>相关内容',
      'features.strategy.r2.off': '「抱歉，知识库中没有相关信息」',
      'features.strategy.r2.on': '用模型自身知识回答',
      'features.strategy.r3.k': '可追溯性',
      'features.strategy.r3.off': '✅ 每句都能追溯到你的文档',
      'features.strategy.r3.on': '❌ 用户分不清哪句来自资料',
      'features.strategy.r4.k': '适用场景',
      'features.strategy.r4.off': '价格、政策、承诺等不能出错的场景',
      'features.strategy.r4.on': '通用问答、技术咨询',
      'features.strategy.example': '<b>实测（问「珠穆朗玛峰的海拔」）</b>：关闭时回「抱歉，知识库中没有相关信息」；开启时答出「8848.86 米，2020 年 12 月中尼共同宣布」。<b>开启后站内问题不受影响</b>，知识库有的内容照样优先依据资料回答。',

      // —— 快速开始：命令行参数 & 装依赖排错
      'start.cli.tag': '命令行参数',
      'start.cli.title': 'run.py 支持的参数',
      'start.cli.sub': '不改任何配置文件就能换端口、开放局域网、关掉热重载。',
      'start.cli.hFlag': '参数',
      'start.cli.hMeaning': '作用',
      'start.cli.r1.k': '<code>--port 9000</code>',
      'start.cli.r1.v': '换端口（默认 8000）',
      'start.cli.r2.k': '<code>--host 0.0.0.0</code>',
      'start.cli.r2.v': '允许局域网其他设备访问（默认只绑本机）',
      'start.cli.r3.k': '<code>--no-reload</code>',
      'start.cli.r3.v': '关闭热重载，部署时建议加上',
      'start.cli.r4.k': '<code>--open</code>',
      'start.cli.r4.v': '启动后自动打开浏览器到管理后台',
      'start.cli.r5.k': '<code>--install</code>',
      'start.cli.r5.v': '缺依赖时自动安装',
      'start.cli.uvicorn': '也支持标准 uvicorn：<code>uvicorn src.main:app --reload --port 8000</code>',
      'start.trouble.title': '装依赖卡住 / 有多个 Python 环境？',
      'start.trouble.body': '确认依赖装进了运行项目的那个解释器：用 <code>/你的/venv/bin/python -m pip install -r requirements.txt</code> 最稳；PyCharm 用户检查 Run Configuration 里选的解释器。Python 3.14 上 <code>langchain-text-splitters</code> 装不上不影响使用 —— 切分器有内置实现，其余依赖均已在 3.14 验证通过。',

      // —— 部署页补充
      'deploy.d1.note': '仓库自带 <code>docker-compose.yml</code>，MySQL / Redis / Qdrant / Milvus 按需起停。',
      'deploy.d2.note': '单台云服务器最省心：systemd 负责守护进程，Nginx 负责反代与 HTTPS。',
      'deploy.docs.title': '继续阅读仓库文档',
      'deploy.docs.sub': '完整部署文档、API 说明和嵌入指南都在仓库的 <code>docs/</code> 目录。',

      // —— FAQ 扩充（q10 ~ q17）
      'faq.q10.q': '忘记后台管理员密码了怎么办？',
      'faq.q10.a1': '在 <code>backend/</code> 目录下跑重置脚本：<code>python -m scripts.reset_admin_password</code>，按提示输入新密码（输入时不回显）。',
      'faq.q10.a2': '也可以非交互式重置：<code>python -m scripts.reset_admin_password --username admin --password 新密码</code>；加 <code>--list</code> 先看看有哪些账号。重置后所有设备都会被登出，需要用新密码重新登录。',
      'faq.q11.q': '还没有任何 API Key，能先把项目跑起来吗？',
      'faq.q11.a1': '能。服务正常启动，非模型类功能（后台、文档管理、嵌入代码等）全部可用；涉及模型调用的接口会返回明确的 <code>llm_error</code> / <code>embedding_error</code>，方便先把前后端联调跑通，Key 到了填上即可。',
      'faq.q11.a2': '也可以先接 <b>Ollama 本地模型</b>：地址 <code>localhost:11434</code>，Key 随便填，不花一分钱。',
      'faq.q12.q': '入库报 dimension of 2048, got 1024 是怎么回事？',
      'faq.q12.a1': '这是<b>换了 Embedding 模型、但旧集合还锁着旧维度</b>导致的。删文档、重启服务都解不掉 —— 空集合也保留维度锁，必须重建向量库。',
      'faq.q12.a2': '到「模型配置」页点 <b>🔌 测试并探测维度</b>，横幅会写明锁定维度与当前模型维度，确认后<b>一键重建</b>：后台自动删集合、重建并把全部文档重新嵌入。即使新旧模型维度恰好相同，只要不是同一个模型也必须重建 —— 向量空间互不相通，否则检索会静默变成噪声。',
      'faq.q13.q': '火山方舟报 401？',
      'faq.q13.a1': '十有八九是产品项选错了。包月套餐与按量付费是两个 Base URL：包月走 <code>/api/plan/v3</code>（OpenAI）或 <code>/api/plan/v1</code>（Anthropic），按量（豆包）走 <code>/api/v3</code>。',
      'faq.q13.a2': '包月套餐的模型名必须固定填 <code>ark-code-latest</code>，具体路由到哪个模型在火山控制台选。用错地址不仅报错，还可能产生额外费用。',
      'faq.q14.q': '聊天时返回 429 怎么办？',
      'faq.q14.a1': '429 是厂商侧限流。聊天接口已内置自动重试（45 秒预算、指数退避），正常使用基本不会看到。',
      'faq.q14.a2': '连续高频提问仍触发，说明账号配额已达上限 —— 稍等一会儿，或换配额更高的模型。入库时的 429 则由断点续传机制处理，大知识库可用 <code>scripts/ingest_retry.py --cooldown 60</code> 挂后台跑。',
      'faq.q15.q': 'SSE 流式回答在 Nginx 后面一次性蹦出来 / 中途断流？',
      'faq.q15.a1': 'Nginx 默认会缓冲上游响应，流式输出被攒成了一坨。给聊天接口单独关掉：<code>proxy_buffering off;</code> <code>proxy_cache off;</code>，长回答还应放宽读超时。',
      'faq.q15.a2': '部署页有可直接抄的完整配置。后端本身已下发 <code>X-Accel-Buffering: no</code>，但反向代理上的缓冲仍建议显式关闭。',
      'faq.q16.q': '更新代码 / 改了前端，刷新页面却没变化？',
      'faq.q16.a1': '后端对 <code>/admin</code>、<code>/widget</code>、<code>/embed</code> 已设置 <code>Cache-Control: no-store</code>，正常刷新即可。仍有残留就硬刷新：Mac 按 <code>Cmd+Shift+R</code>，Windows 按 <code>Ctrl+Shift+R</code>。',
      'faq.q16.a2': '嵌入到外部网站的组件记得把引用地址的 <code>?v=1</code> 版本号递增，逼着浏览器和 CDN 拿新文件。',
      'faq.q17.q': 'Python 3.14 装不上某些包 / 依赖装进了错误的环境？',
      'faq.q17.a1': '<code>langchain-text-splitters</code> 在新版本 Python 上装不上不影响运行 —— 切分器有内置实现，不依赖这个包；其余依赖已在 Python 3.14.5 上验证通过。',
      'faq.q17.a2': '多 Python 环境（系统解释器、Homebrew、PyCharm 虚拟环境并存）时，用 <code>python -m pip install -r requirements.txt</code> 而不是裸 <code>pip install</code>，确保装的是当前 <code>python</code> 对应的环境；也可以直接 <code>python run.py --install</code> 让启动脚本自己装。',

      // —— 赞助页
      'donate.qrTitle': '扫码打赏',
      'donate.qrSub': '微信 / 支付宝 / QQ 任选其一，金额随意，完全自愿。',
      'donate.sp.title': '赞助名单',
      'donate.sp.sub': '按时间倒序，感谢每一位支持者。名单由作者手动维护，更新可能略有延迟。',
      'donate.sp.count': '赞助人数',
      'donate.sp.total': '累计金额',
      'donate.sp.latest': '最近一笔',
      'donate.th.name': '昵称',
      'donate.th.amount': '金额',
      'donate.th.email': '邮箱（脱敏）',
      'donate.th.site': '主页',
      'donate.th.date': '日期',
      'donate.more': '展开其余 {n} 位赞助者 ↓',
      'donate.empty': '还没有赞助记录。来做第一位赞助者吧 🎉',
      'donate.reg.title': '赞助后如何留名',
      'donate.reg.sub': '名单是纯静态数据，作者定期手动更新，两种登记方式任选。',
      'donate.reg.r1.title': '转账时备注',
      'donate.reg.r1.desc': '打赏时在转账备注里写上<b>昵称</b>（想留主页或邮箱也可以一并写上）。作者会定期把名单整理进官网；什么都没写的记录会显示为「匿名朋友」。',
      'donate.reg.r2.title': '联系作者手动登记',
      'donate.reg.r2.desc': '忘了备注，或者想确认展示成什么名字、什么顺序，可以加作者好友，发一句「来自官网赞助」即可：',
      'donate.contact.qq': 'QQ',
      'donate.contact.wechat': '微信',
      'donate.privacy': '<b>隐私说明：</b>名单中的邮箱一律脱敏展示（如 <code>z***@qq.com</code>），网站数据文件里同样不存完整邮箱；不想留名的赞助者显示为「匿名朋友」。赞助者主页链接以 <code>rel="sponsored nofollow noopener"</code> 打开，只接受 http/https 地址。',
      'donate.other.title': '不花钱，同样是支持',
      'donate.other.sub': '对开源项目来说，下面这些和打赏一样有价值。',
      'donate.other.star.title': '⭐ 点个 Star',
      'donate.other.star.desc': '让更多人看到这个项目，也是作者持续更新最直接的动力。',
      'donate.other.issue.title': '📝 提 Issue / 建议',
      'donate.other.issue.desc': '报 bug、说体验、想要什么新功能，详细的反馈比赏金更珍贵。',
      'donate.other.share.title': '🔀 贡献代码 / 推荐给朋友',
      'donate.other.share.desc': '欢迎提 PR；或者把它推荐给正在找客服系统的朋友。',

      // —— CTA
      'cta.title': '现在就把它跑起来',
      'cta.desc': '克隆、装依赖、点运行 —— 五分钟后你就有一个能用的智能客服',
      'cta.primary': '免费下载源码',
      'cta.ghost': '提交反馈',

      // —— 页脚
      'foot.product': '产品',
      'foot.docs': '文档',
      'foot.community': '社区',
      'foot.desc': '基于 FastAPI + RAG 的开源智能客服平台。装完点运行，剩下全在网页上配。',
      'foot.link.features': '产品介绍',
      'foot.link.preview': '效果预览',
      'foot.link.start': '快速开始',
      'foot.link.faq': '常见问题',
      'foot.link.readmeZh': '中文说明',
      'foot.link.readmeEn': 'English',
      'foot.link.api': 'API 文档',
      'foot.link.deploy': '部署指南',
      'foot.link.github': 'GitHub 仓库',
      'foot.link.gitee': 'Gitee 镜像（国内）',
      'foot.link.issues': '问题反馈',
      'foot.link.releases': '版本发布',
      'foot.link.donate': '捐赠支持',
      'foot.bot.left': '© <span id="year">2026</span> 智能客服系统 · MIT License · 免费开源可商用',
      'foot.bot.right': 'Built with FastAPI · 前端零依赖',

      // —— 通用
      'action.copy': '复制',
      'action.copied': '✓ 已复制',
      'action.top': '回到顶部',
    },

    en: {
      // —— meta
      'meta.title': 'Intelligent Customer Service · Open-source RAG Platform | Configure everything from the web UI',
      'meta.description': 'Open-source customer service system built on FastAPI + RAG. 15 model providers, dual API protocols, 3 vector databases, drag-and-drop document ingestion, admin login, a four-language UI, and a zero-dependency embeddable widget. MIT licensed, free for commercial use.',
      'meta.keywords': 'customer service,RAG,open source,FastAPI,vector database,knowledge base QA,chatbot,multilingual support',
      'og.title': 'Intelligent Customer Service · Open-source RAG Platform',
      'og.description': 'Install dependencies, hit run, and configure everything from the admin panel. 15 providers, 3 vector DBs, structure-aware chunking, admin login, four-language UI. MIT licensed.',

      // —— nav
      'nav.home': 'Home',
      'nav.features': 'Features',
      'nav.preview': 'Preview',
      'nav.start': 'Get Started',
      'nav.deploy': 'Deployment',
      'nav.faq': 'FAQ',
      'nav.donate': 'Donate',
      'nav.donateBadge': 'Tip',
      'nav.download': 'Free Download',
      'nav.theme': 'Toggle theme',
      'nav.langLabel': 'EN',
      'nav.menu': 'Menu',

      // —— Hero
      'hero.pill': 'MIT Licensed · Free for Commercial Use',
      'hero.title1': 'Configure your AI support bot',
      'hero.title2': 'entirely from the web UI',
      'hero.sub': 'An intelligent customer service system built on <b>FastAPI + RAG</b>. Install dependencies, hit run, and manage models, parameters, and knowledge bases all from the admin panel — <b>no config files, no init scripts, no restarts.</b>',
      'hero.tag1': '15 model providers',
      'hero.tag2': '3 vector databases',
      'hero.tag3': 'Admin login built in',
      'hero.tag4': 'Four-language UI',
      'hero.ctaPrimary': 'Download on GitHub',
      'hero.meta1': 'Python 3.11+',
      'hero.meta2': 'No GPU needed',
      'hero.meta3': '315 automated tests',
      'hero.meta4': 'Bilingual docs',

      // —— stats
      'stat.label1': 'Model provider presets',
      'stat.label2': 'API endpoints',
      'stat.label3': 'Automated tests',
      'stat.label4': 'UI languages',

      // —— features
      'features.tag': 'Features',
      'features.title': 'Production-ready, and easy to hand off',
      'features.sub': 'Most RAG projects force you into "edit config → run scripts → restart". This one moves all of it into the web UI.',
      'features.c1.title': '15 providers, auto-filled on select',
      'features.c1.desc': 'DeepSeek, Qwen, Volcengine, Zhipu, Kimi, Qianfan, OpenAI, Claude, Gemini, Ollama… Select a provider and Base URL + default model auto-fill. Hit 🔄 to fetch the actual models available on your account.',
      'features.c2.title': 'Dual protocol support',
      'features.c2.desc': 'Both OpenAI <code>/chat/completions</code> and Anthropic <code>/messages</code> are supported. Switching protocols automatically updates the endpoint. Both auth header formats are sent for gateway compatibility.',
      'features.c3.title': 'Structure-aware chunking',
      'features.c3.desc': 'Detects chapter markers, Markdown headings, numbered sections, Q&amp;A pairs, and Excel sheets — chunks along semantic boundaries while preserving title context. Retrieval score improved from 0.719 to 0.791 in real-world tests.',
      'features.c4.title': '3 vector databases',
      'features.c4.desc': 'Chroma (local file, zero deployment), Qdrant (production-grade, Rust), and Milvus (zero-install Lite mode). Same interface, switchable from the page.',
      'features.c5.title': 'Flexible answer strategy',
      'features.c5.desc': 'Strict RAG by default — refuses anything outside your docs, every answer traceable to a source. Optionally allow the AI to supplement with its own knowledge.',
      'features.c6.title': 'Zero-dependency widget',
      'features.c6.desc': 'A single vanilla JS file, no build step, no third-party libraries. Built-in Markdown rendering, link detection, file upload, and four-language switching. Drop it into any page and it works.',
      'features.c7.title': 'Resume ingestion from interruptions',
      'features.c7.desc': 'Hits rate limits? It auto-reduces batch size and backs off. Progress is saved — hit "Ingest" again and it picks up where it left off, no wasted quota.',
      'features.c8.title': 'Embed anywhere',
      'features.c8.desc': 'Works on websites, WeChat mini-program <code>web-view</code>, Electron, Tauri, iOS/Android WebView. Three embedding methods, one-click copy.',
      'features.c9.title': 'MIT License',
      'features.c9.desc': 'Completely free and open-source. Commercial use, modification, and closed-source redistribution are all allowed. Code is heavily commented with "why this value" notes to make changes easy.',
      'features.c10.title': 'Admin login built in',
      'features.c10.desc': 'The admin panel requires login. An account is created on first start (<code>admin</code> / <code>123456</code>), valid for 7 days. Config and document endpoints are protected; chat endpoints and the embedded widget stay public for visitors. Changing the password signs out every other device immediately.',
      'features.c11.title': 'Four languages, correct even offline',
      'features.c11.desc': 'Simplified Chinese / Traditional Chinese / Japanese / English, switchable in the admin panel, the widget, and the standalone chat page. The default is picked <b>from the browser timezone — no IP lookup</b>, so air-gapped and intranet deployments still get it right. Switching language changes the AI\'s reply language too.',
      'features.c12.title': 'Update checks that never touch your code',
      'features.c12.desc': 'Compares your version against the latest GitHub Release and shows a red dot with release notes and the upgrade command — <b>detection only, never an automatic pull</b>. Auto-pulling would clobber uncommitted changes, which doesn\'t belong behind a single button.',

      // —— preview
      'preview.tag': 'Screenshots',
      'preview.title': 'Every screen solves a real problem',
      'preview.sub': 'Click a tab to explore',
      'preview.tabs.t9': '🔐 Login',
      'preview.tabs.t10': '📊 Overview',
      'preview.tabs.t1': '🤖 Model Config',
      'preview.tabs.t2': '🔍 RAG Settings',
      'preview.tabs.t3': '🧠 Vector DB',
      'preview.tabs.t8': '📄 Documents',
      'preview.tabs.t4': '💬 Bot Profile',
      'preview.tabs.t11': '👤 Account',
      'preview.tabs.t5': '🪟 Chat Preview',
      'preview.tabs.t6': '🌐 Embed Guide',
      'preview.tabs.t7': '✨ Live Widget',

      'preview.p9.title': 'Log in before you get in',
      'preview.p9.desc': 'Any page under <code>/admin/</code> redirects to the login page first, then sends you back to where you were headed.',
      'preview.p9.i1': 'Default account <code>admin</code> / <code>123456</code>, <strong>created automatically on first start</strong>',
      'preview.p9.i2': 'The login page itself switches between <strong>zh-CN / zh-TW / JA / EN</strong>',
      'preview.p9.i3': 'While the default password is still in use, a <strong>persistent banner</strong> nags you',
      'preview.p9.i4': '<strong>Open-redirect protection</strong>: <code>?next=</code> only accepts in-site paths',

      'preview.p10.title': 'System status at a glance',
      'preview.p10.desc': 'Current model, vector DB, and document count are all above the fold, plus a four-step quick-start guide.',
      'preview.p10.i1': 'Anything unconfigured gets a <strong>yellow banner with a jump link</strong>',
      'preview.p10.i2': 'On first visit, hit <strong>"🚀 One-click Init"</strong> to create tables, directories, and defaults',
      'preview.p10.i3': 'Backend health <strong>self-checks every 15s</strong>; hover to see the full error when offline',
      'preview.p10.i4': 'On desktop the <strong>sidebar and top bar stay fixed</strong> — only the content scrolls',

      'preview.p11.title': 'Account details and password',
      'preview.p11.desc': 'Deliberately <strong>single-account</strong> — no multi-user management. Two cards: profile and password.',
      'preview.p11.i1': 'Username / display name / email. Username is 3–32 chars, no spaces',
      'preview.p11.i2': 'Changing the password <strong>signs out all other devices immediately</strong>; yours stays in',
      'preview.p11.i3': 'Changing the username <strong>kicks nobody</strong> — tokens key off the numeric id',
      'preview.p11.i4': 'Forgot it? Run <code>reset_admin_password.py</code> to reset',

      'preview.p1.title': 'Select a provider, everything fills in',
      'preview.p1.desc': '15 provider presets. Select one and Base URL + default model populate automatically. The protocol dropdown updates to match what the provider actually supports.',
      'preview.p1.i1': 'Fill in your Key and hit <strong>Test Connection</strong> — see a real model reply instantly',
      'preview.p1.i2': 'Hit <strong>🔄</strong> to fetch the actual list of models on your account',
      'preview.p1.i3': 'Embedding model can <strong>reuse</strong> the chat model\'s Key and URL',
      'preview.p1.i4': '<strong>Auto-detects dimensions</strong> and syncs to vector DB config',

      'preview.p2.title': 'Preview chunking before you ingest',
      'preview.p2.desc': 'Top-K, similarity threshold, chunking strategy — all here. The star of the show is the "🔍 Preview Chunking" button.',
      'preview.p2.i1': 'Pick a document or paste text, <strong>see chunks instantly</strong>',
      'preview.p2.i2': 'Shows length distribution and <strong>which section each chunk came from</strong>',
      'preview.p2.i3': 'No real ingestion, <strong>no embedding quota consumed</strong>',
      'preview.p2.i4': 'Answer strategy toggle: strict RAG / allow general knowledge',

      'preview.p3.title': 'Pick one DB, see only its fields',
      'preview.p3.desc': 'Select a vector database and only the relevant parameters appear — no staring at a wall of unrelated settings.',
      'preview.p3.i1': '<strong>Chroma</strong> — local file persistence, zero deployment',
      'preview.p3.i2': '<strong>Qdrant</strong> — Rust-based, production-grade',
      'preview.p3.i3': '<strong>Milvus</strong> — Lite mode with just a <code>.db</code> path, no etcd/minio',
      'preview.p3.i4': 'Dimension mismatch? Page <strong>auto-syncs and fixes</strong> it',

      'preview.p8.title': 'Drop it in, the rest is automatic',
      'preview.p8.desc': 'Supports txt / md / docx / xlsx / pdf, 20MB default per file. Upload once and parsing + ingestion run automatically.',
      'preview.p8.i1': 'Drag-and-drop upload, <strong>real-time ingestion progress</strong> and chunk count',
      'preview.p8.i2': 'Hits rate limits? <strong>Auto back-off and retry</strong>',
      'preview.p8.i3': 'Progress saved on interruption — resume <strong>from where you left off</strong>',
      'preview.p8.i4': 'Only documents marked <strong>Ready</strong> enter retrieval',

      'preview.p4.title': 'Update once, every site gets it',
      'preview.p4.desc': 'Bot name, avatar, greeting, contact info — all configured here.',
      'preview.p4.i1': 'All embedded widgets <strong>auto-read this config</strong> on load',
      'preview.p4.i2': 'No need to update embed code on each site',
      'preview.p4.i3': 'Avatar supports image URLs, <strong>falls back to initials on load failure</strong>',
      'preview.p4.i4': 'Contact info shows in the chat window header',

      'preview.p5.title': 'Test right in the admin panel',
      'preview.p5.desc': 'No need to switch pages — ask questions and verify RAG quality directly in the admin UI.',
      'preview.p5.i1': 'Real widget embedded via iframe — <strong>exactly like production</strong>',
      'preview.p5.i2': 'Full Markdown rendering: <strong>bold, lists, code blocks</strong>',
      'preview.p5.i3': 'Article links are <strong>clickable hyperlinks</strong>',
      'preview.p5.i4': 'SSE streaming output, character by character',

      'preview.p6.title': 'Three ways, one-click copy',
      'preview.p6.desc': 'Whatever your stack, there\'s a way to embed.',
      'preview.p6.i1': '<strong>&lt;script&gt; tag</strong> — two lines, simplest',
      'preview.p6.i2': '<strong>iframe</strong> — fully isolated, no style leakage',
      'preview.p6.i3': '<strong>Mini-program web-view</strong> — WeChat / Alipay / Douyin',
      'preview.p6.i4': 'Domain in code <strong>auto-replaces with your actual URL</strong>',

      'preview.p7.title': 'Here\'s what it looks like on a site',
      'preview.p7.desc': 'A floating button in the corner. Click to open the chat window.',
      'preview.p7.i1': 'Floating button position: <strong>left or right</strong>',
      'preview.p7.i2': 'Customizable theme color, <strong>matches your brand</strong>',
      'preview.p7.i3': 'Upload files <strong>directly in the chat window</strong>',
      'preview.p7.i4': '<strong>Responsive</strong> on desktop, tablet, and mobile',

      // —— start
      'start.tag': 'Get Started',
      'start.title': 'Up and running in 3 steps',
      'start.sub': 'No config file editing required at any step',
      'start.video.sectag': 'Video walkthrough',
      'start.video.secTitle': 'Follow along in 5 minutes',
      'start.video.secSub': 'The full flow — install, configure in the browser, embed on your site.',
      'start.video.source': 'Bilibili · BV1zRYM6VEDJ',
      'start.video.openbili': 'Watch on Bilibili ↗',
      'start.video.hint': 'Click to play · Bilibili video (the third-party player loads only after you click)',
      'start.video.alt': 'Cover frame of the 5-minute intelligent customer service demo video',
      'start.video.play': 'Play the demo video',
      'start.s1.title': 'Install dependencies',
      'start.s1.desc': 'Clone the repo, create a venv, install requirements.',
      'start.s1.note': 'On startup it prints the admin URL — just open it in a browser.',
      'start.s2.title': 'Start the server',
      'start.s2.desc': 'Right-click <code>run.py</code> → Run in PyCharm, or from the command line:',
      'start.s2.note': 'The admin URL is printed on startup — just open it in your browser.',
      'start.s3.title': 'Configure from the web UI',
      'start.s3.desc': 'Visit <code>localhost:8000/admin/</code> and log in with <code>admin</code> / <code>123456</code>',
      'start.s3.note': '<b>No need</b> to edit <code>.env</code> or run <code>init_db.py</code>. The default account is created automatically on first start.',
      'start.step3.l1': '# 1. Top banner → click "One-click Init"',
      'start.step3.l2': '# 2. Model Config → paste Key → Test Connection',
      'start.step3.l3': '# 3. Embedding Model → Reuse Key → Detect Dimensions',
      'start.step3.l4': '# 4. Documents → drag files → auto-ingest',
      'start.step3.l5': '# 5. Chat Preview → ask a question to verify',
      'start.step3.l6': '# 6. Account → change the default password',

      'start.embed.title': '🪟 Embed on your website',
      'start.embed.desc': 'Two lines of code, works on any page.',
      'start.embed.note': 'Bot name, avatar, and greeting <b>don\'t go here</b> — the widget auto-reads them from the admin "Bot Profile" config. <code>?v=1</code> is a cache version number; increment it after updating the widget.',

      'start.env.title': '⚙️ System requirements',
      'start.env.desc': 'Very low barrier — no GPU needed.',
      'start.env.tbl.h1': 'Item',
      'start.env.tbl.h2': 'Requirement',
      'start.env.tbl.r1.k': 'Python',
      'start.env.tbl.r1.v': '3.11+ (verified on 3.14)',
      'start.env.tbl.r2.k': 'Database',
      'start.env.tbl.r2.v': 'SQLite (default, zero config)',
      'start.env.tbl.r3.k': 'Vector DB',
      'start.env.tbl.r3.v': 'Chroma (default, zero deployment)',
      'start.env.tbl.r4.k': 'Model',
      'start.env.tbl.r4.v': 'API Key from any provider',
      'start.env.tbl.r5.k': 'GPU',
      'start.env.tbl.r5.v': '<b>Not needed</b> (inference runs on provider side)',
      'start.env.tbl.r6.k': 'Node.js',
      'start.env.tbl.r6.v': 'Only for frontend self-tests',

      // —— deploy
      'deploy.tag': 'Deployment',
      'deploy.title': 'Deploy to a server',
      'deploy.sub': 'Two approaches, pick one. Full guide in <code>docs/DEPLOYMENT.md</code>',
      'deploy.d1.title': '🐳 Docker Compose',
      'deploy.d1.desc': 'Environment isolation, one command to start/stop, easy migration.',
      'deploy.d2.title': '🔧 systemd + Nginx',
      'deploy.d2.desc': 'No Docker, run directly on the host.',

      'deploy.pitfalls.title': '⚠️ Three things you must know',
      'deploy.pitfalls.desc': 'These are the most common deployment pitfalls.',
      'deploy.pitfalls.tbl.h1': 'Issue',
      'deploy.pitfalls.tbl.h2': 'Explanation',
      'deploy.pitfalls.r1.k': 'First thing on launch: change the default password',
      'deploy.pitfalls.r1.v': 'The admin panel <b>does have login</b>, but the default account <code>admin</code> / <code>123456</code> is public knowledge. Leaving it unchanged and exposed means anyone can read your API Key config. Also replace <code>APP_SECRET_KEY</code> with a random value — it signs the login tokens. Bind the app to <code>127.0.0.1:8000</code> and let only Nginx face the internet.',
      'deploy.pitfalls.r2.k': 'SSE requires buffering off',
      'deploy.pitfalls.r2.v': 'With buffering on, replies won\'t stream word-by-word — they\'ll pop out all at once when done, and long answers may timeout and disconnect.',
      'deploy.pitfalls.r3.k': 'iframe needs enough space',
      'deploy.pitfalls.r3.v': 'Requires <code>400 × 636</code> with <code>background: transparent</code>. Too small and the panel gets clipped; not transparent and you\'ll see a white background.',

      'deploy.nginxComment': 'Key Nginx config: SSE streaming requires proxy buffering off',
      'deploy.ingestComment': 'Document ingestion is slow — increase the timeout',

      'deploy.securityNote': '<b>Security checklist:</b> change the default admin password <code>admin</code>/<code>123456</code> · change <code>APP_SECRET_KEY</code> (it signs login tokens) · keep <code>AUTH_ENABLED=true</code> · set <code>APP_DEBUG=false</code> · restrict <code>CORS_ORIGINS</code> to your domains · enable HTTPS · don\'t run as root · rate-limit the chat endpoint · back up <code>backend/data/</code> regularly (it <b>stores your API Key</b> — already excluded by <code>.gitignore</code>)',

      'deploy.btn.full': '📖 Full deployment guide',
      'deploy.btn.api': '📡 API reference',
      'deploy.btn.embed': '🌐 Embedding guide',

      // —— FAQ
      'faq.tag': 'FAQ',
      'faq.title': 'Questions you might have',
      'faq.q1.q': 'Is it really free? Can I use it commercially?',
      'faq.q1.a1': 'Yes. MIT license — commercial use, modification, and closed-source redistribution are all allowed. No payment or attribution required (just keep the LICENSE file).',
      'faq.q1.a2': 'The only cost is <b>your model provider\'s API fees</b>, billed directly by the provider. This project charges nothing and acts as no middleman.',
      'faq.q2.q': 'Can it run without a GPU? What server specs do I need?',
      'faq.q2.a1': '<b>No GPU needed</b> — model inference happens on the provider side. Your machine only does retrieval and orchestration.',
      'faq.q2.a2': 'For small scale (&lt;10K chunks), 2 vCPU + 2GB RAM is enough; medium scale suggests 2 vCPU + 4GB. Note that vectors take more space than you might think: 12,596 chunks at 2048 dims take about 163MB in Chroma.',
      'faq.q3.q': 'What document formats are supported? How well does it work with Chinese?',
      'faq.q3.a1': 'Supports <code>txt</code> / <code>md</code> / <code>docx</code> / <code>xlsx</code> / <code>pdf</code>. Default 20MB per file.',
      'faq.q3.a2': 'The chunker is <b>specifically tuned for Chinese</b>: detects chapter markers, numbered sections, Chinese punctuation boundaries, and keeps Q&amp;A pairs intact. The similarity threshold is also calibrated against real Chinese embedding score distributions.',
      'faq.q4.q': 'Everything returns "No relevant information in the knowledge base" — what do I do?',
      'faq.q4.a1': 'Check in order: ① document status is <b>Ready</b> and chunk count &gt; 0; ② lower the <b>similarity threshold</b> (default 0.5); ③ use "Preview Chunking" to confirm documents are being chunked reasonably.',
      'faq.q4.a2': 'If you want questions outside your docs to still get answers, turn on the <b>general knowledge</b> toggle in RAG Settings.',
      'faq.q5.q': 'Ingestion is slow or keeps failing?',
      'faq.q5.a1': 'Most likely your embedding provider has rate limits (Volcengine, for example, accumulates quota over long periods).',
      'faq.q5.a2': 'The project has <b>resume-on-interrupt</b>: progress is saved, and the next "Ingest" picks up where it left off — completed chunks don\'t waste quota twice. For large knowledge bases, run <code>scripts/ingest_retry.py</code> in the background.',
      'faq.q6.q': 'Does the admin panel have login? Is it safe to deploy?',
      'faq.q6.a1': '<b>Yes, login is built in.</b> Any page under <code>/admin/</code> redirects to the login page first. The default account <code>admin</code> / <code>123456</code> is created on first start and sessions last 7 days. All config and document endpoints require an admin token; the chat endpoints and the embedded widget stay public — otherwise a widget embedded on someone else\'s site could never work.',
      'faq.q6.a2': 'But the <b>default password must be changed</b> — that\'s the first thing to do on launch, along with setting <code>APP_SECRET_KEY</code> to a random value. For an extra layer, the deployment doc offers SSH port forwarding, an IP allowlist, or Basic auth. Also note that API Keys are currently base64-obfuscated, <b>not encrypted</b> — use KMS / Vault in production.',
      'faq.q7.q': 'Can I use just one provider? Am I locked in?',
      'faq.q7.a1': 'No lock-in. The 15 presets just save you from looking up URLs — switch anytime from the page.',
      'faq.q7.a2': 'There are also two <b>custom slots</b>: any service compatible with OpenAI or Anthropic interfaces works — self-hosted vLLM, one-api, LiteLLM, local Ollama models, all good.',
      'faq.q8.q': 'Can it embed in WeChat mini-programs?',
      'faq.q8.a1': 'Yes, via the mini-program <code>web-view</code> component. <code>docs/EMBED_GUIDE.md</code> covers WeChat / Alipay / Douyin, plus Electron, Tauri, and iOS/Android WebView integration.',
      'faq.q8.a2': 'Note: you\'ll need to add your domain to the <b>business domain whitelist</b> in the mini-program admin console.',
      'faq.q9.q': 'Is the UI multilingual? Does it pick the right language offline?',
      'faq.q9.a1': 'It supports <b>Simplified Chinese / Traditional Chinese / Japanese / English</b> across the admin panel, the chat widget, and the standalone chat page. The choice is stored in <code>localStorage</code> under a key shared by the panel and the widget.',
      'faq.q9.a2': 'The default language comes from the <b>browser timezone first, language preference second — never an IP lookup</b>. On an intranet the client address is just <code>10.x</code> / <code>192.168.x</code> and carries no region info, and an offline box can\'t reach any IP database anyway, so air-gapped deployments still get it right. Switching language also switches the AI\'s reply language: the knowledge base stays Chinese and the retrieval logic is untouched — only a short "answer in this language" instruction is appended, written in the target language itself.',

      // —— donate
      'donate.tag': 'Donate',
      'donate.title': 'Buy the author a coffee',
      'donate.desc': 'This project is free and open-source. If it saved you time, consider a tip — completely optional.',
      'donate.pay.wechat': '💬 WeChat',
      'donate.pay.alipay': '🅰 Alipay',
      'donate.pay.qq': '🐧 QQ',
      'donate.hint.wechat': 'Scan with WeChat',
      'donate.hint.alipay': 'Scan with Alipay',
      'donate.hint.qq': 'Scan with QQ',
      'donate.note': '<b>Tipping is completely optional.</b> Starring the repo ⭐, filing an issue, or recommending it to someone who needs it — all are equally valuable support for an open-source project.',

      // —— per-page meta (body[data-page] namespace, falls back to site default)
      'meta.title.features': 'Features · 15 Model Providers, 3 Vector DBs, One-click Rebuild | Intelligent Customer Service',
      'meta.description.features': '15 provider presets (Volcengine monthly plan vs. pay-as-you-go listed separately), OpenAI & Anthropic protocols, Chroma/Qdrant/Milvus, structure-aware chunking (0.719→0.791), one-click vector store rebuild when switching embedding models, strict RAG answer strategy.',
      'meta.keywords.features': 'model providers,Volcengine,ark-code-latest,Chroma,Qdrant,Milvus,structure-aware chunking,RAG strategy,reindex vector store,dimension lock',
      'meta.title.preview': 'Screenshots · 11 Admin Panel Views | Intelligent Customer Service',
      'meta.description.preview': 'Login, system overview, model config, RAG settings, vector DB, documents, bot profile, chat preview, embed guide, and the live widget — every screen explained with a screenshot.',
      'meta.title.quickstart': 'Quick Start · Up and Running in 3 Steps, No Config Files | Intelligent Customer Service',
      'meta.description.quickstart': 'Includes a 5-minute video walkthrough. Clone, install dependencies, run python run.py, open the admin panel and click one-click init. Supports --port/--host/--no-reload/--open/--install flags, with website embed code and requirements.',
      'meta.title.deploy': 'Deployment · Docker Compose and systemd+Nginx Guides | Intelligent Customer Service',
      'meta.description.deploy': 'Two deployment options: Docker Compose or systemd+Nginx. Three must-know pitfalls: SSE needs proxy_buffering off, change the default password first, iframe sizing. Includes a full security checklist and Nginx config.',
      'meta.title.faq': 'FAQ · Commercial Use, API Keys, Vector Rebuild, Volcengine 401, SSE | Intelligent Customer Service',
      'meta.description.faq': '17 frequently asked questions: commercial use, server specs, document formats, password reset, running without an API key, dimension mismatch 2048/1024, Volcengine 401 plan selection, 429 rate limits, SSE streaming, hard refresh, Python 3.14.',
      'meta.title.donate': 'Donate · Buy the Author a Coffee | Intelligent Customer Service',
      'meta.description.donate': 'This project is free and open-source. If it saved you time, tip via WeChat / Alipay / QQ — or just star the repo and file issues. The public sponsor list always shows masked emails.',

      // —— breadcrumbs (current-page name reuses the nav.* keys)
      'crumb.home': 'Home',

      // —— homepage section teasers
      'home.allFeatures': 'See all 13 features →',
      'home.previewTease.title': '11 screens, each solving a real problem',
      'home.previewTease.desc': 'Model config, RAG settings, vector DB, documents, chat preview, embed guide — switch tabs to explore.',
      'home.previewLink': 'See all 11 screenshots →',
      'home.startTease.title': 'Up and running in 3 steps, no config files touched',
      'home.startTease.desc': 'Install, hit run, configure the model and knowledge base in the browser — five minutes.',
      'home.startLink': 'See the full quick start →',

      // —— friend links (homepage bottom; section hidden when there are no visible records)
      'friends.tag': 'Friends',
      'friends.title': 'Friends worth a visit',
      'friends.sub': 'Sites and projects worth checking out, listed in the order they joined. Want to exchange links? Contact the author.',

      // —— features page: 13th card + detailed sections
      'features.c13.title': '♻️ Switch embedding models with a one-click rebuild',
      'features.c13.desc': 'A vector collection is bound for life to the embedding model it was built with: different dimensions fail with <code>dimension of 2048, got 1024</code>, and same-dimension models silently turn retrieval into noise. After "Test &amp; Detect Dimensions" finds an incompatibility, a confirmation dialog kicks off a <b>background pipeline: drop the collection, recreate it, re-embed every document</b> — with live progress, rate-limit back-off, and resume support.',

      'features.providers.tag': 'Model providers',
      'features.providers.title': '15 presets, with the two Volcengine products listed separately',
      'features.providers.sub': 'Select a provider and the Base URL + default model auto-fill; hit 🔄 to fetch the actual models available on your account.',
      'features.providers.hName': 'Provider',
      'features.providers.hProto': 'Protocol',
      'features.providers.hNote': 'Notes',
      'features.proto.openai': 'OpenAI-compatible',
      'features.proto.anthropic': 'Anthropic native',
      'features.proto.both': 'Both protocols',
      'features.providers.p1.name': 'DeepSeek',
      'features.providers.p1.note': 'Great price/performance',
      'features.providers.p2.name': 'Alibaba Cloud · Qwen / Model Studio (Bailian)',
      'features.providers.p2.note': 'Shared DashScope compatibility endpoint',
      'features.providers.p3.name': 'Volcengine Ark · <b>Monthly Plan</b>',
      'features.providers.p3.note': '<code>/api/plan/v3</code> (OpenAI) &amp; <code>/api/plan/v1</code> (Anthropic); model is always <code>ark-code-latest</code>',
      'features.providers.p4.name': 'Volcengine Ark · <b>Doubao</b> (pay-as-you-go)',
      'features.providers.p4.note': '<code>/api/v3</code>',
      'features.providers.p5.name': 'Zhipu GLM',
      'features.providers.p5.note': '—',
      'features.providers.p6.name': 'Kimi (Moonshot AI)',
      'features.providers.p6.note': '—',
      'features.providers.p7.name': 'Baidu Qianfan (ERNIE)',
      'features.providers.p7.note': 'v2 endpoint',
      'features.providers.p8.name': 'OpenAI',
      'features.providers.p8.note': 'Requires a proxy in mainland China',
      'features.providers.p9.name': 'Anthropic Claude',
      'features.providers.p9.note': 'Official Messages protocol',
      'features.providers.p10.name': 'Shengsuan Cloud (model router)',
      'features.providers.p10.note': 'One key, many models behind a router',
      'features.providers.p11.name': 'Youyun Compute ⚠',
      'features.providers.p11.note': 'Preset values unverified — check yourself',
      'features.providers.p12.name': 'Google Gemini ⚠',
      'features.providers.p12.note': 'Via an OpenAI-compatible endpoint',
      'features.providers.p13.name': 'Ollama (local) ⚠',
      'features.providers.p13.note': '<code>localhost:11434</code>, any dummy Key works',
      'features.providers.p14.name': 'Custom · OpenAI protocol',
      'features.providers.p14.note': 'vLLM / one-api / LiteLLM / your own gateway',
      'features.providers.p15.name': 'Custom · Anthropic protocol',
      'features.providers.p15.note': 'Any Anthropic-compatible layer',
      'features.providers.unverified': 'The <b>⚠ marker</b> means the preset URL/model values have not been verified end-to-end; the UI shows an amber hint. Check the provider\'s docs or hit 🔄 to fetch the real model list. Everything else is verified working.',

      'features.volc.title': '⚠️ Volcengine users: don\'t mix up the two billing products',
      'features.volc.sub': 'ARK sells two differently-billed products with incompatible Base URLs — <b>using the wrong one incurs extra charges</b>.',
      'features.volc.hSituation': 'Your situation',
      'features.volc.hChoice': 'Choose',
      'features.volc.hUrl': 'Base URL',
      'features.volc.r1.k': 'You bought the <b>Coding Plan subscription</b>',
      'features.volc.r1.v': 'Volcengine Ark · Monthly Plan',
      'features.volc.r1.u': '<code>/api/plan/v3</code> (OpenAI) or <code>/api/plan/v1</code> (Anthropic)',
      'features.volc.r2.k': '<b>Pay-as-you-go</b>',
      'features.volc.r2.v': 'Volcengine Ark · Doubao',
      'features.volc.r2.u': '<code>/api/v3</code>',
      'features.volc.footer': 'For the monthly plan the model name is always <code>ark-code-latest</code>; the actual underlying model is chosen in the Volcengine console. A 401 almost always means this was picked wrong.',

      'features.vectors.tag': 'Vector databases',
      'features.vectors.title': 'Three vector databases, one switcher',
      'features.vectors.sub': 'Switch from the page and only the relevant parameters appear. <b>Switching vector DB requires a backend restart and re-ingestion</b> (vectors aren\'t migrated between databases); merely switching embedding models needs no manual drop — see one-click rebuild below.',
      'features.vectors.hType': 'Type',
      'features.vectors.hDesc': 'Notes',
      'features.vectors.hExtra': 'Extra service needed?',
      'features.vectors.r1.k': '<b>Chroma</b> (default)',
      'features.vectors.r1.v': 'Local-file persistence in <code>./data/chroma_db</code>',
      'features.vectors.r1.e': '❌ Works out of the box',
      'features.vectors.r2.k': '<b>Qdrant</b>',
      'features.vectors.r2.v': 'Rust-based, production-grade',
      'features.vectors.r2.e': '✅ <code>docker compose up -d qdrant</code>',
      'features.vectors.r3.k': '<b>Milvus</b>',
      'features.vectors.r3.v': 'Enterprise-grade; a <code>.db</code> path runs <b>Milvus Lite</b> (zero install), <code>http://host:19530</code> connects to a server, Zilliz Cloud also supported',
      'features.vectors.r3.e': 'Depends on the mode',

      'features.reindex.tag': 'One-click rebuild',
      'features.reindex.title': 'Switching embedding models? Rebuild the vector store in one click',
      'features.reindex.sub': 'A vector collection is bound for life to the embedding model it was created with — old vectors can\'t be reused after a switch:',
      'features.reindex.p1': '<b>Different dimensions</b> (e.g. a 2048-dim multimodal model → a 1024-dim <code>text-embedding</code>): new vectors are rejected outright with <code>Collection expecting embedding with dimension of 2048, got 1024</code>. <b>Deleting every document doesn\'t help</b> — an empty collection still holds the old dimension lock.',
      'features.reindex.p2': '<b>Same dimensions, different model</b>: no error, but the two vector spaces are incompatible — retrieval silently degrades into noise.',
      'features.reindex.stepsTitle': 'The fix — wipe the collection and re-embed all documents — is a one-click operation in the UI',
      'features.reindex.s1': 'On the Model Config page, pick the new embedding model and hit <b>Test &amp; Detect Dimensions</b>',
      'features.reindex.s2': 'If incompatibility is detected, a <b>confirmation dialog</b> shows: old → new model, both dimensions, affected document count, and the API quota it will consume — nothing starts until you confirm',
      'features.reindex.s3': 'A background pipeline runs: <b>probe embedding</b> (a bad Key fails before any data is touched) → drop &amp; recreate the collection at the detected dimension → reset document rows → re-parse/chunk/embed every file, with live progress',
      'features.reindex.dpTitle': 'Design details',
      'features.reindex.hPoint': 'Design point',
      'features.reindex.hBehavior': 'Behavior',
      'features.reindex.dp1.k': 'Confirm dialog, never fully automatic',
      'features.reindex.dp1.v': 'People hit "test connection" just to try a model; full automation could burn quota on a 9,000-chunk knowledge base before you\'ve decided',
      'features.reindex.dp2.k': 'Rate-limit back-off',
      'features.reindex.dp2.v': '429 / rate limit / timeout auto-waits and retries (from 60s, up to 4×); deterministic errors like bad files or dead Keys fail fast with filenames listed',
      'features.reindex.dp3.k': 'Resumable',
      'features.reindex.dp3.v': 'Batches of 50 chunks; after an interruption or restart, finished documents and chunks are never re-embedded — no double quota spend',
      'features.reindex.dp4.k': 'Model signature',
      'features.reindex.dp4.v': 'The config records the <code>{provider, model, base_url, dim}</code> the store was built with; merely rotating the API Key never triggers a rebuild',
      'features.reindex.dp5.k': 'Empty-collection dimension-lock detection',
      'features.reindex.dp5.v': 'Reads the locked dimension straight from the existing collection, so "I deleted all documents but the empty collection still throws a dimension error" is explained right on the page',

      'features.chunk.tag': 'Smart chunking',
      'features.chunk.title': 'Structure-aware chunking: retrieval score 0.719 → 0.791',
      'features.chunk.sub': 'The default strategy. Instead of hard cuts by character count, it chunks along semantic boundaries and preserves title context. Example: a 595-character sample knowledge base.',
      'features.chunk.hCol': '',
      'features.chunk.hFixed': 'Fixed window',
      'features.chunk.hSmart': 'Structure-aware',
      'features.chunk.r1.k': 'Chunk count',
      'features.chunk.r1.fixed': '2',
      'features.chunk.r1.smart': '<b>6</b>',
      'features.chunk.r2.k': 'Problem',
      'features.chunk.r2.fixed': 'Four chapters merged into one chunk; the other starts mid-Q3, losing chapter context',
      'features.chunk.r2.smart': 'Each chapter is its own chunk, titles fully preserved',
      'features.chunk.r3.k': 'Top-1 score for "warranty period"',
      'features.chunk.r3.fixed': '0.719',
      'features.chunk.r3.smart': '<b>0.791</b>',
      'features.chunk.structs': '<b>Recognized structures</b>: <code>【Chapter】</code> markers · Markdown <code>#</code>–<code>######</code> (with hierarchy) · <code>Chapter X</code> · <code>Q:/A:</code> pairs · <code>## Sheet:</code> (Excel) · <code>## Page N</code> (PDF). Numbered lists like "1. The warranty period is 12 months." are not mistaken for headings.',
      'features.chunk.uiTitle': 'Tune it on the page (RAG Settings → Text Chunking)',
      'features.chunk.ui1': '<b>Chunking strategy</b> — structure-aware / fixed window',
      'features.chunk.ui2': '<b>Title-prefix toggle</b> — when a long chapter is split, every chunk carries a <code>[Specs]</code> prefix',
      'features.chunk.ui3': '<b>🔍 Preview Chunking</b> — see chunk count, length distribution, and section ownership instantly, without ingesting or spending embedding quota',
      'features.chunk.thresholdTitle': 'Why a second relevance line at 0.76 is needed',
      'features.chunk.thresholdBody': 'With Chinese embeddings, even completely unrelated content scores around <b>0.65</b>; meanwhile <code>similarity_threshold</code> must stay low (0.5), or short queries like "login page" retrieve nothing. Measured on this project\'s knowledge base: in-scope questions score 0.813–0.905, out-of-scope ones 0.649–0.711, a +0.102 gap — so <code>relevance_threshold = 0.76</code> separates "something was retrieved" from "the answer was retrieved".',

      'features.strategy.tag': 'Answer strategy',
      'features.strategy.title': 'Strict RAG, or allow general knowledge',
      'features.strategy.sub': 'The "RAG Settings → Answer Strategy" toggle, <b>off</b> by default (strict RAG).',
      'features.strategy.hItem': '',
      'features.strategy.hOff': 'Off (default)',
      'features.strategy.hOn': 'On',
      'features.strategy.r1.k': 'Knowledge base <b>has</b> relevant content',
      'features.strategy.r1.off': 'Answers from the docs',
      'features.strategy.r1.on': 'Answers from the docs, supplements when they fall short',
      'features.strategy.r2.k': 'Knowledge base <b>lacks</b> relevant content',
      'features.strategy.r2.off': '"Sorry, there is no relevant information in the knowledge base."',
      'features.strategy.r2.on': 'Answers from the model\'s own knowledge',
      'features.strategy.r3.k': 'Traceability',
      'features.strategy.r3.off': '✅ Every sentence traces back to your docs',
      'features.strategy.r3.on': '❌ Users can\'t tell which line came from the docs',
      'features.strategy.r4.k': 'Best for',
      'features.strategy.r4.off': 'Prices, policies, promises — anything that can\'t be wrong',
      'features.strategy.r4.on': 'General Q&amp;A and technical advice',
      'features.strategy.example': '<b>Real test (asking "height of Mount Everest")</b>: off → a polite refusal because the docs don\'t cover it; on → "8,848.86 m, announced jointly by China and Nepal in December 2020". <b>In-scope questions are unaffected when on</b> — content the docs have is still answered from them first.',

      // —— quick start: CLI flags & install troubleshooting
      'start.cli.tag': 'CLI flags',
      'start.cli.title': 'run.py command-line flags',
      'start.cli.sub': 'Change the port, open the LAN, or disable reload — no config file edits.',
      'start.cli.hFlag': 'Flag',
      'start.cli.hMeaning': 'Effect',
      'start.cli.r1.k': '<code>--port 9000</code>',
      'start.cli.r1.v': 'Use a different port (default 8000)',
      'start.cli.r2.k': '<code>--host 0.0.0.0</code>',
      'start.cli.r2.v': 'Allow access from other LAN devices (localhost only by default)',
      'start.cli.r3.k': '<code>--no-reload</code>',
      'start.cli.r3.v': 'Disable hot reload — recommended for deployment',
      'start.cli.r4.k': '<code>--open</code>',
      'start.cli.r4.v': 'Open the admin panel in a browser on startup',
      'start.cli.r5.k': '<code>--install</code>',
      'start.cli.r5.v': 'Auto-install missing dependencies',
      'start.cli.uvicorn': 'Standard uvicorn works too: <code>uvicorn src.main:app --reload --port 8000</code>',
      'start.trouble.title': 'Dependency install fails / multiple Python environments?',
      'start.trouble.body': 'Make sure packages land in the interpreter that runs the project: <code>/path/to/venv/bin/python -m pip install -r requirements.txt</code> is the safest form; PyCharm users should check the interpreter in their Run Configuration. On Python 3.14, a failing <code>langchain-text-splitters</code> install is harmless — the chunker has a built-in implementation and doesn\'t need it; everything else is verified on 3.14.',

      // —— deploy page extras
      'deploy.d1.note': 'The repo ships a <code>docker-compose.yml</code> — MySQL / Redis / Qdrant / Milvus start on demand.',
      'deploy.d2.note': 'Simplest for a single cloud server: systemd supervises the process, Nginx handles the reverse proxy and HTTPS.',
      'deploy.docs.title': 'Keep reading in the repo docs',
      'deploy.docs.sub': 'The full deployment guide, API reference, and embed guide live in the repo\'s <code>docs/</code> directory.',

      // —— FAQ additions (q10 ~ q17)
      'faq.q10.q': 'I forgot the admin password — what now?',
      'faq.q10.a1': 'Run the reset script from the <code>backend/</code> directory: <code>python -m scripts.reset_admin_password</code>, then enter the new password when prompted (input is hidden).',
      'faq.q10.a2': 'Non-interactive reset is available too: <code>python -m scripts.reset_admin_password --username admin --password NEW_PASSWORD</code>; add <code>--list</code> to see existing accounts. After a reset every device is signed out and must log in again.',
      'faq.q11.q': 'Can I run it before I have any API key?',
      'faq.q11.a1': 'Yes. The server starts normally and every non-model feature (admin panel, document management, embed code) works; model-calling endpoints return explicit <code>llm_error</code> / <code>embedding_error</code> responses, so you can wire up the frontend first and paste the key later.',
      'faq.q11.a2': 'Or start with a <b>local Ollama model</b>: <code>localhost:11434</code>, any dummy key, zero cost.',
      'faq.q12.q': 'Ingestion fails with "dimension of 2048, got 1024" — what is that?',
      'faq.q12.a1': 'You switched embedding models while the old collection still holds the old dimension lock. Deleting documents or restarting the service doesn\'t clear it — an empty collection keeps the lock, so the store must be rebuilt.',
      'faq.q12.a2': 'On the Model Config page hit <b>Test &amp; Detect Dimensions</b>; the banner states the locked vs. current dimensions, and after confirming the <b>one-click rebuild</b> drops the collection, recreates it, and re-embeds every document. Even when old and new models happen to have the same dimension, a rebuild is still mandatory — different vector spaces mean retrieval silently turns into noise.',
      'faq.q13.q': 'Volcengine returns 401?',
      'faq.q13.a1': 'Nine times out of ten it\'s the product selection. The monthly plan and pay-as-you-go use different Base URLs: the plan uses <code>/api/plan/v3</code> (OpenAI) or <code>/api/plan/v1</code> (Anthropic); pay-as-you-go (Doubao) uses <code>/api/v3</code>.',
      'faq.q13.a2': 'With the monthly plan the model name must be exactly <code>ark-code-latest</code> — which underlying model it routes to is chosen in the Volcengine console. Picking the wrong endpoint doesn\'t just fail, it can incur extra charges.',
      'faq.q14.q': 'Chat returns 429?',
      'faq.q14.a1': '429 is provider-side rate limiting. The chat endpoint has built-in retries (a 45-second budget with exponential back-off), so you\'ll rarely see it in normal use.',
      'faq.q14.a2': 'Rapid-fire questions that still hit it mean your account quota is exhausted for the period — wait a while or switch to a model with a higher quota. Ingestion 429s are handled by the resume mechanism; for large knowledge bases run <code>scripts/ingest_retry.py --cooldown 60</code> in the background.',
      'faq.q15.q': 'SSE replies behind Nginx appear all at once / get cut off?',
      'faq.q15.a1': 'Nginx buffers upstream responses by default, so streamed tokens get bundled. Disable buffering for the chat location: <code>proxy_buffering off;</code> <code>proxy_cache off;</code>, and raise the read timeout for long answers.',
      'faq.q15.a2': 'The deployment page has a ready-to-paste config. The backend already sends <code>X-Accel-Buffering: no</code>, but explicitly disabling buffering on the proxy is still recommended.',
      'faq.q16.q': 'I updated the code / frontend but refreshing shows no change?',
      'faq.q16.a1': 'The backend already sends <code>Cache-Control: no-store</code> for <code>/admin</code>, <code>/widget</code>, and <code>/embed</code>, so a normal refresh should suffice. If anything lingers, hard-refresh: <code>Cmd+Shift+R</code> on Mac, <code>Ctrl+Shift+R</code> on Windows.',
      'faq.q16.a2': 'For widgets embedded on external sites, bump the <code>?v=1</code> version number in the script URL so browsers and CDNs fetch the new file.',
      'faq.q17.q': 'Some packages won\'t install on Python 3.14 / dependencies land in the wrong environment?',
      'faq.q17.a1': 'A failing <code>langchain-text-splitters</code> install on new Python versions is harmless — the chunker has a built-in implementation and doesn\'t depend on that package; everything else is verified on Python 3.14.5.',
      'faq.q17.a2': 'With multiple Pythons around (system, Homebrew, PyCharm venvs), use <code>python -m pip install -r requirements.txt</code> instead of bare <code>pip install</code> so packages go into the environment behind that exact <code>python</code>; or just run <code>python run.py --install</code> and let the launcher handle it.',

      // —— donate page
      'donate.qrTitle': 'Scan to tip',
      'donate.qrSub': 'WeChat / Alipay / QQ — pick whichever you like, any amount, completely optional.',
      'donate.sp.title': 'Sponsors',
      'donate.sp.sub': 'Newest first. Thank you to every supporter. The list is maintained by hand, so updates may lag a little.',
      'donate.sp.count': 'Supporters',
      'donate.sp.total': 'Total',
      'donate.sp.latest': 'Latest',
      'donate.th.name': 'Name',
      'donate.th.amount': 'Amount',
      'donate.th.email': 'Email (masked)',
      'donate.th.site': 'Website',
      'donate.th.date': 'Date',
      'donate.more': 'Show {n} more supporters ↓',
      'donate.empty': 'No sponsors yet — be the first! 🎉',
      'donate.reg.title': 'How to get listed after tipping',
      'donate.reg.sub': 'The list is static data updated by the author regularly. Two ways to register.',
      'donate.reg.r1.title': 'Add a transfer note',
      'donate.reg.r1.desc': 'When tipping, put your <b>nickname</b> in the transfer note (a homepage URL or email is welcome too). The author folds new entries into the site regularly; transfers without a note are listed as "Anonymous friend".',
      'donate.reg.r2.title': 'Contact the author directly',
      'donate.reg.r2.desc': 'Forgot the note, or want to confirm how your entry should look? Add the author and mention "sponsorship via the official site":',
      'donate.contact.qq': 'QQ',
      'donate.contact.wechat': 'WeChat',
      'donate.privacy': '<b>Privacy note:</b> emails in the list are always masked (e.g. <code>z***@qq.com</code>) — the full address is never stored in the site\'s data files; supporters who prefer no name are shown as "Anonymous friend". Sponsor websites open with <code>rel="sponsored nofollow noopener"</code>, and only http/https URLs are accepted.',
      'donate.other.title': 'Free ways to support',
      'donate.other.sub': 'For an open-source project, these are just as valuable as money.',
      'donate.other.star.title': '⭐ Star the repo',
      'donate.other.star.desc': 'Helps more people find the project and is the most direct fuel for continued work.',
      'donate.other.issue.title': '📝 File an issue / idea',
      'donate.other.issue.desc': 'Bug reports, UX feedback, feature requests — a detailed report is worth more than a bounty.',
      'donate.other.share.title': '🔀 Contribute code / spread the word',
      'donate.other.share.desc': 'Pull requests welcome; or recommend it to someone hunting for a customer-service system.',

      // —— CTA
      'cta.title': 'Get it running today',
      'cta.desc': 'Clone, install, hit run — you\'ll have a working AI customer service bot in 5 minutes',
      'cta.primary': 'Download source code',
      'cta.ghost': 'Give feedback',

      // —— footer
      'foot.product': 'Product',
      'foot.docs': 'Docs',
      'foot.community': 'Community',
      'foot.desc': 'Open-source AI customer service platform built on FastAPI + RAG. Hit run, configure everything from the web UI.',
      'foot.link.features': 'Features',
      'foot.link.preview': 'Preview',
      'foot.link.start': 'Get Started',
      'foot.link.faq': 'FAQ',
      'foot.link.readmeZh': '中文说明 (Chinese)',
      'foot.link.readmeEn': 'English README',
      'foot.link.api': 'API Reference',
      'foot.link.deploy': 'Deployment Guide',
      'foot.link.github': 'GitHub Repository',
      'foot.link.gitee': 'Gitee Mirror (China)',
      'foot.link.issues': 'Report Issues',
      'foot.link.releases': 'Releases',
      'foot.link.donate': 'Donate',
      'foot.bot.left': '© <span id="year">2026</span> Intelligent Customer Service · MIT License · Free for commercial use',
      'foot.bot.right': 'Built with FastAPI · Zero frontend dependencies',

      // —— generic
      'action.copy': 'Copy',
      'action.copied': '✓ Copied',
      'action.top': 'Back to top',
    },
  };

  /* ─── 应用翻译 ──────────────────────────────────────────── */
  function applyLang(lang) {
    const dict = DICT[lang] || DICT.zh;

    // <html lang>
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';

    // meta tags —— 每页在 <body data-page="xxx"> 声明命名空间，
    // 子页面文案查 meta.title.xxx，查不到再回退到全站默认的 meta.title。
    const page = (document.body && document.body.dataset.page) || '';
    const pick = (base) => {
      if (page && dict[base + '.' + page] != null) return dict[base + '.' + page];
      return dict[base];
    };
    const setMeta = (selector, attr, value) => {
      const el = document.querySelector(selector);
      if (el && value != null) el.setAttribute(attr, value);
    };
    const metaTitle = pick('meta.title');
    const titleEl = document.querySelector('title');
    if (titleEl && metaTitle != null) titleEl.textContent = metaTitle;
    setMeta('meta[name="description"]', 'content', pick('meta.description'));
    setMeta('meta[name="keywords"]', 'content', pick('meta.keywords'));
    setMeta('meta[property="og:title"]', 'content', pick('og.title'));
    setMeta('meta[property="og:description"]', 'content', pick('og.description'));
    setMeta('meta[name="theme-color"]', 'content', pick('meta.themeColor'));

    // data-i18n 元素
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const text = dict[key];
      if (text == null) return;
      // 带 HTML 的用 innerHTML，纯文本的也安全（翻译内容是我们自己写的）
      el.innerHTML = text;
    });

    // data-i18n-<属性>：翻译到 HTML 属性（alt / aria-label / title / placeholder…），
    // 值必须是纯文本，不能带 HTML
    document.querySelectorAll('[data-i18n-alt],[data-i18n-aria-label],[data-i18n-title],[data-i18n-placeholder]')
      .forEach((el) => {
        ['alt', 'aria-label', 'title', 'placeholder'].forEach((attr) => {
          const key = el.getAttribute('data-i18n-' + attr);
          if (!key) return;
          const text = dict[key];
          if (text != null) el.setAttribute(attr, String(text));
        });
      });

    // lang 按钮显示「中 / EN」
    const langBtn = document.getElementById('langBtn');
    if (langBtn) {
      const label = langBtn.querySelector('[data-i18n="nav.langLabel"]');
      if (label) label.textContent = lang === 'zh' ? '中' : 'EN';
    }

    // 复制按钮文字（这些不在 data-i18n 里，因为是 JS 动态生成的状态）
    document.querySelectorAll('.copy').forEach((btn) => {
      btn.textContent = dict['action.copy'] || 'Copy';
    });

    // 回到顶部按钮 title
    const topBtn = document.getElementById('topBtn');
    if (topBtn) topBtn.title = dict['action.top'] || 'Back to top';

    // 通知外部（main.js 里的捐赠模块需要重新读 hint 文案）
    document.dispatchEvent(new CustomEvent('ics:langchange', { detail: { lang } }));
  }

  /* ─── 切换 ──────────────────────────────────────────── */
  let currentLang = detectDefault();

  function toggleLang() {
    currentLang = currentLang === 'zh' ? 'en' : 'zh';
    localStorage.setItem(LANG_KEY, currentLang);
    applyLang(currentLang);
  }

  // 等 DOM 就绪后绑按钮
  function init() {
    applyLang(currentLang);
    const btn = document.getElementById('langBtn');
    if (btn) btn.addEventListener('click', toggleLang);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // 暴露给其他脚本（捐赠模块切支付方式时读文案）
  window.__icsI18n = {
    get current() { return currentLang; },
    t(key) { return (DICT[currentLang] || DICT.zh)[key]; },
  };
})();

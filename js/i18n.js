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
      'hero.ctaGhost': '查看效果 →',
      'hero.meta1': 'Python 3.11+',
      'hero.meta2': '无需 GPU',
      'hero.meta3': '277 项自动化测试',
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
      'start.s1.title': '装依赖',
      'start.s1.desc': '克隆仓库，建虚拟环境，装依赖。',
      'start.s1.note': '',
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
      'hero.ctaGhost': 'See it in action →',
      'hero.meta1': 'Python 3.11+',
      'hero.meta2': 'No GPU needed',
      'hero.meta3': '277 automated tests',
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
      'start.s1.title': 'Install dependencies',
      'start.s1.desc': 'Clone the repo, create a venv, install requirements.',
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

    // meta tags
    const setMeta = (selector, attr, key) => {
      const el = document.querySelector(selector);
      if (el && dict[key] != null) el.setAttribute(attr, dict[key]);
    };
    setMeta('title', 'text', 'meta.title');
    const titleEl = document.querySelector('title');
    if (titleEl && dict['meta.title']) titleEl.textContent = dict['meta.title'];
    setMeta('meta[name="description"]', 'content', 'meta.description');
    setMeta('meta[name="keywords"]', 'content', 'meta.keywords');
    setMeta('meta[property="og:title"]', 'content', 'og.title');
    setMeta('meta[property="og:description"]', 'content', 'og.description');
    setMeta('meta[name="theme-color"]', 'content', 'meta.themeColor');

    // data-i18n 元素
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const text = dict[key];
      if (text == null) return;
      // 带 HTML 的用 innerHTML，纯文本的也安全（翻译内容是我们自己写的）
      el.innerHTML = text;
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

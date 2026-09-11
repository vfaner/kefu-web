/* ==========================================================================
   智能客服系统 · 官网交互（多页站）
   原生 JS，无依赖、无构建。所有功能都做了「元素不存在就跳过」的保护，
   方便增删页面区块而不用改这里。导航高亮是每个页面静态写死 class="active"，
   多页站里当前页是确定的，不需要滚动计算当前区块。
   ========================================================================== */
(function () {
  'use strict';

  const $  = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  /* ─── 兼容旧版单页锚点链接 ───────────────────────────────
     官网从单页拆成多页后，旧外链可能还带着 #features / #start 等锚点。
     在首页把这些 hash 导到对应子页面，保证旧链接不丢、不落到空白处。*/
  const HASH_REDIRECTS = {
    '#features': 'features.html',
    '#preview': 'preview.html',
    '#start': 'quickstart.html',
    '#deploy': 'deploy.html',
    '#faq': 'faq.html',
    '#donate': 'donate.html',
  };
  if (location.pathname.replace(/^.*\//, '') === '' ||
      /(^|\/)index\.html?$/.test(location.pathname)) {
    const to = HASH_REDIRECTS[location.hash];
    if (to) location.replace(to);
  }

  function t(key, fallback) {
    if (window.__icsI18n && typeof window.__icsI18n.t === 'function') {
      const v = window.__icsI18n.t(key);
      if (v != null) return v;
    }
    return fallback;
  }

  /* ─── 深浅色主题 ─────────────────────────────────────────
     优先级：用户手动选择 > 系统偏好。手动选过就存进 localStorage，
     之后不再被系统设置覆盖 —— 否则用户切换后刷新又变回去了。 */
  const THEME_KEY = 'ics-theme';
  const themeBtn = $('#themeBtn');

  function applyTheme(mode) {
    document.documentElement.setAttribute('data-theme', mode);
    if (themeBtn) {
      themeBtn.textContent = mode === 'dark' ? '☀️' : '🌙';
      themeBtn.title = mode === 'dark' ? t('nav.theme', '切换到浅色') : t('nav.theme', '切换到深色');
    }
  }

  const saved = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'));

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }
  // 系统主题变化时跟随，但只在用户没手动选过的情况下
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem(THEME_KEY)) applyTheme(e.matches ? 'dark' : 'light');
    });
  }

  /* ─── 导航栏：移动端抽屉 + 滚动加边框 ─────────────────── */
  const nav = $('#nav');
  const navLinks = $('#navLinks');
  const navToggle = $('#navToggle');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.textContent = open ? '✕' : '☰';
      navToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    });
    // 点导航项后收起抽屉，否则挡住内容
    navLinks.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') {
        navLinks.classList.remove('open');
        navToggle.textContent = '☰';
      }
    });
    // 点抽屉外部也收起
    document.addEventListener('click', (e) => {
      if (!navLinks.classList.contains('open')) return;
      if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) {
        navLinks.classList.remove('open');
        navToggle.textContent = '☰';
      }
    });
  }

  const topBtn = $('#topBtn');
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 8);
    if (topBtn) topBtn.classList.toggle('show', y > 620);
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    // rAF 节流：滚动事件触发频率很高，直接算会掉帧
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  if (topBtn) {
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ─── 效果预览：Tab 切换（preview.html）────────────────── */
  const tabs = $('#tabs');
  if (tabs) {
    tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab');
      if (!btn) return;
      const target = btn.dataset.p;
      $$('.tab').forEach((tb) => {
        const on = tb === btn;
        tb.classList.toggle('active', on);
        tb.setAttribute('aria-selected', String(on));
      });
      $$('.panel').forEach((p) => p.classList.toggle('active', p.id === target));
    });

    // 键盘左右方向键切换 Tab
    tabs.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const list = $$('.tab');
      const i = list.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      const next = list[(i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length];
      next.focus();
      next.click();
    });
  }

  /* ─── B 站演示视频（quickstart.html）：点击才注入播放器 ─────
     门面模式：页面加载时只显示本地截图，不点播放就不向
     player.bilibili.com 发任何请求，保持站点零第三方资源。 */
  const biliCard = document.querySelector('[data-bili]');
  if (biliCard) {
    const biliFrame = biliCard.querySelector('.video-frame');
    biliFrame.addEventListener('click', () => {
      if (biliFrame.querySelector('iframe')) return;
      const ifr = document.createElement('iframe');
      ifr.src = biliCard.getAttribute('data-bili');
      ifr.setAttribute('allowfullscreen', '');
      ifr.setAttribute('allow', 'fullscreen; autoplay; picture-in-picture');
      const titleEl = biliCard.parentElement.querySelector('.sec-head h2');
      if (titleEl) ifr.title = titleEl.textContent.trim();
      biliFrame.innerHTML = '';
      biliFrame.appendChild(ifr);
      ifr.focus();
    });
  }

  /* ─── 代码块复制 ────────────────────────────────────────
     克隆节点取文本，剔除按钮自身的「复制」字样，保留换行。*/
  function updateCopyButtons() {
    const label = t('action.copy', '复制');
    $$('.code .copy').forEach((btn) => {
      if (!btn.dataset.bound) {
        btn.dataset.bound = '1';
        btn.addEventListener('click', onCopyClick);
      }
      btn.textContent = label;
    });
  }
  function onCopyClick(e) {
    const btn = e.currentTarget;
    const box = btn.closest('.code');
    if (!box) return;
    const clone = box.cloneNode(true);
    clone.querySelectorAll('.copy').forEach((b) => b.remove());
    const text = clone.textContent.trim();
    if (!text) return;

    const doneLabel = t('action.copied', '✓ 已复制');
    const idleLabel = t('action.copy', '复制');
    const done = () => {
      btn.textContent = doneLabel;
      btn.classList.add('done');
      setTimeout(() => { btn.textContent = idleLabel; btn.classList.remove('done'); }, 1800);
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }
  updateCopyButtons();

  function fallbackCopy(text, onOk) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); onOk(); }
    catch (_) { window.prompt('复制以下内容：', text); }
    document.body.removeChild(ta);
  }

  /* ─── 联系方式一键复制（donate.html）──────────────────── */
  $$('.copy-inline').forEach((btn) => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      const text = btn.dataset.copy || '';
      if (!text) return;
      const done = () => {
        const old = btn.textContent;
        btn.textContent = t('action.copied', '✓ 已复制');
        btn.classList.add('done');
        setTimeout(() => { btn.textContent = old; btn.classList.remove('done'); }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
      } else {
        fallbackCopy(text, done);
      }
    });
  });

  /* ─── 滚动进入动画 ──────────────────────────────────────
     同一区块内的多个卡片错开一点时间，避免整排同时弹出显得生硬。 */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        setTimeout(() => el.classList.add('in'), (i % 3) * 90);
        io.unobserve(el);           // 只播一次
        if (el.querySelector('.stat-n')) countUp(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    // 不支持 IO 就直接显示，不能让内容看不见
    reveals.forEach((el) => el.classList.add('in'));
    const stats = $('.stats');
    if (stats) countUp(stats);
  }

  /* ─── 数字滚动 ──────────────────────────────────────────── */
  function countUp(scope) {
    scope.querySelectorAll('.stat-n').forEach((el) => {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      const to = parseInt(el.dataset.to || '0', 10);
      const suffix = el.dataset.suffix || '';
      const dur = 1100;
      const t0 = performance.now();
      (function tick(now) {
        const p = Math.min(1, (now - t0) / dur);
        // easeOutCubic：先快后慢，比线性自然
        const v = Math.round(to * (1 - Math.pow(1 - p, 3)));
        el.textContent = v + suffix;
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = to + suffix;
      })(t0);
    });
  }

  /* ─── 赞助名单（donate.html，数据来自 js/sponsors.js）─────
     普通 <script> 加载，file:// 下也能读到（fetch JSON 会被同源策略拦）。
     脱敏是在数据文件里做掉的，这里只负责排序、求和、渲染。 */
  const sponsorBody = $('#sponsorBody');
  if (sponsorBody) renderSponsors();

  const spMoreBtn = $('#spMore');
  if (spMoreBtn) spMoreBtn.addEventListener('click', () => {
    sponsorBody.querySelectorAll('tr[hidden]').forEach((tr) => { tr.hidden = false; });
    $('#spMoreWrap').hidden = true;
  });

  function renderSponsors() {
    const wrap  = $('#sponsorWrap');
    const empty = $('#sponsorEmpty');
    const stats = $('#sponsorStats');

    const list = (Array.isArray(window.SPONSORS) ? window.SPONSORS : [])
      .filter((s) => s && s.name)
      // 新的排前面；日期缺失或格式异常的排到最后，不让它顶掉真实记录
      .slice()
      .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

    if (!list.length) {
      if (empty) empty.hidden = false;
      return;
    }

    sponsorBody.innerHTML = list.map((s) => {
      const amount = Number(s.amount);
      return '<tr>' +
        '<td class="sp-name">' + esc(s.name) + '</td>' +
        '<td class="num sp-amt">' + (isFinite(amount) ? '¥' + fmt(amount) : esc(s.amount || '—')) + '</td>' +
        '<td class="mono">' + esc(s.email || '—') + '</td>' +
        '<td class="sp-site">' + siteLink(s.site) + '</td>' +
        '<td class="mono">' + esc(s.date || '—') + '</td>' +
      '</tr>';
    }).join('');

    if (wrap) wrap.hidden = false;

    // 名单太长只露前 SPONSOR_LIMIT 行（列表已按日期倒序，露的是最新的）
    const SPONSOR_LIMIT = 15;
    const moreWrap = $('#spMoreWrap');
    const trs = sponsorBody.querySelectorAll('tr');
    trs.forEach((tr, i) => { if (i >= SPONSOR_LIMIT) tr.hidden = true; });
    if (moreWrap) {
      if (list.length > SPONSOR_LIMIT) {
        moreWrap.hidden = false;
        spMoreBtn.textContent = t('donate.more', '展开其余 {n} 位赞助者 ↓')
          .replace('{n}', list.length - SPONSOR_LIMIT);
      } else {
        moreWrap.hidden = true;
      }
    }

    if (stats) {
      const total = list.reduce((sum, s) => {
        const n = Number(s.amount);
        return sum + (isFinite(n) ? n : 0);
      }, 0);
      setText('#spCount', String(list.length));
      setText('#spTotal', '¥' + fmt(total));
      setText('#spLatest', list[0].date || '—');
      stats.hidden = false;
    }
  }

  function fmt(n) {
    // 金额可能带小数（比如 6.66），整数就不显示小数点
    const s = Number.isInteger(n) ? String(n) : n.toFixed(2);
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /* 赞助者官网 → 可点外链。
     - 只放行 http/https：javascript: 这类协议一旦写进 href 就是 XSS 口子
     - 漏写协议的（www.qqmu.com）自动补 https://
     - rel 带 sponsored nofollow：Google 对赞助链接的要求，避免被判买卖链接 */
  function siteLink(raw) {
    let v = String(raw == null ? '' : raw).trim();
    if (!v) return '—';
    if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = 'https://' + v;

    let u;
    try { u = new URL(v); } catch (_) { return esc(raw); }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return esc(raw);

    // 展示时去掉协议头和末尾斜杠，表格里更清爽
    const label = (u.host + u.pathname + u.search).replace(/\/$/, '');
    return '<a href="' + esc(u.href) + '" target="_blank" rel="sponsored nofollow noopener">' +
           esc(label) + '</a>';
  }

  function setText(sel, v) { const el = $(sel); if (el) el.textContent = v; }

  // 名单是手工维护的文本，仍然转义 —— 免得哪天备注里带了尖括号把页面搞坏
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ─── 友情链接（仅首页 #friends，数据来自 js/friends.js）──
     一条可显示的记录都没有时，区块保持 HTML 里的 hidden 不出现。*/
  const friendSection = $('#friends');
  if (friendSection) renderFriends();

  function renderFriends() {
    const body = $('#friendBody');
    if (!body) return;

    // 和赞助名单同一道白名单；站内图标允许 assets/friends/ 与根路径开头
    function normUrl(raw, allowSiteRelative) {
      let v = String(raw == null ? '' : raw).trim();
      if (!v) return '';
      if (allowSiteRelative && /^(assets\/friends\/|images\/|\/)/.test(v)) return v;
      if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = 'https://' + v;
      try {
        const u = new URL(v);
        return (u.protocol === 'http:' || u.protocol === 'https:') ? u.href : '';
      } catch (_) { return ''; }
    }

    const list = (Array.isArray(window.FRIENDS) ? window.FRIENDS : [])
      .filter((f) => f && f.name && f.visible !== false && normUrl(f.url));

    if (!list.length) return;  // 区块继续 hidden

    body.innerHTML = list.map((f) => {
      const url = normUrl(f.url);
      const letter = esc(String(f.name).trim().charAt(0).toUpperCase() || '?');
      const icon = normUrl(f.icon, true);
      const iconHtml = icon
        ? '<img src="' + esc(icon) + '" alt="" loading="lazy" referrerpolicy="no-referrer" />'
        : '';
      // 卡片动态生成，赶不上前面的 IntersectionObserver，不加 reveal
      return '<a class="friend" href="' + esc(url) + '" target="_blank" rel="noopener">' +
        '<span class="friend-ico">' + iconHtml + '<span class="friend-letter">' + letter + '</span></span>' +
        '<span class="friend-txt"><b>' + esc(f.name) + '</b>' +
        '<span class="friend-desc">' + esc(f.desc || '') + '</span></span></a>';
    }).join('');

    // 站外图标挂了（对方宕机、防盗链）就露出首字母底，不显示碎图
    body.querySelectorAll('img').forEach((img) => {
      img.addEventListener('error', () => img.closest('.friend-ico').classList.add('noimg'), { once: true });
      if (img.complete && img.naturalWidth === 0) img.closest('.friend-ico').classList.add('noimg');
    });

    friendSection.hidden = false;
  }

  /* ─── 页脚年份 ──────────────────────────────────────────── */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ─── 语言切换时刷新动态内容 ──────────────────────────────
     data-i18n 静态内容由 i18n.js 负责，这里只管 JS 动态生成的。*/
  function refreshDynamicText() {
    updateCopyButtons();
    const topBtnEl = $('#topBtn');
    if (topBtnEl) topBtnEl.title = t('action.top', '回到顶部');
    // 赞助名单的「展开其余 N 位」按钮文案
    if (sponsorBody && spMoreBtn && !$('#spMoreWrap').hidden) {
      const hiddenCount = sponsorBody.querySelectorAll('tr[hidden]').length;
      spMoreBtn.textContent = t('donate.more', '展开其余 {n} 位赞助者 ↓').replace('{n}', hiddenCount);
    }
  }
  document.addEventListener('ics:langchange', refreshDynamicText);
  if (window.__icsI18n) refreshDynamicText();
  else document.addEventListener('DOMContentLoaded', refreshDynamicText);

  /* ─── 百度自动推送（每次页面加载自动推送给百度搜索，加快收录）─── */
  (function () {
    var bp = document.createElement('script');
    var proto = window.location.protocol.split(':')[0];
    bp.src = proto === 'https'
      ? 'https://zz.bdstatic.com/linksubmit/push.js'
      : 'http://push.zhanzhang.baidu.com/push.js';
    var s = document.getElementsByTagName('script')[0];
    if (s && s.parentNode) s.parentNode.insertBefore(bp, s);
    else document.head.appendChild(bp);
  })();
})();

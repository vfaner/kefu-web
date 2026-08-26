/* ==========================================================================
   智能客服系统 · 官网交互
   原生 JS，无依赖、无构建。所有功能都做了「元素不存在就跳过」的保护，
   方便将来增删页面区块而不用改这里。
   ========================================================================== */
(function () {
  'use strict';

  const $  = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  /* ─── i18n 快捷方式 ──────────────────────────────────────
     i18n.js 会在 DOMContentLoaded 后才初始化并设置 html.lang，
     所以这里拿初始值时要等它 ready。简单起见，统一用 t() 函数，
     它会在 __icsI18n 就绪后从字典取，否则返回传入的默认值（中文）。*/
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
      themeBtn.title = mode === 'dark' ? '切换到浅色' : '切换到深色';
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

  /* ─── 导航栏：滚动加边框 + 移动端抽屉 ─────────────────── */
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

  /* ─── 滚动时高亮当前区块 ─────────────────────────────────
     用「视口上方 40% 处」作为判定线，比用元素完全进入视口更贴近直觉。 */
  const sections = ['top', 'features', 'preview', 'start', 'deploy', 'faq']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const linkFor = {};
  $$('.nav-links a').forEach((a) => {
    const id = a.getAttribute('href').replace('#', '');
    if (id) linkFor[id] = a;
  });

  const topBtn = $('#topBtn');
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;

    if (nav) nav.classList.toggle('scrolled', y > 8);
    if (topBtn) topBtn.classList.toggle('show', y > 620);

    const line = y + window.innerHeight * 0.4;
    let current = sections[0];
    for (const sec of sections) {
      if (sec.offsetTop <= line) current = sec;
    }
    if (current) {
      Object.values(linkFor).forEach((a) => a.classList.remove('active'));
      if (linkFor[current.id]) linkFor[current.id].classList.add('active');
    }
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

  /* ─── 效果预览：Tab 切换 ────────────────────────────────── */
  const tabs = $('#tabs');
  if (tabs) {
    tabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab');
      if (!btn) return;
      const target = btn.dataset.p;
      $$('.tab').forEach((t) => t.classList.toggle('active', t === btn));
      $$('.panel').forEach((p) => p.classList.toggle('active', p.id === target));
    });
  }

  /* ─── 捐赠：支付方式切换 ────────────────────────────────
     顺序按偏好：微信 → 支付宝 → QQ，微信默认。
     文案从 i18n 取，图片文件是固定的（wechat/alipay/qq）。*/
  const PAY_KEYS = ['wechat', 'alipay', 'qq'];
  function getPayInfo(key) {
    return {
      file: key,
      hint: t(`donate.hint.${key}`, key === 'wechat' ? '用微信扫一扫' : key === 'alipay' ? '用支付宝扫一扫' : '用 QQ 扫一扫'),
      label: t(`donate.pay.${key}`, key === 'wechat' ? '💬 微信' : key === 'alipay' ? '🅰 支付宝' : '🐧 QQ'),
    };
  }
  const payTabs = $('#payTabs');
  if (payTabs) {
    payTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.pay-tab');
      if (!btn) return;
      const payKey = btn.dataset.pay;
      if (!PAY_KEYS.includes(payKey)) return;
      const p = getPayInfo(payKey);
      const src = $('#qrSrc'), img = $('#qrImg'), tip = $('#qrTip');
      if (src) src.srcset = `assets/${p.file}.webp`;
      if (img) { img.src = `assets/${p.file}.png`; img.alt = p.label; }
      if (tip) {
        // 更新 data-i18n key，这样切换语言时 i18n.js 能正确翻译
        tip.setAttribute('data-i18n', `donate.hint.${payKey}`);
        tip.textContent = p.hint;
      }
      $$('.pay-tab').forEach((b) => b.classList.toggle('active', b === btn));
    });
  }

  /* ─── 代码块复制 ────────────────────────────────────────
     只取代码文本，剔除按钮自身的「复制」字样。
     按钮文字从 i18n 取，切换语言时会重新设置。*/
  function updateCopyButtons() {
    const label = t('action.copy', '复制');
    $$('.copy').forEach((btn) => {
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
    try { document.execCommand('copy'); onOk(); } catch (_) { window.prompt('复制以下内容：', text); }
    document.body.removeChild(ta);
  }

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

  /* ─── 页脚年份 ──────────────────────────────────────────── */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ─── 语言切换时刷新动态内容 ──────────────────────────────
     data-i18n 静态内容由 i18n.js 负责。
     这里刷新：复制按钮、捐赠 Tab 标签、回到顶部按钮 title。*/
  function refreshDynamicText() {
    updateCopyButtons();

    // 回到顶部按钮
    const topBtn = $('#topBtn');
    if (topBtn) topBtn.title = t('action.top', '回到顶部');

    // 捐赠 Tab 文字
    const payTabMap = { wechat: 'donate.pay.wechat', alipay: 'donate.pay.alipay', qq: 'donate.pay.qq' };
    $$('.pay-tab').forEach((btn) => {
      const key = btn.dataset.pay;
      if (payTabMap[key]) {
        btn.textContent = t(payTabMap[key], btn.textContent.trim());
      }
    });

    // 当前选中的支付方式对应的 hint 也要刷新
    const activePay = document.querySelector('.pay-tab.active');
    if (activePay && $('#qrTip')) {
      const key = activePay.dataset.pay;
      $('#qrTip').textContent = t(`donate.hint.${key}`, $('#qrTip').textContent);
    }

    // 主题按钮 title
    const themeBtn = $('#themeBtn');
    if (themeBtn) {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      themeBtn.title = dark ? t('nav.theme', '切换到浅色') : t('nav.theme', '切换到深色');
    }
  }

  document.addEventListener('ics:langchange', refreshDynamicText);
  // 初始时 i18n.js 可能已经跑过了，刷新一次兜底
  if (window.__icsI18n) refreshDynamicText();
  else document.addEventListener('DOMContentLoaded', refreshDynamicText);

  /* ─── 捐赠模态框 ────────────────────────────────────────── */
  const donateModal = $('#donateModal');
  function openDonate() {
    if (!donateModal) return;
    donateModal.classList.add('open');
    donateModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeDonate() {
    if (!donateModal) return;
    donateModal.classList.remove('open');
    donateModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // 导航栏捐赠按钮
  const donateNavBtn = $('#donateNavBtn');
  if (donateNavBtn) donateNavBtn.addEventListener('click', openDonate);

  // 所有带 data-open-donate 的元素
  $$('[data-open-donate]').forEach((el) => el.addEventListener('click', openDonate));

  // 关闭按钮 + 点击遮罩
  $$('[data-close-modal]').forEach((el) => el.addEventListener('click', closeDonate));

  // ESC 关闭
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && donateModal && donateModal.classList.contains('open')) closeDonate();
  });
})();

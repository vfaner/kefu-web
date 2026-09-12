<?php
/* 登录守卫：没有 PHP 会话（也没走 Nginx auth_basic）一律踢到登录页。
   必须在任何输出之前执行（header 跳转）。 */
require_once __DIR__ . '/auth.php';
kefu_require_login();
$kefuUser = kefu_current_user();
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<!-- 后台页：不进搜索引擎、不进 sitemap。真正的门在服务器上
     （login.php 会话登录 + Nginx 白名单，见同目录 nginx-auth.example.conf），
     noindex 只是少留痕迹。GitHub Pages 上跑不了 PHP，所以
     deploy.yml 发布前直接删掉 admin/，本页另有域名锁兜底（见下方脚本）。 -->
<meta name="robots" content="noindex, nofollow" />
<meta name="theme-color" content="#4f46e5" />
<title>后台 · 赞助与友链管理 — 智能客服系统</title>

<!-- ─── 域名锁（第二道防线）────────────────────────────────────
     只有正式域名（和本机维护场景）才显示后台；别的域名（GitHub Pages、
     被镜像、IP 直连）一律显示 404 提示。
     注意：这是纯前端检查，curl / 禁用 JS / 直接读仓库源码都能绕过，
     它不是安全边界 —— GitHub Pages 的真正防线是 deploy.yml 发布前
     直接删掉 admin/；正式域名的真正防线是 PHP 登录会话（auth.php）。
     云端直存用的令牌只存在站长浏览器里（且 localStorage 按源隔离，
     别的域名读不到 kefu.qqmu.com 存的令牌）；本层在非白名单域名下
     让所有脚本不初始化，进一步避免令牌在陌生源被使用。
     file:// 双击打开时 hostname 为空，放行，方便本地直接维护。 -->
<script>
(function () {
  var allow = {
    'kefu.qqmu.com': 1,
    'www.kefu.qqmu.com': 1,
    'localhost': 1,
    '127.0.0.1': 1
  };
  var h = location.hostname || '';   // file:// 下 hostname 是 ''
  if (h !== '' && !allow[h]) {
    document.documentElement.setAttribute('data-admin-locked', '1');
    document.title = '404 · 页面不存在';
  }
})();
</script>
<link rel="icon" href="../assets/favicon.svg" type="image/svg+xml" />
<script>
(function () {
  try {
    var t = localStorage.getItem('ics-theme') ||
      (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
})();
</script>
<link rel="stylesheet" href="../css/style.css" />
<style>
/* 后台专用样式，不进访客的 css/style.css —— 这个页面只有守门通过后才加载。
   颜色全部走变量，深色模式自动生效。--ok/--warn/--bad 主站没定义，这里自带。 */
body {
  --ok: #16a34a;
  --warn: #d97706;
  --bad: #dc2626;
  --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
}
[data-theme="dark"] body {
  --ok: #4ade80;
  --warn: #fbbf24;
  --bad: #f87171;
}

.admin-top {
  border-bottom: 1px solid var(--line);
  padding: 14px 0; font-size: 14px;
}
.admin-top .wrap { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.admin-top a { color: var(--ink-mute); font-weight: 600; }
.admin-top a:hover { color: var(--brand); }
.admin-badge {
  font-size: 12px; font-weight: 700; letter-spacing: .04em;
  color: var(--ok); border: 1px solid var(--ok);
  padding: 3px 10px; border-radius: 999px;
}
.admin-user { font-size: 13px; color: var(--ink-soft); font-weight: 600; }
.admin-logout {
  font-size: 12.5px; font-weight: 700; color: var(--ink-mute);
  border: 1px solid var(--line); border-radius: 999px; padding: 3px 12px;
  margin: 0 4px;
}
.admin-logout:hover { color: var(--bad); border-color: var(--bad); }
.admin-wrap { max-width: 1080px; margin: 0 auto; padding: 0 24px; }
.admin-head { margin: 44px 0 26px; }
.admin-head .sec-tag {
  display: inline-block; font-size: 12px; font-weight: 700;
  letter-spacing: .14em; color: var(--brand); margin-bottom: 10px;
}
.admin-head h1 { margin: 0 0 10px; font-size: 30px; letter-spacing: -.02em; }
.admin-head p { margin: 0; color: var(--ink-mute); font-size: 14.5px; line-height: 1.7; }

.admin-stats {
  display: flex; gap: 12px; margin: 22px 0 26px; flex-wrap: wrap;
}
.admin-stat {
  background: var(--bg-soft); border: 1px solid var(--line);
  border-radius: var(--radius-sm); padding: 12px 20px;
}
.admin-stat b { font-size: 22px; font-weight: 800; color: var(--brand); }
.admin-stat span { margin-left: 8px; font-size: 13px; color: var(--ink-mute); }

.table-scroll { overflow-x: auto; border: 1px solid var(--line); border-radius: var(--radius); }
table.editor { width: 100%; border-collapse: collapse; min-width: 760px; }
table.editor th {
  text-align: left; font-size: 12.5px; font-weight: 700; color: var(--ink-mute);
  padding: 12px 14px; border-bottom: 1px solid var(--line);
  background: var(--bg-soft); white-space: nowrap;
}
table.editor td { padding: 8px 10px; border-bottom: 1px solid var(--line); vertical-align: middle; }
table.editor tr:last-child td { border-bottom: 0; }
table.editor input {
  width: 100%; box-sizing: border-box;
  padding: 8px 10px; font-size: 14px; font-family: inherit;
  color: var(--ink); background: var(--bg);
  border: 1px solid var(--line); border-radius: 8px;
  transition: border-color .15s;
}
table.editor input:focus { outline: none; border-color: var(--brand); }
table.editor input.masked-flash { border-color: var(--ok); }
table.editor .col-name   { min-width: 110px; }
table.editor .col-amount { width: 96px; }
table.editor .col-email  { min-width: 170px; }
table.editor .col-site   { min-width: 170px; }
table.editor .col-date   { width: 150px; }
table.editor .col-del    { width: 56px; text-align: center; }
.row-del {
  width: 32px; height: 32px; border-radius: 8px;
  border: 1px solid var(--line); background: none;
  color: var(--ink-mute); font-size: 15px; line-height: 1;
  cursor: pointer; transition: all .15s;
}
.row-del:hover { color: var(--bad); border-color: var(--bad); }

.admin-actions { display: flex; gap: 10px; flex-wrap: wrap; margin: 18px 0 26px; }

.warn-box {
  display: none; margin-bottom: 18px;
  border: 1px solid var(--warn); border-radius: var(--radius-sm);
  background: color-mix(in srgb, var(--warn) 8%, var(--bg));
  padding: 12px 16px; font-size: 13.5px; line-height: 1.8; color: var(--ink-soft);
}
.warn-box.show { display: block; }
.warn-box b { color: var(--warn); }

.out-head {
  display: flex; align-items: center; justify-content: space-between;
  gap: 10px; margin: 26px 0 10px; flex-wrap: wrap;
}
.out-head h2 { margin: 0; font-size: 17px; }
.out-head .btns { display: flex; gap: 8px; flex-wrap: wrap; }
textarea.out {
  width: 100%; box-sizing: border-box; min-height: 260px;
  padding: 14px 16px; font-family: var(--mono); font-size: 12.8px;
  line-height: 1.65; color: var(--ink);
  background: var(--bg-soft); border: 1px solid var(--line);
  border-radius: var(--radius); resize: vertical;
}
.foot-note { margin: 26px 0 60px; }

/* ─── 云端直存（GitHub Contents API）──────────────────────
   后台直接把 js/sponsors.js、js/friends.js 提交回仓库，
   无需下载覆盖；提交后 Actions 自动部署 Pages。 */
.gh-box {
  margin: 26px 0 0;
  border: 1px solid var(--brand); border-radius: var(--radius);
  background: color-mix(in srgb, var(--brand) 6%, var(--bg));
  padding: 18px 20px;
}
.gh-box-h { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.gh-box-h h2 { margin: 0; font-size: 17px; }
.gh-tag {
  font-size: 12px; font-weight: 700; color: var(--brand);
  border: 1px solid var(--brand); border-radius: 999px; padding: 2px 10px;
}
.gh-desc { margin: 10px 0 14px; font-size: 13.5px; line-height: 1.8; color: var(--ink-mute); }
.gh-form {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 12px 14px; align-items: end;
}
.gh-form label { display: flex; flex-direction: column; gap: 5px; font-size: 12.5px; color: var(--ink-mute); font-weight: 600; }
.gh-form label.col-token { grid-column: 1 / -1; }
.gh-form input[type="password"], .gh-form input[type="text"] {
  padding: 8px 11px; font-size: 13.5px; font-family: var(--mono);
  color: var(--ink); background: var(--bg);
  border: 1px solid var(--line); border-radius: 8px;
}
.gh-form input:focus { outline: none; border-color: var(--brand); }
.gh-check { flex-direction: row !important; align-items: center; font-weight: 500 !important; }
.gh-check input { width: 16px; height: 16px; accent-color: var(--brand); }
.gh-cfg-btns { display: flex; gap: 8px; }
.gh-status { min-height: 20px; margin-top: 10px; font-size: 13px; font-weight: 600; }
.gh-status.ok { color: var(--ok); }
.gh-status.bad { color: var(--bad); }
.gh-howto { margin-top: 12px; font-size: 13px; line-height: 1.85; color: var(--ink-soft); }
.gh-howto summary { cursor: pointer; font-weight: 700; color: var(--ink); }
.gh-howto ol { margin: 10px 0 6px; padding-left: 22px; }
.gh-howto code { font-family: var(--mono); font-size: 12px; background: var(--bg-soft); padding: 1px 6px; border-radius: 6px; border: 1px solid var(--line); }
.gh-warn-tip { margin: 8px 0 0; color: var(--warn); }
.gh-result { display: none; margin: 10px 2px 0; font-size: 13.5px; line-height: 1.8; }
.gh-result.show { display: block; }
.gh-result.ok { color: var(--ok); }
.gh-result.bad { color: var(--bad); }
.gh-result a { color: inherit; font-weight: 700; text-decoration: underline; word-break: break-all; }
button[disabled] { opacity: .55; cursor: not-allowed; }
.admin-sep {
  border: 0; border-top: 1px solid var(--line);
  margin: 52px 0 0;
}
table.editor .col-show { width: 62px; text-align: center; }
table.editor td.col-show { text-align: center; }
table.editor .col-show input[type="checkbox"] {
  width: 17px; height: 17px; accent-color: var(--brand); cursor: pointer;
}

/* 域名锁生效时：藏掉后台全部内容，只显示 404 卡片。
   规则在 <head> 里就就位，正文还没解析完也不会闪出编辑器。 */
#lockMsg { display: none; }
html[data-admin-locked] .admin-top,
html[data-admin-locked] .admin-wrap { display: none !important; }
html[data-admin-locked] #lockMsg {
  display: flex; min-height: 100vh;
  flex-direction: column; align-items: center; justify-content: center;
  gap: 12px; padding: 24px; text-align: center;
}
#lockMsg .lock-code { font-size: 64px; font-weight: 800; color: var(--brand); line-height: 1; }
#lockMsg h1 { font-size: 22px; margin: 8px 0 0; }
#lockMsg p { margin: 0; color: var(--ink-mute); font-size: 14.5px; line-height: 1.8; max-width: 520px; }
#lockMsg a { color: var(--brand); font-weight: 600; }
</style>
</head>
<body>

<!-- 非白名单域名时，head 里的脚本把 <html> 标成 data-admin-locked，
     这里显示；白名单域名下 display:none。 -->
<div id="lockMsg">
  <div class="lock-code">404</div>
  <h1>页面不存在</h1>
  <p>后台仅在正式域名 <a href="https://kefu.qqmu.com/admin/" rel="noopener">https://kefu.qqmu.com/admin/</a> 开放。<br />
     如果是站长在维护：可以直接双击本地的 admin/index.html（file:// 放行），
     或在服务器上用 <a href="https://kefu.qqmu.com/">kefu.qqmu.com</a> 访问。</p>
</div>

<div class="admin-top">
  <div class="wrap">
    <a href="../index.html">← 返回网站</a>
    <span>
      <span class="admin-user">👤 <?php echo htmlspecialchars($kefuUser ?: '已登录', ENT_QUOTES, 'UTF-8'); ?></span>
      <a class="admin-logout" href="logout.php">退出登录</a>
      <span class="admin-badge">后台 · 已登录</span>
    </span>
  </div>
</div>

<div class="admin-wrap">
  <div class="admin-head">
    <div class="sec-tag">ADMIN</div>
    <h1>赞助名单管理</h1>
    <p>
      在这里增删改，下面会实时生成 <code>js/sponsors.js</code> 的完整内容 ——
      编辑完点「☁️ 保存到 GitHub」即可直接提交回仓库并自动部署，无需下载覆盖
      （下载/复制按钮保留为离线兜底）。
      完整邮箱只存在于你自己的浏览器里，离开焦点时会自动脱敏，写进文件的永远是打码后的值。
    </p>
  </div>

  <!-- ─── 云端直存配置（赞助/友链共用）──────────────────────────
       令牌只存在站长自己浏览器 localStorage：仓库里没有、服务器上也没有。
       提交走 GitHub Contents API（浏览器 → api.github.com），不经过任何第三方。 -->
  <div class="gh-box" id="ghBox">
    <div class="gh-box-h">
      <h2>☁️ 云端直存到 GitHub</h2>
      <span class="gh-tag">免下载覆盖 · 提交后自动部署</span>
    </div>
    <p class="gh-desc">
      日常维护首选上方的 <b>💾 保存到本站</b>：直接覆盖 kefu.qqmu.com 服务器上的
      js 文件，<b>立即生效</b>，无需令牌（服务器接口 save.php 已受同一套登录密码保护）。
      下面这张卡是另一种方式 <b>☁️ 保存到 GitHub</b>：填一次令牌，编辑完把文件以你的身份
      提交回仓库、Actions 自动部署 Pages（约 1 分钟）——适合在本地维护，或用来把
      「保存到本站」产生的改动同步回仓库。
      令牌只保存在<b>你当前这台电脑的浏览器</b>里，不写入仓库、不发送给任何第三方。
    </p>
    <div class="gh-form">
      <label class="col-token">GitHub 令牌（Fine-grained Personal Access Token）
        <input id="ghToken" type="password" autocomplete="off" placeholder="github_pat_…" />
      </label>
      <label>仓库所有者
        <input id="ghOwner" type="text" autocomplete="off" placeholder="vfaner" />
      </label>
      <label>仓库名
        <input id="ghRepo" type="text" autocomplete="off" placeholder="kefu-web" />
      </label>
      <label>分支
        <input id="ghBranch" type="text" autocomplete="off" placeholder="main" />
      </label>
      <label class="gh-check"><input type="checkbox" id="ghRemember" /> 在本浏览器记住令牌</label>
      <div class="gh-cfg-btns">
        <button class="btn btn-primary btn-sm" id="ghCfgSave" type="button">保存配置</button>
        <button class="btn btn-ghost btn-sm" id="ghCfgClear" type="button">清除</button>
      </div>
    </div>
    <div class="gh-status" id="ghCfgStatus"></div>
    <details class="gh-howto">
      <summary>令牌怎么申请？（一次性，约 1 分钟）</summary>
      <ol>
        <li>GitHub 右上头像 → <b>Settings</b> → 最底部 <b>Developer settings</b> →
            <b>Personal access tokens</b> → <b>Fine-grained tokens</b> → <b>Generate new token</b>；</li>
        <li><b>Repository access</b> 选 <b>Only select repositories</b>，只勾选 <code>kefu-web</code> 这一个仓库；</li>
        <li><b>Permissions</b> → <b>Repository permissions</b> → <b>Contents</b> 改成
            <b>Read and write</b>，其余权限一律保持默认（不需要）；</li>
        <li>过期时间建议选 90 天，到期回这里重新生成、粘贴即可；</li>
        <li>生成后复制令牌（只显示一次），粘进上面输入框，点「保存配置」。之后两个区块都能直接保存。</li>
      </ol>
      <p class="gh-warn-tip">
        ⚠ 令牌等于这个仓库的写入权限：不要在公共电脑上勾选「记住」，用完点「清除」；
        怀疑泄露时，回 GitHub 令牌页点 <b>Revoke</b> 立即作废。
      </p>
    </details>
  </div>

  <div class="admin-stats">
    <div class="admin-stat"><b id="statCount">0</b><span>位赞助者</span></div>
    <div class="admin-stat"><b id="statTotal">0</b><span>元累计金额</span></div>
  </div>

  <div class="warn-box" id="warnBox"></div>

  <div class="table-scroll">
    <table class="editor">
      <thead>
        <tr>
          <th class="col-name">昵称 *</th>
          <th class="col-amount">金额(元)</th>
          <th class="col-email">邮箱（自动脱敏）</th>
          <th class="col-site">主页（可空）</th>
          <th class="col-date">日期</th>
          <th class="col-del"></th>
        </tr>
      </thead>
      <tbody id="rows"></tbody>
    </table>
  </div>

  <div class="admin-actions">
    <button class="btn btn-ghost btn-sm" id="addRow" type="button">＋ 添加一行</button>
    <button class="btn btn-ghost btn-sm" id="reload" type="button">↺ 放弃修改，重新载入</button>
  </div>

  <div class="out-head">
    <h2>生成的 js/sponsors.js</h2>
    <div class="btns">
      <button class="btn btn-primary btn-sm" id="srvSaveSp" type="button"
              title="直接覆盖服务器上的 js/sponsors.js，kefu.qqmu.com 立即生效（需在已登录的 /admin/ 页面操作）">💾 保存到本站（立即生效）</button>
      <button class="btn btn-ghost btn-sm" id="ghSaveSp" type="button"
              title="把当前内容提交到 GitHub 仓库，Actions 随后部署 Pages">☁️ 保存到 GitHub</button>
      <button class="btn btn-ghost btn-sm" id="copyBtn" type="button">复制全部内容</button>
      <button class="btn btn-ghost btn-sm" id="dlBtn" type="button">下载 sponsors.js</button>
    </div>
  </div>
  <textarea class="out" id="out" readonly spellcheck="false"></textarea>
  <div class="gh-result" id="spGhResult"></div>

  <div class="tip foot-note">
    <b>上线方式：</b>首选「💾 保存到本站」直接覆盖服务器文件，kefu.qqmu.com 立即生效；
    或点「☁️ 保存到 GitHub」提交仓库、Actions 自动部署 Pages；
    本地维护/没配接口时，仍可下载（或复制）后手动替换 <code>js/sponsors.js</code>。
    替换前可以跑一遍 <code>./check.sh</code>，自检会拦未脱敏的邮箱。
    名单顺序不用管，赞助页会自动按日期倒序显示。
  </div>

  <hr class="admin-sep" />

  <div class="admin-head" style="margin-top:10px">
    <div class="sec-tag">FRIEND LINKS</div>
    <h1 style="font-size:24px">友情链接管理</h1>
    <p>
      管理首页底部的友情链接区块，生成 <code>js/friends.js</code>。
      「显示」取消勾选等于临时下线（记录还在，首页不渲染）；图标地址可空，
      可填对方站点的 favicon 地址，或把图标放到 <code>assets/friends/</code> 后填站内路径。
      首页只有在至少一条「显示中」的链接时才会出现这个区块。
    </p>
  </div>

  <div class="admin-stats">
    <div class="admin-stat"><b id="fStatCount">0</b><span>条链接（显示中 <b id="fStatVisible">0</b>）</span></div>
  </div>

  <div class="warn-box" id="fWarnBox"></div>

  <div class="table-scroll">
    <table class="editor">
      <thead>
        <tr>
          <th class="col-name">网站名 *</th>
          <th>图标地址（可空）</th>
          <th class="col-site">网站链接 *</th>
          <th>网站描述</th>
          <th class="col-show">显示</th>
          <th class="col-del"></th>
        </tr>
      </thead>
      <tbody id="fRows"></tbody>
    </table>
  </div>

  <div class="admin-actions">
    <button class="btn btn-ghost btn-sm" id="fAddRow" type="button">＋ 添加一行</button>
  </div>

  <div class="out-head">
    <h2>生成的 js/friends.js</h2>
    <div class="btns">
      <button class="btn btn-primary btn-sm" id="srvSaveFr" type="button"
              title="直接覆盖服务器上的 js/friends.js，kefu.qqmu.com 立即生效（需在已登录的 /admin/ 页面操作）">💾 保存到本站（立即生效）</button>
      <button class="btn btn-ghost btn-sm" id="ghSaveFr" type="button"
              title="把当前内容提交到 GitHub 仓库，Actions 随后部署 Pages">☁️ 保存到 GitHub</button>
      <button class="btn btn-ghost btn-sm" id="fCopyBtn" type="button">复制全部内容</button>
      <button class="btn btn-ghost btn-sm" id="fDlBtn" type="button">下载 friends.js</button>
    </div>
  </div>
  <textarea class="out" id="fOut" readonly spellcheck="false" style="min-height:200px"></textarea>
  <div class="gh-result" id="frGhResult"></div>

  <div class="tip foot-note">
    <b>上线方式：</b>首选「💾 保存到本站」立即覆盖服务器文件；
    或点「☁️ 保存到 GitHub」提交仓库自动部署；
    本地维护时可下载替换 <code>js/friends.js</code> 手动部署。
    链接只允许 http/https，<code>javascript:</code> 之类的协议写进去也不会被渲染。
    顺序就是数组顺序，首页不会自动重排。
  </div>
</div>

<!-- 读的是和线上同一份数据文件；file:// 双击打开本页也能读到（普通 script 不受同源限制） -->
<script src="../js/sponsors.js"></script>
<script src="../js/friends.js"></script>

<!-- ─── 直存：本站接口 + GitHub Contents API ─────────────────────
     ① serverSave：POST 同源 save.php（login.php 登录会话守门），
        直接覆盖服务器 js/ 文件，kefu.qqmu.com 立即生效；
     ② githubSave：浏览器直接调用 api.github.com 提交文件，
        令牌只放在本页输入框 / 本机 localStorage，仓库与本站服务器都拿不到。
     两者均对编辑器暴露 window.xxxSave，reject 的 Error.message 已是中文提示。 -->
<script>
(function () {
  'use strict';
  if (document.documentElement.getAttribute('data-admin-locked') === '1') return;

  var LS = {
    token: 'ics-gh-token', owner: 'ics-gh-owner', repo: 'ics-gh-repo',
    branch: 'ics-gh-branch', remember: 'ics-gh-remember'
  };
  var els = {};

  function init() {
    els = {
      token: $('#ghToken'), owner: $('#ghOwner'), repo: $('#ghRepo'),
      branch: $('#ghBranch'), remember: $('#ghRemember'),
      cfgSave: $('#ghCfgSave'), cfgClear: $('#ghCfgClear'), cfgStatus: $('#ghCfgStatus')
    };
    if (!els.token) return;

    els.owner.value = localStorage.getItem(LS.owner) || 'vfaner';
    els.repo.value  = localStorage.getItem(LS.repo)  || 'kefu-web';
    els.branch.value= localStorage.getItem(LS.branch)|| 'main';
    var remember = localStorage.getItem(LS.remember) !== '0';   // 默认记住
    els.remember.checked = remember;
    if (remember) els.token.value = localStorage.getItem(LS.token) || '';

    els.cfgSave.addEventListener('click', saveCfg);
    els.cfgClear.addEventListener('click', clearCfg);

    // file:// 双击打开时没有可写的同源服务器，隐藏「保存到本站」按钮
    if (location.protocol !== 'http:' && location.protocol !== 'https:') {
      document.querySelectorAll('#srvSaveSp,#srvSaveFr').forEach(function (b) { b.style.display = 'none'; });
    }
  }

  function $(s) { return document.querySelector(s); }

  function cfgStatus(msg, kind) {
    els.cfgStatus.textContent = msg || '';
    els.cfgStatus.className = 'gh-status' + (kind ? ' ' + kind : '');
  }

  function saveCfg() {
    localStorage.setItem(LS.owner, els.owner.value.trim() || 'vfaner');
    localStorage.setItem(LS.repo, els.repo.value.trim() || 'kefu-web');
    localStorage.setItem(LS.branch, els.branch.value.trim() || 'main');
    if (els.remember.checked) {
      localStorage.setItem(LS.remember, '1');
      localStorage.setItem(LS.token, els.token.value.trim());
    } else {
      // 不记住：本次打开页面仍可用输入框里的值，但不落盘
      localStorage.setItem(LS.remember, '0');
      localStorage.removeItem(LS.token);
    }
    cfgStatus(els.token.value.trim()
      ? '✓ 配置已保存在本浏览器（仅这台设备可见）'
      : '✓ 仓库配置已保存；别忘了在上方粘贴令牌', 'ok');
  }

  function clearCfg() {
    Object.keys(LS).forEach(function (k) { localStorage.removeItem(LS[k]); });
    els.token.value = '';
    cfgStatus('已清除本浏览器保存的令牌与配置', 'ok');
  }

  /* UTF-8 安全的 base64（内容含中文注释，不能直接 btoa） */
  function b64Utf8(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function ghFetch(url, opts, token) {
    opts = opts || {};
    opts.headers = Object.assign({
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + token,
      'X-GitHub-Api-Version': '2022-11-28'
    }, opts.headers || {});
    return fetch(url, opts).then(function (r) {
      return r.text().then(function (txt) {
        var j = {};
        try { j = txt ? JSON.parse(txt) : {}; } catch (_) {}
        if (r.ok) return j;
        var e = new Error(j.message || ('HTTP ' + r.status));
        e.status = r.status;
        throw e;
      });
    });
  }

  window.githubSave = function (path, content, commitMessage) {
    var token = els.token && els.token.value.trim();
    if (!token) {
      var noToken = new Error('还没填写 GitHub 令牌：请在上方「云端直存」卡片粘贴令牌并点「保存配置」（只需一次）。');
      noToken.code = 'NO_TOKEN';
      return Promise.reject(noToken);
    }
    var owner = (els.owner.value.trim() || 'vfaner');
    var repo  = (els.repo.value.trim()  || 'kefu-web');
    var branch= els.branch.value.trim() || 'main';
    var filePart = path.split('/').map(encodeURIComponent).join('/');
    var base = 'https://api.github.com/repos/' +
      encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + '/contents/' + filePart;

    function friendly(e) {
      if (e.status === 401)
        e.message = '令牌无效或已过期（401）：请重新粘贴，或回 GitHub 检查令牌是否被 Revoke。';
      else if (e.status === 403)
        e.message = 'GitHub 拒绝访问（403）：' + e.message +
          '（常见原因：令牌 Contents 权限不是 Read and write、触发限流、或启用了 SSO 需授权）';
      else if (e.status === 404)
        e.message = '找不到目标（404）：检查仓库所有者/名称是否正确，且 fine-grained 令牌的 ' +
          'Only select repositories 里勾的正是这个仓库。';
      else if (e.status === 422 && /same|identical|no change|already/i.test(e.message))
        e.message = '内容与仓库中的现有版本完全一致，没有需要提交的变化。';
      else if (e.status)
        e.message = 'HTTP ' + e.status + '：' + e.message;
      else
        e.message = '网络请求失败：' + e.message +
          '（file:// 双击打开时个别浏览器会拦截跨域请求，改用 https://kefu.qqmu.com/admin/ 操作即可）';
      return e;
    }

    // 1) 取现有文件的 blob sha（更新必须带；404 = 文件不存在，走新建）
    function getSha() {
      return ghFetch(base + '?ref=' + encodeURIComponent(branch), null, token)
        .then(function (j) { return j.sha || null; })
        .catch(function (e) { if (e.status === 404) return null; throw e; });
    }

    function put(sha) {
      var payload = { message: commitMessage, content: b64Utf8(content), branch: branch };
      if (sha) payload.sha = sha;
      return ghFetch(base, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }, token);
    }

    // 2) 提交；409（期间有人先提交了）→ 重新取 sha 自动重试一次
    return getSha().then(function (sha) {
      return put(sha).catch(function (e) {
        if (e.status === 409) return getSha().then(put);
        throw e;
      });
    }).then(function (j) {
      return { commit: j.commit, owner: owner, repo: repo };
    }).catch(function (e) { throw friendly(e); });
  };

  /* ─── 本站直存：POST 同源 save.php ─────────────────────────
     直接覆盖服务器 js/ 文件，立即生效。鉴权在 PHP 登录会话（auth.php）
     与 save.php（登录态 + X-ICS-Admin 自定义头 + 同源校验）。 */
  window.serverSave = function (file, content) {
    // file:// 双击打开时没有同源服务器；未登录到 kefu.qqmu.com/admin/ 也调不通
    if (location.protocol !== 'http:' && location.protocol !== 'https:') {
      var e0 = new Error('当前是 file:// 双击打开的，没有可写入的服务器：请在浏览器登录 https://kefu.qqmu.com/admin/ 后再点「保存到本站」，本地维护请改用「保存到 GitHub」或下载。');
      e0.code = 'NO_HTTP';
      return Promise.reject(e0);
    }
    return fetch('save.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-ICS-Admin': '1' },
      body: JSON.stringify({ file: file, content: content })
    }).then(function (r) {
      return r.text().then(function (txt) {
        var j = null;
        try { j = JSON.parse(txt); } catch (_) {}
        if (r.ok && j && j.ok) return j;
        var msg = (j && j.error) ? j.error : ('HTTP ' + r.status + '：服务器返回异常');
        var e = new Error(msg);
        e.status = r.status;
        if (r.status === 401 || r.status === 403) {
          e.message = '登录已过期或尚未登录（' + r.status + '）：' + msg +
            '。即将跳转到登录页……';
          // 会话过期：停留 1.8s 让用户看到提示，再带 next 回登录页
          setTimeout(function () {
            location.href = 'login.php?next=' + encodeURIComponent('index.php');
          }, 1800);
        }
        else if (r.status === 404)
          e.message = '服务器上没有 save.php（404）：请确认整站已部署到服务器、站点已开启 PHP（宝塔：网站设置 → PHP版本 选 7.4/8.x），且用的是全量部署而非 Pages 产物。';
        else if (r.status === 405)
          e.message = 'save.php 只接受 POST 请求（405），当前访问方式不对。';
        else if (r.status === 500 && /不可写|权限/.test(msg))
          e.message = msg + '（宝塔：把 js/ 目录及文件属主改成 www:www）';
        throw e;
      });
    }).catch(function (e) {
      if (e instanceof TypeError)
        e.message = '连不上 save.php：' + e.message + '（确认已在 https://kefu.qqmu.com/admin/ 页面操作，且站点开启了 PHP）';
      throw e;
    });
  };

  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', init);
  else init();
})();
</script>

<script>
(function () {
  'use strict';
  // 域名锁生效时整个后台不初始化（内容也已被 CSS 隐藏）
  if (document.documentElement.getAttribute('data-admin-locked') === '1') return;
  var $ = function (s) { return document.querySelector(s); };

  var rowsEl = $('#rows'), outEl = $('#out'), warnEl = $('#warnBox');
  var data = (window.SPONSORS && window.SPONSORS.slice()) || [];

  function today() {
    var d = new Date(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  /* 邮箱脱敏：zhangsan@qq.com → z***@qq.com
     规则和 check.sh 认的格式一致：首字符 + *** + @域名 */
  function maskEmail(v) {
    v = v.trim();
    var m = /^([^*@\s]+)@([^*@\s]+)$/.exec(v);
    if (!m) return v;                       // 已经脱敏过（带 *）或不是邮箱，原样返回
    return m[1].charAt(0) + '***@' + m[2];
  }

  function addRow(r) {
    r = r || {};
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td><input data-f="name" placeholder="张**"></td>' +
      '<td><input data-f="amount" type="number" min="0" step="1" placeholder="100"></td>' +
      '<td><input data-f="email" placeholder="z***@qq.com" inputmode="email"></td>' +
      '<td><input data-f="site" placeholder="https://example.com" inputmode="url"></td>' +
      '<td><input data-f="date" type="date"></td>' +
      '<td class="col-del"><button type="button" class="row-del" title="删除此行" aria-label="删除此行">✕</button></td>';
    tr.querySelector('[data-f=name]').value   = r.name   || '';
    tr.querySelector('[data-f=amount]').value = r.amount != null ? r.amount : '';
    tr.querySelector('[data-f=email]').value  = r.email  || '';
    tr.querySelector('[data-f=site]').value   = r.site   || '';
    tr.querySelector('[data-f=date]').value   = r.date   || today();
    rowsEl.appendChild(tr);
  }

  function collect() {
    return Array.prototype.map.call(rowsEl.querySelectorAll('tr'), function (tr) {
      var o = {};
      tr.querySelectorAll('input').forEach(function (inp) { o[inp.dataset.f] = inp.value.trim(); });
      return o;
    });
  }

  function validate(list) {
    var warns = [];
    list.forEach(function (r, i) {
      var n = i + 1;
      var empty = !r.name && !r.amount && !r.email && !r.site;
      if (empty) { warns.push('第 ' + n + ' 行是空的，生成时会自动跳过'); return; }
      if (!r.name) warns.push('第 ' + n + ' 行没填昵称');
      if (r.amount && !/^\d+(\.\d+)?$/.test(r.amount)) warns.push('第 ' + n + ' 行金额不是数字：「' + r.amount + '」');
      if (r.email && r.email.indexOf('*') === -1 && r.email.indexOf('@') !== -1)
        warns.push('第 ' + n + ' 行邮箱看起来没脱敏：「' + r.email + '」');
      if (r.date && !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) warns.push('第 ' + n + ' 行日期不是 YYYY-MM-DD');
    });
    return warns;
  }

  function generate() {
    var list = collect();

    // 邮箱输入框失焦后自动脱敏；生成时再兜底一遍
    list.forEach(function (r) { if (r.email) r.email = maskEmail(r.email); });

    var warns = validate(list);
    warnEl.classList.toggle('show', warns.length > 0);
    warnEl.innerHTML = warns.length ? '<b>⚠ 有 ' + warns.length + ' 处要检查：</b><br>' + warns.join('<br>') : '';

    var kept = list.filter(function (r) { return r.name || r.amount || r.email || r.site; });
    var count = kept.length;
    var total = kept.reduce(function (s, r) { return s + (parseFloat(r.amount) || 0); }, 0);
    $('#statCount').textContent = count;
    $('#statTotal').textContent = total;

    var lines = kept.map(function (r) {
      var amount = parseFloat(r.amount) || 0;
      var seg = [
        "name: " + JSON.stringify(r.name || ''),
        "amount: " + amount,
        "email: " + JSON.stringify(r.email || '')
      ];
      if (r.site) seg.push("site: " + JSON.stringify(r.site));
      seg.push("date: " + JSON.stringify(r.date || ''));
      return '  { ' + seg.join(', ') + ' }';
    });

    var now = new Date();
    var stamp = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') +
                '-' + String(now.getDate()).padStart(2, '0') + ' ' +
                String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

    outEl.value =
      '/* 赞助名单数据 —— 由 admin 后台管理页生成于 ' + stamp + '\n' +
      ' * 纯静态数据，donate.html 直接读取本文件渲染；后台可直存 GitHub 自动部署，或手动替换同名文件。\n' +
      ' * 邮箱必须是脱敏形式（z***@qq.com），完整邮箱不要写进这个文件——它是公开可下载的。\n' +
      ' * site 只接受 http(s)，渲染为 rel="sponsored nofollow noopener" 的外链。\n' +
      ' * 排序不用管，赞助页会自动按 date 倒序。 */\n' +
      'window.SPONSORS = [\n' + (lines.join(',\n') || '') + (lines.length ? '\n' : '') + '];\n';
  }

  /* ─── 事件 ─── */
  rowsEl.addEventListener('input', generate);
  rowsEl.addEventListener('change', generate);  // date/number 控件在某些浏览器走 change
  rowsEl.addEventListener('click', function (e) {
    if (e.target.classList.contains('row-del')) {
      e.target.closest('tr').remove();
      generate();
    }
  });
  rowsEl.addEventListener('blur', function (e) {
    // 邮箱框离开焦点时自动脱敏，闪一下绿框告诉用户「我帮你改了」
    if (e.target.dataset.f === 'email') {
      var masked = maskEmail(e.target.value);
      if (masked !== e.target.value.trim()) {
        e.target.value = masked;
        e.target.classList.add('masked-flash');
        setTimeout(function () { e.target.classList.remove('masked-flash'); }, 900);
        generate();
      }
    }
  }, true);

  $('#addRow').addEventListener('click', function () { addRow(); generate(); });
  $('#reload').addEventListener('click', function () { location.reload(); });

  function copyText(text, btn) {
    var done = function () {
      var old = btn.textContent; btn.textContent = '✓ 已复制';
      setTimeout(function () { btn.textContent = old; }, 1600);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done);
    else {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (_) {}
      document.body.removeChild(ta);
    }
  }

  $('#copyBtn').addEventListener('click', function () { copyText(outEl.value, this); });

  $('#dlBtn').addEventListener('click', function () {
    var blob = new Blob([outEl.value], { type: 'text/javascript;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sponsors.js';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });

  /* ─── 保存结果区（本站直存 / GitHub 共用）+ 两个保存按钮 ─── */
  var ghRes = $('#spGhResult');
  function showGhRes(html, kind) {
    ghRes.innerHTML = html;
    ghRes.className = 'gh-result show ' + kind;
  }
  function busy(btn, text) {
    btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = text;
  }
  function idle(btn) { btn.disabled = false; btn.textContent = btn.dataset.label; }

  var srvBtn = $('#srvSaveSp');
  srvBtn.addEventListener('click', function () {
    generate();  // 提交前确保输出区是最新内容（顺带再兜一遍邮箱脱敏）
    var btn = this;
    busy(btn, '⏳ 保存中…');
    showGhRes('⏳ 正在覆盖服务器上的 js/sponsors.js …', '');
    window.serverSave('sponsors.js', outEl.value)
      .then(function (r) {
        showGhRes('✓ 已覆盖服务器 <code>js/' + r.saved + '</code>（' + r.bytes + ' 字节，' +
          (r.at || '') + '），<b>kefu.qqmu.com 刷新即生效</b>。' +
          '<br>提示：本次改动只在服务器上，方便时可再点「☁️ 保存到 GitHub」同步回仓库，避免下次 git pull 覆盖回去。' +
          (r.backup ? ' 旧文件已备份为 js/' + r.saved + '.bak。' : ''), 'ok');
      })
      .catch(function (e) { showGhRes('✗ ' + e.message, 'bad'); })
      .then(function () { idle(btn); });
  });

  /* ─── 云端直存：直接提交回 GitHub 仓库 ─── */
  var ghBtn = $('#ghSaveSp');
  ghBtn.addEventListener('click', function () {
    generate();  // 提交前确保输出区是最新内容（顺带再兜一遍邮箱脱敏）
    var btn = this;
    busy(btn, '⏳ 提交中…');
    showGhRes('⏳ 正在提交到 GitHub…', '');
    window.githubSave('js/sponsors.js', outEl.value, 'chore: 更新赞助名单（官网后台提交）')
      .then(function (r) {
        var c = r.commit || {};
        var shortSha = c.sha ? c.sha.slice(0, 7) : '';
        showGhRes(
          '✓ 已提交到仓库' + (shortSha ? '（<code>' + shortSha + '</code>）' : '') + '：' +
          (c.html_url ? '<a href="' + c.html_url + '" target="_blank" rel="noopener">查看本次提交</a> · ' : '') +
          '<a href="https://github.com/' + encodeURIComponent(r.owner) + '/' + encodeURIComponent(r.repo) +
          '/actions" target="_blank" rel="noopener">查看部署进度</a><br>' +
          'GitHub Pages 约 1 分钟后自动更新；kefu.qqmu.com 若由 git pull 部署，拉取后同步。', 'ok');
      })
      .catch(function (e) {
        if (e.code === 'NO_TOKEN') {
          var t = document.querySelector('#ghToken');
          if (t) { t.focus(); t.scrollIntoView({ block: 'center' }); }
        }
        showGhRes('✗ ' + e.message, 'bad');
      })
      .then(function () { idle(btn); });
  });

  /* ─── 初始化 ─── */
  if (!data.length) {
    warnEl.classList.add('show');
    warnEl.innerHTML = '<b>提示：</b>当前没读到名单数据（js/sponsors.js 为空或缺失），从空名单开始编辑即可。';
  }
  data.forEach(addRow);
  if (!data.length) addRow();
  generate();
})();
</script>

<script>
/* ─── 友情链接管理（生成 js/friends.js）─── 独立一段，和赞助名单互不干扰 */
(function () {
  'use strict';
  // 域名锁生效时整个后台不初始化（内容也已被 CSS 隐藏）
  if (document.documentElement.getAttribute('data-admin-locked') === '1') return;
  var $ = function (s) { return document.querySelector(s); };

  var rowsEl = $('#fRows'), outEl = $('#fOut'), warnEl = $('#fWarnBox');
  var data = (window.FRIENDS && window.FRIENDS.slice()) || [];

  // 和 js/main.js 渲染端同一道规则：只放行 http(s)，漏协议补 https；
  // 图标允许站内路径（assets/friends/、images/ 开头或根路径 /）
  function normUrl(v, allowSiteRelative) {
    v = (v || '').trim();
    if (!v) return '';
    if (allowSiteRelative && /^(assets\/friends\/|images\/|\/)/.test(v)) return v;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = 'https://' + v;
    try {
      var u = new URL(v);
      return (u.protocol === 'http:' || u.protocol === 'https:') ? u.href : '';
    } catch (_) { return ''; }
  }

  function addRow(r) {
    r = r || {};
    var tr = document.createElement('tr');
    tr.innerHTML =
      '<td><input data-f="name" placeholder="沐编程"></td>' +
      '<td><input data-f="icon" placeholder="https://…/favicon.ico 或 assets/friends/x.png"></td>' +
      '<td><input data-f="url" placeholder="https://www.qqmu.com" inputmode="url"></td>' +
      '<td><input data-f="desc" placeholder="一句话介绍这个站点"></td>' +
      '<td class="col-show"><input type="checkbox" data-f="visible" checked></td>' +
      '<td class="col-del"><button type="button" class="row-del" title="删除此行" aria-label="删除此行">✕</button></td>';
    tr.querySelector('[data-f=name]').value = r.name || '';
    tr.querySelector('[data-f=icon]').value = r.icon || '';
    tr.querySelector('[data-f=url]').value  = r.url  || '';
    tr.querySelector('[data-f=desc]').value = r.desc || '';
    tr.querySelector('[data-f=visible]').checked = r.visible !== false;
    rowsEl.appendChild(tr);
  }

  function collect() {
    return Array.prototype.map.call(rowsEl.querySelectorAll('tr'), function (tr) {
      var o = {};
      tr.querySelectorAll('input[data-f]').forEach(function (inp) {
        o[inp.dataset.f] = inp.type === 'checkbox' ? inp.checked : inp.value.trim();
      });
      return o;
    });
  }

  function generate() {
    var list = collect();
    var warns = [];

    list.forEach(function (r, i) {
      var n = i + 1;
      var empty = !r.name && !r.url && !r.icon && !r.desc;
      if (empty) return;  // 空行直接跳过，不警告
      if (!r.name) warns.push('第 ' + n + ' 行没填网站名');
      if (!r.url) warns.push('第 ' + n + ' 行没填网站链接');
      else if (!normUrl(r.url)) warns.push('第 ' + n + ' 行链接不是合法的 http(s) 地址：「' + r.url + '」');
      if (r.icon && !normUrl(r.icon, true))
        warns.push('第 ' + n + ' 行图标地址不合法（http(s) 地址或 assets/friends/、images/ 开头的站内路径）：「' + r.icon + '」');
    });
    warnEl.classList.toggle('show', warns.length > 0);
    warnEl.innerHTML = warns.length ? '<b>⚠ 有 ' + warns.length + ' 处要检查：</b><br>' + warns.join('<br>') : '';

    var kept = list.filter(function (r) { return r.name || r.url || r.icon || r.desc; });
    var visibleCount = kept.filter(function (r) { return r.visible && r.name && normUrl(r.url); }).length;
    $('#fStatCount').textContent = kept.length;
    $('#fStatVisible').textContent = visibleCount;

    var lines = kept.map(function (r) {
      var seg = ["name: " + JSON.stringify(r.name || '')];
      if (r.icon) seg.push("icon: " + JSON.stringify(normUrl(r.icon, true)));
      seg.push("url: " + JSON.stringify(normUrl(r.url) || r.url));
      if (r.desc) seg.push("desc: " + JSON.stringify(r.desc));
      seg.push("visible: " + (r.visible ? 'true' : 'false'));
      return '  { ' + seg.join(', ') + ' }';
    });

    var now = new Date();
    var stamp = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') +
                '-' + String(now.getDate()).padStart(2, '0') + ' ' +
                String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

    outEl.value =
      '/* 友情链接数据 —— 由 admin 后台管理页生成于 ' + stamp + '\n' +
      ' * 只在首页底部展示；无可见记录时整个区块不渲染。\n' +
      ' * url/icon 只接受 http(s)（图标另允许 assets/friends/、images/ 开头的站内路径）；\n' +
      ' * visible:false 等于临时下线；顺序就是数组顺序。 */\n' +
      'window.FRIENDS = [\n' + (lines.join(',\n') || '') + (lines.length ? '\n' : '') + '];\n';
  }

  rowsEl.addEventListener('input', generate);
  rowsEl.addEventListener('change', generate);
  rowsEl.addEventListener('click', function (e) {
    if (e.target.classList.contains('row-del')) {
      e.target.closest('tr').remove();
      generate();
    }
  });
  $('#fAddRow').addEventListener('click', function () { addRow(); generate(); });

  function copyText(text, btn) {
    var done = function () {
      var old = btn.textContent; btn.textContent = '✓ 已复制';
      setTimeout(function () { btn.textContent = old; }, 1600);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done);
    else {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (_) {}
      document.body.removeChild(ta);
    }
  }
  $('#fCopyBtn').addEventListener('click', function () { copyText(outEl.value, this); });
  $('#fDlBtn').addEventListener('click', function () {
    var blob = new Blob([outEl.value], { type: 'text/javascript;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'friends.js';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });

  /* ─── 保存结果区（本站直存 / GitHub 共用）+ 两个保存按钮 ─── */
  var ghRes = $('#frGhResult');
  function showGhRes(html, kind) {
    ghRes.innerHTML = html;
    ghRes.className = 'gh-result show ' + kind;
  }
  function busy(btn, text) {
    btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = text;
  }
  function idle(btn) { btn.disabled = false; btn.textContent = btn.dataset.label; }

  var srvBtn = $('#srvSaveFr');
  srvBtn.addEventListener('click', function () {
    generate();
    var btn = this;
    busy(btn, '⏳ 保存中…');
    showGhRes('⏳ 正在覆盖服务器上的 js/friends.js …', '');
    window.serverSave('friends.js', outEl.value)
      .then(function (r) {
        showGhRes('✓ 已覆盖服务器 <code>js/' + r.saved + '</code>（' + r.bytes + ' 字节，' +
          (r.at || '') + '），<b>kefu.qqmu.com 刷新即生效</b>。' +
          '<br>提示：本次改动只在服务器上，方便时可再点「☁️ 保存到 GitHub」同步回仓库，避免下次 git pull 覆盖回去。' +
          (r.backup ? ' 旧文件已备份为 js/' + r.saved + '.bak。' : ''), 'ok');
      })
      .catch(function (e) { showGhRes('✗ ' + e.message, 'bad'); })
      .then(function () { idle(btn); });
  });

  /* ─── 云端直存：直接提交回 GitHub 仓库 ─── */
  var ghBtn = $('#ghSaveFr');
  ghBtn.addEventListener('click', function () {
    generate();
    var btn = this;
    busy(btn, '⏳ 提交中…');
    showGhRes('⏳ 正在提交到 GitHub…', '');
    window.githubSave('js/friends.js', outEl.value, 'chore: 更新友情链接（官网后台提交）')
      .then(function (r) {
        var c = r.commit || {};
        var shortSha = c.sha ? c.sha.slice(0, 7) : '';
        showGhRes(
          '✓ 已提交到仓库' + (shortSha ? '（<code>' + shortSha + '</code>）' : '') + '：' +
          (c.html_url ? '<a href="' + c.html_url + '" target="_blank" rel="noopener">查看本次提交</a> · ' : '') +
          '<a href="https://github.com/' + encodeURIComponent(r.owner) + '/' + encodeURIComponent(r.repo) +
          '/actions" target="_blank" rel="noopener">查看部署进度</a><br>' +
          'GitHub Pages 约 1 分钟后自动更新；kefu.qqmu.com 若由 git pull 部署，拉取后同步。', 'ok');
      })
      .catch(function (e) {
        if (e.code === 'NO_TOKEN') {
          var t = document.querySelector('#ghToken');
          if (t) { t.focus(); t.scrollIntoView({ block: 'center' }); }
        }
        showGhRes('✗ ' + e.message, 'bad');
      })
      .then(function () { idle(btn); });
  });

  if (!data.length) {
    warnEl.classList.add('show');
    warnEl.innerHTML = '<b>提示：</b>当前没有友链数据（js/friends.js 为空或缺失），从空表格开始添加即可。';
  }
  data.forEach(addRow);
  if (!data.length) addRow();
  generate();
})();
</script>
</body>
</html>

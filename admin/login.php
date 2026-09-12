<?php
require_once __DIR__ . '/auth.php';
kefu_session_start();

$cfg       = kefu_load_config();
$cfgPath   = kefu_config_existing_path();
$configured = (bool)$cfg;

// 已登录就别再停在登录页
if (kefu_is_logged_in() || !empty($_SERVER['REMOTE_USER'])) {
    header('Location: index.php', true, 302);
    exit;
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_POST['csrf']) || !isset($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'], (string)$_POST['csrf'])) {
        $error = '会话已过期，请重新提交。';
    } elseif (!$configured) {
        $error = '登录尚未启用：服务器上还没有凭证配置文件。';
    } else {
        list($ok, $msg) = kefu_attempt_login(
            (string)($_POST['username'] ?? ''),
            (string)($_POST['password'] ?? '')
        );
        if ($ok) {
            $next = (string)($_GET['next'] ?? '');
            // 只允许跳本站 /admin/ 内的相对地址
            if ($next !== '' && strpos($next, '/admin/') === 0 && strpos($next, '//') === false) {
                header('Location: ' . $next, true, 302);
            } else {
                header('Location: index.php', true, 302);
            }
            exit;
        }
        $error = $msg;
    }
}

if (empty($_SESSION['csrf'])) {
    $_SESSION['csrf'] = bin2hex(random_bytes(16));
}

// 登录失败统一 401，方便日志/限流识别
if ($error) http_response_code(401);
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="robots" content="noindex, nofollow" />
<meta name="theme-color" content="#4f46e5" />
<title>登录 · 智能客服官网后台</title>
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
body {
  --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  min-height: 100vh; display: grid; place-items: center;
  padding: 24px; background: var(--bg-soft);
}
.login-card {
  width: 100%; max-width: 400px;
  background: var(--bg); border: 1px solid var(--line);
  border-radius: 16px; padding: 34px 30px 28px;
  box-shadow: var(--shadow-lg);
}
.login-logo { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 17px; justify-content: center; }
.login-logo .logo-mark { font-size: 26px; }
.login-sub { text-align: center; color: var(--ink-mute); font-size: 13px; margin: 8px 0 26px; }
.login-card label { display: block; font-size: 13px; font-weight: 600; color: var(--ink-soft); margin: 0 0 6px; }
.login-card input[type="text"], .login-card input[type="password"] {
  width: 100%; box-sizing: border-box;
  padding: 11px 13px; font-size: 15px; font-family: inherit;
  color: var(--ink); background: var(--bg-soft);
  border: 1px solid var(--line); border-radius: 10px; margin-bottom: 16px;
}
.login-card input:focus { outline: none; border-color: var(--brand); }
.login-btn {
  width: 100%; padding: 12px; font-size: 15px; font-weight: 700;
  border: 0; border-radius: 10px; cursor: pointer;
  background: linear-gradient(135deg, var(--brand), var(--brand-light));
  color: #fff; box-shadow: 0 8px 24px rgba(79, 70, 229, .3);
}
.login-btn:active { transform: translateY(1px); }
.login-err {
  display: none; margin-bottom: 16px; padding: 10px 13px;
  border-radius: 10px; font-size: 13px; line-height: 1.7;
  border: 1px solid var(--bad, #dc2626);
  background: color-mix(in srgb, var(--bad, #dc2626) 8%, var(--bg));
  color: var(--bad, #dc2626);
}
.login-err.show { display: block; }
.login-foot { margin-top: 22px; text-align: center; font-size: 12.5px; color: var(--ink-mute); line-height: 1.8; }
.login-foot a { color: var(--brand); font-weight: 600; }
.setup {
  font-family: var(--mono); font-size: 12px; line-height: 1.8;
  background: var(--bg-soft); border: 1px solid var(--line);
  border-radius: 10px; padding: 12px 14px; margin-top: 14px;
  color: var(--ink-soft); overflow-x: auto; white-space: pre;
}
[data-theme="dark"] .login-err { color: #f87171; }
</style>
</head>
<body>
<div class="login-card">
  <div class="login-logo"><span class="logo-mark">🤖</span><span>智能客服官网后台</span></div>
  <p class="login-sub">赞助名单 / 友情链接管理 · 请先登录</p>

  <?php if (!$configured): ?>
    <div class="login-err show">
      登录尚未启用：服务器上找不到凭证配置文件。请在服务器创建
      <code>kefu-admin.config.php</code>（放在网站根目录的上一级最稳），内容形如：
      <div class="setup">&lt;?php
return [
  'user' =&gt; '你的账号',
  'hash' =&gt; 'password_hash() 生成的 $2y$ 哈希',
];</div>
      完整步骤见 <code>admin/nginx-auth.example.conf</code> 与仓库 README。
    </div>
  <?php else: ?>
    <?php if ($error): ?><div class="login-err show"><?php echo htmlspecialchars($error, ENT_QUOTES, 'UTF-8'); ?></div><?php endif; ?>
    <form method="post" action="" autocomplete="off">
      <input type="hidden" name="csrf" value="<?php echo htmlspecialchars($_SESSION['csrf'], ENT_QUOTES, 'UTF-8'); ?>" />
      <label for="u">账号</label>
      <input id="u" name="username" type="text" required autofocus
             value="<?php echo htmlspecialchars((string)($_POST['username'] ?? ''), ENT_QUOTES, 'UTF-8'); ?>" />
      <label for="p">密码</label>
      <input id="p" name="password" type="password" required />
      <button class="login-btn" type="submit">登 录</button>
    </form>
    <div class="login-foot">
      连续输错 <?php echo KEFU_MAX_FAILS; ?> 次将锁定 15 分钟<br />
      <a href="../index.html">← 返回网站</a>
    </div>
  <?php endif; ?>
</div>
</body>
</html>

<?php
/* ══════════════════════════════════════════════════════════════════
 * 官网后台 · 登录会话库（login.php / index.php / save.php 共用）
 * ══════════════════════════════════════════════════════════════════
 *
 * 凭证不在代码里、也不在公开仓库中：从下面两个位置之一读取配置数组
 *   ['user' => '账号名', 'hash' => '$2y$...'] （hash 由 password_hash 生成）
 *   ① 站点根目录【之外】：../kefu-admin.config.php（首选，URL 永远够不到）
 *   ② admin/auth.local.php（兜底，Nginx 必须拒绝 dotfile/该文件的下载）
 *
 * 直接用浏览器请求本文件什么都不返回。
 */

if (basename($_SERVER['SCRIPT_NAME'] ?? '') === basename(__FILE__)) {
    http_response_code(404);
    exit;
}

const KEFU_SESSION_NAME = 'KefuAdminSess';
const KEFU_LOGIN_KEY    = 'kefu_admin_ok';
const KEFU_FAIL_KEY     = 'kefu_admin_fails';
const KEFU_LOCK_KEY     = 'kefu_admin_lock_until';
const KEFU_MAX_FAILS    = 8;          // 连续失败次数上限
const KEFU_LOCK_SECONDS = 900;        // 触发后锁定 15 分钟

/* 配置查找路径（顺序即优先级） */
function kefu_config_paths() {
    return array(
        dirname(__DIR__) . '/../kefu-admin.config.php',  // 网站根目录的上一级
        dirname(__DIR__) . '/kefu-admin.config.php',     // 网站根目录下（次之）
        __DIR__ . '/auth.local.php',                     // admin/ 目录内（兜底）
    );
}

function kefu_load_config() {
    static $cache = null;
    if ($cache !== null) return $cache;
    foreach (kefu_config_paths() as $p) {
        if (is_file($p)) {
            $c = @include $p;
            if (is_array($c) && !empty($c['user']) && !empty($c['hash'])) {
                return $cache = $c;
            }
        }
    }
    return $cache = array();  // 空数组 = 尚未配置
}

/* 配置文件放在 webroot 之外时也能被 include；若被 open_basedir 限制，
   把配置改用 admin/auth.local.php 兜底路径即可。 */
function kefu_config_existing_path() {
    foreach (kefu_config_paths() as $p) {
        if (is_file($p)) return $p;
    }
    return null;
}

function kefu_session_start() {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https')
        || (($_SERVER['SERVER_PORT'] ?? '') == 443);
    session_name(KEFU_SESSION_NAME);
    session_set_cookie_params(array(
        'lifetime' => 0,
        'path'     => '/admin/',
        'domain'   => '',
        'secure'   => $https,
        'httponly' => true,
        'samesite' => 'Lax',
    ));
    session_start();
}

function kefu_is_logged_in() {
    kefu_session_start();
    return !empty($_SESSION[KEFU_LOGIN_KEY]);
}

function kefu_current_user() {
    kefu_session_start();
    return $_SESSION['kefu_admin_user'] ?? ($_SERVER['REMOTE_USER'] ?? '');
}

/* 未登录访问后台页 → 跳登录页（带上来源，登录后回来） */
function kefu_require_login() {
    if (kefu_is_logged_in()) return;
    if (!empty($_SERVER['REMOTE_USER'])) return;  // 兼容 Nginx auth_basic 已登录
    $to = '/admin/login.php';
    $here = $_SERVER['REQUEST_URI'] ?? '';
    // 只接受站内相对路径，避免开放重定向
    if ($here && strpos($here, '/admin/') === 0 && strpos($here, 'login.php') === false) {
        $to .= '?next=' . urlencode($here);
    }
    header('Location: ' . $to, true, 302);
    exit;
}

/* 登录接口（login.php 调用）。返回 [bool, string] */
function kefu_attempt_login($user, $pass) {
    kefu_session_start();
    $cfg = kefu_load_config();
    if (!$cfg) {
        return array(false, '服务器尚未配置登录凭证（auth.local.php 缺失），请联系站长按 nginx-auth.example.conf 说明创建。');
    }

    // 简单的失败次数锁定（基于会话；建议生产再叠加 Nginx limit_req，见配置示例）
    $until = intval($_SESSION[KEFU_LOCK_KEY] ?? 0);
    if ($until > time()) {
        return array(false, '失败次数过多，请 ' . ($until - time()) . ' 秒后再试。');
    }

    $userOk = is_string($user) && hash_equals((string)$cfg['user'], $user);
    $passOk = is_string($pass) && password_verify($pass, (string)$cfg['hash']);

    if ($userOk && $passOk) {
        session_regenerate_id(true);                 // 防会话固定
        $_SESSION[KEFU_LOGIN_KEY]  = true;
        $_SESSION['kefu_admin_user'] = $user;
        unset($_SESSION[KEFU_FAIL_KEY], $_SESSION[KEFU_LOCK_KEY]);
        return array(true, '');
    }

    $fails = intval($_SESSION[KEFU_FAIL_KEY] ?? 0) + 1;
    $_SESSION[KEFU_FAIL_KEY] = $fails;
    if ($fails >= KEFU_MAX_FAILS) {
        $_SESSION[KEFU_LOCK_KEY] = time() + KEFU_LOCK_SECONDS;
        return array(false, '账号或密码错误次数过多，已锁定 15 分钟。');
    }
    // 恒定耗时，减少用户名枚举/计时侧信道
    usleep(300000);
    return array(false, '账号或密码错误（第 ' . $fails . ' 次失败，连续 ' . KEFU_MAX_FAILS . ' 次将锁定 15 分钟）。');
}

function kefu_logout() {
    kefu_session_start();
    $_SESSION = array();
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000,
            $p['path'], $p['domain'], $p['secure'], $p['httponly']);
    }
    session_destroy();
}

/* 供 save.php 判断「写操作是否已获授权」：PHP 会话 或 Nginx auth_basic 任一即可 */
function kefu_write_authorized() {
    return kefu_is_logged_in() || !empty($_SERVER['REMOTE_USER']);
}

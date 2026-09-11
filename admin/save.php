<?php
/* ══════════════════════════════════════════════════════════════════
 * 官网后台 · 数据文件直存接口（唯一的服务端写入点）
 * ══════════════════════════════════════════════════════════════════
 *
 * 作用：后台页面点「保存到本站」时，由本接口直接覆盖
 *       ../js/sponsors.js 或 ../js/friends.js，kefu.qqmu.com 立即生效，
 *       无需下载、无需令牌、无需 git pull。
 *
 * 安全模型（四层，缺一不可，Nginx 配置见 nginx-auth.example.conf）：
 *   1. Nginx auth_basic：未登录请求根本到不了 PHP（401 由服务器拦截）；
 *   2. REMOTE_USER 必须存在 —— 本文件只在带 fastcgi_param REMOTE_USER
 *      $remote_user 的 location 里才能工作，裸放到别处会直接拒绝写入；
 *   3. X-ICS-Admin 自定义头：跨站表单/CSRF 发不出自定义头（会触发 CORS
 *      预检并被拦），等于一道同源校验；
 *   4. 白名单 + 内容结构校验：文件名只允许 sponsors.js / friends.js，
 *      内容必须是「window.SPONSORS/FRIENDS = [ ... ];」且 sponsors
 *      不允许出现未脱敏邮箱。
 *
 * 这个文件不含任何密钥，可以放进公开仓库；真正的门是上面第 1、2 层。
 * 写入是原子替换（临时文件 rename），旧文件保留一份 .bak 兜底。
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function reply($ok, $msg = '', $extra = array(), $code = null) {
    http_response_code($code !== null ? $code : ($ok ? 200 : 400));
    echo json_encode(array_merge(
        array('ok' => (bool)$ok, 'error' => $ok ? null : $msg),
        $extra
    ), JSON_UNESCAPED_UNICODE);
    exit;
}

/* 只接受 POST（GET 直接 405，不暴露任何信息） */
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    reply(false, '只接受 POST 请求', array(), 405);
}

/* 第 2 层：必须经过 Nginx auth_basic 并把登录用户名传进来 */
if (empty($_SERVER['REMOTE_USER'])) {
    reply(false, '未检测到登录环境（REMOTE_USER 为空）：本接口必须放在带 auth_basic 与 fastcgi_param REMOTE_USER 的 location 中，已拒绝写入。', array(), 403);
}

/* 第 3 层：自定义头，跨站简单请求无法携带 */
if (empty($_SERVER['HTTP_X_ICS_ADMIN'])) {
    reply(false, '缺少管理标识头（X-ICS-Admin），拒绝写入。', array(), 403);
}

/* 同源校验（双保险）：Origin/Referer 的主机必须和本站一致 */
$origin = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
if ($origin !== '') {
    $ohost = parse_url($origin, PHP_URL_HOST);
    $self  = $_SERVER['SERVER_NAME'] ?? '';
    if ($ohost && strcasecmp($ohost, $self) !== 0
        && $ohost !== '127.0.0.1' && $ohost !== 'localhost') {
        reply(false, '跨站来源被拒绝：' . $ohost, array(), 403);
    }
}

/* 解析 JSON 请求体 */
$body = json_decode(file_get_contents('php://input'), true);
if (!is_array($body)) {
    reply(false, '请求体不是合法 JSON');
}
$file    = isset($body['file'])    ? (string)$body['file']    : '';
$content = isset($body['content']) ? (string)$body['content'] : null;

/* 第 4 层：文件白名单 + 每类文件的结构规则 */
$rules = array(
    'sponsors.js' => array('varName' => 'window.SPONSORS', 'maskEmail' => true),
    'friends.js'  => array('varName' => 'window.FRIENDS',  'maskEmail' => false),
);
if (!isset($rules[$file])) {
    reply(false, '只允许覆盖 sponsors.js 或 friends.js，收到的是：' . $file);
}
if ($content === null || $content === '') {
    reply(false, '内容为空，拒绝写入');
}
if (strlen($content) > 300000) {
    reply(false, '内容超过 300KB，疑似异常数据');
}

$rule = $rules[$file];
$trimmed = ltrim($content);
if (strpos($trimmed, $rule['varName'] . ' =') === false
    && strpos($trimmed, $rule['varName'] . '=') === false) {
    reply(false, '内容不是「' . $rule['varName'] . ' = [...]」数据文件，拒绝写入');
}
if (!preg_match('/\];\s*$/', rtrim($content))) {
    reply(false, '内容必须以「];」结尾，拒绝写入');
}
/* 防注入：数据文件里不该出现 PHP/HTML 标签或 javascript: 协议 */
if (preg_match('/<\?|<\/?script|javascript:/i', $content)) {
    reply(false, '内容含非法片段（PHP/script 标签、javascript: 协议），拒绝写入');
}
/* 赞助名单公开可下载，完整邮箱必须在前端先脱敏；这里再拦一道 */
if ($rule['maskEmail'] && preg_match_all(
    '/[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/', $content, $m
)) {
    foreach ($m[0] as $email) {
        if (strpos($email, '*') === false) {
            reply(false, '检测到未脱敏邮箱「' . $email . '」，请先在后台输入框失焦自动脱敏后再保存');
        }
    }
}

/* 定位 ../js/（admin/ 的上一级），防目录穿越（白名单已挡，双保险） */
$dir  = dirname(__DIR__) . '/js';
$path = $dir . '/' . basename($file);
if (!is_dir($dir)) {
    reply(false, '服务器上的 js/ 目录不存在：' . $dir);
}
if (file_exists($path) && !is_writable($path)) {
    reply(false, 'js/' . $file . ' 不可写：请在宝塔把该文件（及 js 目录）权限设为运行 PHP 的用户（通常 www）可写', array(), 500);
}
if (!file_exists($path) && !is_writable($dir)) {
    reply(false, 'js/ 目录不可写，无法创建文件：请检查目录权限（chown www:www）', array(), 500);
}

/* 原子替换：写同目录临时文件 → rename；旧文件留一份 .bak */
$tmp = tempnam($dir, '.tmp-');
if ($tmp === false) {
    reply(false, '无法在 js/ 创建临时文件', array(), 500);
}
if (file_put_contents($tmp, $content, LOCK_EX) === false) {
    @unlink($tmp);
    reply(false, '写入临时文件失败', array(), 500);
}
$hadBackup = false;
if (file_exists($path)) {
    $hadBackup = @copy($path, $path . '.bak');
}
if (!@rename($tmp, $path)) {
    @unlink($tmp);
    reply(false, '替换文件失败（rename），请检查 js/ 目录权限', array(), 500);
}
@chmod($path, 0644);

reply(true, '', array(
    'saved'  => $file,
    'bytes'  => strlen($content),
    'backup' => $hadBackup,
    'at'     => date('Y-m-d H:i:s'),
    'by'     => $_SERVER['REMOTE_USER'],
));

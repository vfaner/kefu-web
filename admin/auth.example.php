<?php
/* ══════════════════════════════════════════════════════════════════
 * 后台登录凭证配置 —— 模板（这是示例文件，实际配置不要叫这个名字）
 * ══════════════════════════════════════════════════════════════════
 *
 * 真正的凭证文件【不会】进 git（.gitignore 已排除），三选一放置，
 * auth.php 按顺序查找：
 *
 *   ① 网站根目录上一级： /www/wwwroot/kefu-admin.config.php   ← 首选
 *        （URL 永远够不到，最安全；宝塔「文件」进入 /www/wwwroot/ 新建）
 *   ② 网站根目录内：     /www/wwwroot/kefu/kefu-admin.config.php
 *   ③ admin 目录内：     /www/wwwroot/kefu/admin/auth.local.php
 *
 * 生成密码哈希（服务器命令行执行，把输出的 $2y$ 字符串粘到下面 hash）：
 *
 *   php -r 'echo password_hash("你的密码", PASSWORD_DEFAULT), PHP_EOL;'
 *
 * 或者用宝塔 PHP 命令行：软件商店 → PHP 设置 → 命令行，执行同一条命令。
 * 改账号或密码：改本文件即可，立即生效，无需重启。
 * 配好后建议 chmod 640（属主 www 或 root，Nginx/PHP-FPM 用户可读即可）。
 */

return [
    // 账号（部署时换成你自己的）
    'user' => 'your-admin-name',

    // 密码哈希（不是明文密码！上面命令的输出）。
    // 下面这串是密码 "change-me-please" 的示例哈希，部署时必须替换。
    'hash' => '$2y$10$cU3U6sxLSurcwkiQpaCkQez4t7qZbxQYGqWcv/vDW8LO8urXVSdIO',
];

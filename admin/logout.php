<?php
require_once __DIR__ . '/auth.php';
kefu_logout();
header('Location: login.php?logged_out=1', true, 302);
exit;

#!/usr/bin/env bash
# ══════════════════════════════════════════════════════════════════
# 智能客服官网 · 一致性与完整性自检
#
# 纯静态手写站，没有构建步骤 —— 导航栏和页脚在 7 个 HTML 里各存一份。
# 好处是「你编辑的文件就是线上的文件」，代价是它们会漂移。
# 这个脚本就是用来兜住那个代价的：改完任意页面，跑一遍。
#
#   ./check.sh
#
# 退出码 0 = 全部通过，非 0 = 有问题（可直接用在 CI 里）
# ══════════════════════════════════════════════════════════════════
set -uo pipefail
cd "$(dirname "$0")"

PAGES=(index.html features.html preview.html quickstart.html deploy.html faq.html donate.html)
FAIL=0

pass() { printf '  \033[32m✓\033[0m %s\n' "$1"; }
skip() { printf '  \033[33m-\033[0m %s\n' "$1"; }
fail() { printf '  \033[31m✗\033[0m %s\n' "$1"; FAIL=1; }
head_() { printf '\n\033[1m%s\033[0m\n' "$1"; }

# ─── 1. 页面都在 ────────────────────────────────────────────
head_ "1. 页面文件"
for p in "${PAGES[@]}"; do
  [ -f "$p" ] && pass "$p" || fail "$p 不存在"
done

# ─── 2. 导航栏 / 页脚跨页面一致 ─────────────────────────────
# 导航里唯一允许的差异就是当前页的 class="active"，比较前先抹掉它。
head_ "2. 导航栏与页脚一致性（7 个页面）"
extract() {  # $1=文件 $2=起始标记 $3=结束标记
  awk -v s="$2" -v e="$3" '$0 ~ s {f=1} f {print} $0 ~ e && f {exit}' "$1"
}
nav_hash()  { extract "$1" '^<header class="nav"' '^</header>' | sed 's/ class="active"//' | shasum | cut -d' ' -f1; }
foot_hash() { extract "$1" '^<footer[ >]' '^</footer>' | shasum | cut -d' ' -f1; }

for kind in nav foot; do
  ref=$(${kind}_hash "${PAGES[0]}")
  bad=""
  for p in "${PAGES[@]}"; do
    [ "$(${kind}_hash "$p")" = "$ref" ] || bad="$bad $p"
  done
  label=$([ "$kind" = nav ] && echo "导航栏" || echo "页脚")
  [ -z "$bad" ] && pass "$label 在 7 个页面中一致" \
                || fail "$label 与 ${PAGES[0]} 不一致：$bad"
done

# ─── 3. 每个页面恰好一个 active，且指向自己 ─────────────────
# 只在 <header> 里数 —— 文件别处（比如说明注释）提到 class="active" 不算。
head_ "3. 导航高亮指向当前页"
for p in "${PAGES[@]}"; do
  n=$(extract "$p" '^<header class="nav"' '^</header>' | grep -c 'class="active"')
  if [ "$n" != 1 ]; then fail "$p 有 $n 个 class=\"active\"（应为 1）"; continue; fi
  grep -q "href=\"$p\" class=\"active\"" "$p" \
    && pass "$p" || fail "$p 的 active 没指向自己"
done

# ─── 4. 本地资源引用都存在 ──────────────────────────────────
head_ "4. 本地资源引用"
missing=0
for p in "${PAGES[@]}"; do
  # 抓出所有 src= / href= / srcset= 里的相对路径
  grep -oE '(src|href|srcset)="[^"#]+"' "$p" \
    | sed -E 's/^[a-z]+="//; s/"$//' \
    | grep -vE '^(https?:|mailto:|tel:|#|/)' \
    | sort -u \
    | while read -r r; do
        [ -e "$r" ] || { echo "MISSING|$p|$r"; }
      done
done > /tmp/kefu_missing.$$ 2>/dev/null
if [ -s /tmp/kefu_missing.$$ ]; then
  while IFS='|' read -r _ p r; do fail "$p 引用了不存在的 $r"; done < /tmp/kefu_missing.$$
else
  pass "所有相对路径引用均存在"
fi
rm -f /tmp/kefu_missing.$$

# ─── 5. 纯本地化：零外部资源请求 ────────────────────────────
# 允许 <a href="https://…"> 这类导航链接，禁止 src / stylesheet 指向外部。
head_ "5. 前端资源纯本地化（零外部请求）"
ext=$(grep -nE '(<script[^>]+src|<link[^>]+rel="stylesheet"[^>]*href|<img[^>]+src|<source[^>]+srcset)="https?:' "${PAGES[@]}" || true)
[ -z "$ext" ] && pass "无任何外部资源引用" || { fail "发现外部资源引用："; echo "$ext"; }
cssext=$(grep -nE '@import|url\(["'\'']?https?:' css/*.css || true)
[ -z "$cssext" ] && pass "CSS 内无外部引用" || { fail "CSS 引用了外部资源："; echo "$cssext"; }

# ─── 6. SEO 元信息唯一且非空 ────────────────────────────────
head_ "6. title / description / canonical"
for tag in title description canonical; do
  case $tag in
    title)       pat='<title>[^<]*</title>' ;;
    description) pat='<meta name="description" content="[^"]*"' ;;
    canonical)   pat='<link rel="canonical" href="[^"]*"' ;;
  esac
  vals=""
  for p in "${PAGES[@]}"; do
    v=$(grep -oE "$pat" "$p" | head -1)
    if [ -z "$v" ]; then fail "$p 缺少 $tag"; continue; fi
    vals="$vals$v"$'\n'
  done
  dup=$(printf '%s' "$vals" | sort | uniq -d)
  [ -z "$dup" ] && pass "$tag 在 7 个页面中互不相同" || { fail "$tag 有重复："; echo "$dup"; }
done

# ─── 7. canonical 必须是相对地址 ────────────────────────────
# 本站双部署：独立域名 + GitHub Pages 子路径，绝对 canonical 必有一处错。
head_ "7. canonical 使用相对地址（兼容双部署）"
for p in "${PAGES[@]}"; do
  c=$(grep -oE '<link rel="canonical" href="[^"]*"' "$p" | sed -E 's/.*href="//; s/"$//')
  expect="./"; [ "$p" != index.html ] && expect="./$p"
  [ "$c" = "$expect" ] && pass "$p → $c" || fail "$p canonical 是 $c，期望 $expect"
done

# ─── 8. JS 语法检查 ─────────────────────────────────────────
head_ "8. JS 语法"
if command -v node > /dev/null 2>&1; then
  for f in js/*.js; do
    node --check "$f" 2>/dev/null && pass "$f" || fail "$f 语法错误"
  done
else
  skip "未安装 node，跳过 JS 语法检查"
fi

# ─── 9. JSON-LD 可解析 ──────────────────────────────────────
head_ "9. JSON-LD 结构化数据"
python3 - "${PAGES[@]}" <<'PY'
import json, re, sys
ok = bad = 0
for p in sys.argv[1:]:
    html = open(p, encoding='utf-8').read()
    blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
    if not blocks:
        print('  \033[31m✗\033[0m %s 没有 JSON-LD' % p); bad += 1; continue
    for i, b in enumerate(blocks):
        try:
            t = json.loads(b)['@type']
            print('  \033[32m✓\033[0m %-17s %s' % (p, t)); ok += 1
        except Exception as e:
            print('  \033[31m✗\033[0m %s 第 %d 块 JSON-LD 解析失败: %s' % (p, i + 1, e)); bad += 1
# 特定页面必须带特定类型
idx = open('index.html', encoding='utf-8').read()
faq = open('faq.html', encoding='utf-8').read()
if '"@type": "SoftwareApplication"' not in idx:
    print('  \033[31m✗\033[0m index.html 缺少 SoftwareApplication'); bad += 1
if '"@type": "FAQPage"' not in faq:
    print('  \033[31m✗\033[0m faq.html 缺少 FAQPage'); bad += 1
sys.exit(1 if bad else 0)
PY
[ $? -eq 0 ] || FAIL=1

# ─── 10. 赞助数据文件 ───────────────────────────────────────
head_ "10. 赞助名单数据"
if [ -f js/sponsors.js ]; then
  grep -q 'window.SPONSORS' js/sponsors.js && pass "js/sponsors.js 定义了 window.SPONSORS" \
                                           || fail "js/sponsors.js 里找不到 window.SPONSORS"
  grep -q 'src="js/sponsors.js"' donate.html && pass "donate.html 加载了 sponsors.js" \
                                             || fail "donate.html 没有加载 sponsors.js"
  ls=$(grep -n 'src="js/sponsors.js"' donate.html | head -1 | cut -d: -f1)
  lm=$(grep -n 'src="js/main.js"' donate.html | head -1 | cut -d: -f1)
  [ "${ls:-0}" -lt "${lm:-0}" ] && pass "sponsors.js 在 main.js 之前加载" \
                                    || fail "sponsors.js 必须排在 main.js 前面"
  # 脱敏必须在数据文件里做掉：这个文件是公开可下载的
  leak=$(grep -nE '^[[:space:]]*\{[^}]*email:[[:space:]]*['\''"][^'\''"*]+@' js/sponsors.js || true)
  [ -z "$leak" ] && pass "名单中无未脱敏邮箱" || { fail "以下邮箱看起来没脱敏（应形如 z***@qq.com）："; echo "$leak"; }
else
  fail "js/sponsors.js 不存在"
fi

# ─── 11. sitemap / robots 覆盖全部公开页 ────────────────────
head_ "11. sitemap.xml / robots.txt"
for p in "${PAGES[@]}"; do
  u="./"; [ "$p" != index.html ] && u="./$p"
  grep -qF "<loc>$u</loc>" sitemap.xml && pass "$u" || fail "sitemap.xml 缺少 $u"
done
if grep -q '/admin/' sitemap.xml; then fail "sitemap.xml 不应收录后台页"; else pass "sitemap.xml 未收录后台页"; fi
grep -q 'Disallow: /admin/' robots.txt && pass "robots.txt 已 Disallow /admin/" \
                                            || fail "robots.txt 没有禁止抓取 /admin/"
grep -q 'Sitemap: ./sitemap.xml' robots.txt && pass "robots.txt Sitemap 地址正确" \
                                             || fail "robots.txt 的 Sitemap 地址不对"

# ─── 12. 截图 Tab 与面板一一对应（preview.html）─────────────
head_ "12. 预览页 Tab / 面板对应"
python3 - <<'PY'
import re, sys
s = open('preview.html', encoding='utf-8').read()
tabs = set(re.findall(r'data-p="([^"]+)"', s))
pans = set(re.findall(r'<div class="panel[^"]*" id="([^"]+)"', s))
if tabs and tabs == pans:
    print('  \033[32m✓\033[0m %d 个 Tab 与面板完全对应（%s）' % (len(tabs), ', '.join(sorted(tabs))))
else:
    print('  \033[31m✗\033[0m Tab 与面板不匹配：仅 Tab=%s 仅面板=%s' % (tabs - pans, pans - tabs)); sys.exit(1)
PY
[ $? -eq 0 ] || FAIL=1

# ─── 13. 跨页面锚点有效 ─────────────────────────────────────
head_ "13. 跨页面锚点"
python3 - "${PAGES[@]}" <<'PYANCHOR'
import io, re, sys
pages = sys.argv[1:]
ids = {p: set(re.findall(r'\bid="([^"]+)"', io.open(p, encoding='utf-8').read())) for p in pages}
bad = 0; total = 0
for p in pages:
    html = io.open(p, encoding='utf-8').read()
    for tgt, frag in sorted(set(re.findall(r'href="([\w.-]+\.html)#([^"]+)"', html))):
        total += 1
        if tgt not in ids:
            print('  \033[31m✗\033[0m %s 链到了不存在的页面 %s' % (p, tgt)); bad += 1
        elif frag not in ids[tgt]:
            print('  \033[31m✗\033[0m %s 链到 %s#%s，但该页没有这个 id' % (p, tgt, frag)); bad += 1
        else:
            print('  \033[32m✓\033[0m %-17s -> %s#%s' % (p, tgt, frag))
if not total:
    print('  \033[33m-\033[0m 没有跨页面锚点（旧锚点由 main.js 跳转兼容）')
sys.exit(1 if bad else 0)
PYANCHOR
[ $? -eq 0 ] || FAIL=1

# ─── 14. 每页恰好一个 h1 ────────────────────────────────────
head_ "14. 每页恰好一个 h1"
for p in "${PAGES[@]}"; do
  n=$(grep -oE '<h1[ >]' "$p" | wc -l | tr -d ' ')
  [ "$n" -eq 1 ] && pass "$p 有 1 个 h1" || fail "$p 有 $n 个 h1（应为 1）"
done
# 旧版捐赠模态框应已随多页改造移除，不能有残留
modal=$(grep -l 'id="donateModal"' "${PAGES[@]}" 2>/dev/null || true)
[ -z "$modal" ] && pass "无旧版 donateModal 残留" \
                  || { fail "以下页面还残留旧版捐赠模态框："; echo "$modal"; }

# ─── 15. 面包屑文字与 BreadcrumbList 一致 ───────────────────
# Google 要求结构化数据里的 name 与页面上可见的面包屑文字一致，
# 不一致不报错，只是富摘要静默失效 —— 改菜单名最容易只改一半。
head_ "15. 面包屑文字与 JSON-LD 一致"
python3 - "${PAGES[@]}" <<'PYCRUMB'
import io, json, re, sys
bad = 0
for p in sys.argv[1:]:
    s = io.open(p, encoding='utf-8').read()
    m = re.search(r'<span>\s*/\s*</span>\s*<b[^>]*>(.*?)</b>', s, re.S)
    if not m:
        continue  # 首页没有面包屑
    crumb = m.group(1).strip()
    blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S)
    bc = None
    for b in blocks:
        try:
            d = json.loads(b)
        except Exception:
            continue
        if d.get('@type') == 'BreadcrumbList':
            bc = d
    if not bc:
        print('  \033[31m✗\033[0m %s 有面包屑但没有 BreadcrumbList' % p); bad = 1; continue
    pos2 = next((x for x in bc['itemListElement'] if x.get('position') == 2), None)
    if not pos2:
        print('  \033[31m✗\033[0m %s BreadcrumbList 缺少 position 2' % p); bad = 1; continue
    if crumb != pos2['name']:
        print('  \033[31m✗\033[0m %s 面包屑「%s」 != JSON-LD「%s」' % (p, crumb, pos2['name'])); bad = 1
        continue
    want = ('./' if p == 'index.html' else './' + p)
    item_ok = pos2.get('item') == want
    print('  \033[32m✓\033[0m %-17s 「%s」%s' % (p, crumb, '' if item_ok else '（item 不是 %s）' % want))
    if not item_ok: bad = 1
sys.exit(1 if bad else 0)
PYCRUMB
[ $? -eq 0 ] || FAIL=1

# ─── 16. 同一张图别在一页里出现两次 ────────────────────────
# <picture> 里 source + img 指向同一文件是正常写法，按块去重后计数。
# github.svg 是导航/CTA 的 UI 图标，多处复用是设计使然，排除。
head_ "16. 页面内图片不重复"
python3 - "${PAGES[@]}" <<'PYIMG'
import re, sys
from collections import Counter
IGNORE = {'assets/github.svg', 'assets/favicon.svg'}
bad = 0
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    blocks = re.findall(r'<picture\b.*?</picture>|<img\b[^>]*>', s, re.S)
    shown = [set(re.findall(r'(?:src|srcset)="([^"]*)"', b)) for b in blocks]
    n = Counter(f for imgs in shown for f in imgs if f not in IGNORE)
    dup = [f for f, c in n.items() if c > 1]
    if dup:
        print(f'  \033[31m✗\033[0m {p} 重复使用：{", ".join(dup)}'); bad = 1
    else:
        print(f'  \033[32m✓\033[0m {p:19} {len(blocks)} 处图片无重复')
sys.exit(1 if bad else 0)
PYIMG
[ $? -eq 0 ] || FAIL=1

# ─── 17. 后台页 admin/ ─────────────────────────────────────
# 不进 PAGES —— 导航/页脚/sitemap 那套公开站检查不该套到它头上。
# 门是服务器上的 PHP 会话登录（login.php + auth.php，凭证文件在 webroot 之外），
# 可叠加 Nginx auth_basic；详见 admin/nginx-auth.example.conf。
head_ "17. 后台页 admin/"
ADMIN=admin/index.php
if [ -f "$ADMIN" ]; then
  pass "admin/index.php 存在（PHP 登录页后台）"
  [ ! -f admin/index.html ] \
    && pass "旧 admin/index.html 已移除（避免绕过登录守卫）" \
    || fail "admin/index.html 仍存在，可能绕过 PHP 登录，应删除"
  head -10 "$ADMIN" | grep -q "kefu_require_login" \
    && pass "index.php 顶部有 kefu_require_login 登录守卫" \
    || fail "index.php 缺少登录守卫或位置不在文件开头"
  grep -qF "require_once __DIR__ . '/auth.php'" "$ADMIN" \
    && pass "index.php 引入 auth.php" || fail "index.php 没有引入 auth.php"
  grep -q 'name="robots" content="noindex' "$ADMIN" \
    && pass "后台页带 noindex" || fail "后台页缺少 noindex meta"
  if [ -f admin/nginx-auth.example.conf ]; then
    pass "admin/nginx-auth.example.conf 存在"
  else
    fail "缺少 admin/nginx-auth.example.conf"
  fi
  grep -oE '(src|href)="\.\./[^"#]+"' "$ADMIN" \
    | sed -E 's/^[a-z]+="//; s/"$//' | sort -u \
    | while read -r r; do
        p="${r#../}"   # ../css/style.css（相对 admin/）→ 根目录下的 css/style.css
        [ -e "$p" ] && pass "admin 引用 $r 存在" || fail "admin 引用了不存在的 $r"
      done
  # 域名锁：非白名单域名显示 404、脚本不初始化
  grep -q "data-admin-locked" "$ADMIN" \
    && pass "后台带域名锁（非 kefu.qqmu.com 显示 404）" \
    || fail "index.php 缺少域名锁 data-admin-locked"
  grep -q "kefu.qqmu.com" "$ADMIN" \
    && pass "域名锁白名单含 kefu.qqmu.com" || fail "域名锁白名单缺少正式域名"
  # GitHub 直存：浏览器走 Contents API 把数据文件提交回仓库
  grep -q 'api.github.com/repos/' "$ADMIN" \
    && pass "GitHub 直存走 Contents API" || fail "后台缺少 GitHub API 直存逻辑"
  if grep -q 'id="ghSaveSp"' "$ADMIN" && grep -q 'id="ghSaveFr"' "$ADMIN"; then
    pass "赞助/友链各有「保存到 GitHub」按钮"
  else
    fail "缺少「保存到 GitHub」按钮（ghSaveSp/ghSaveFr）"
  fi
  grep -q 'window.githubSave' "$ADMIN" \
    && pass "GitHub 直存挂在 window.githubSave" || fail "缺少 window.githubSave 定义"
  if grep -qE 'github_pat_[A-Za-z0-9_]{20,}' "$ADMIN"; then
    fail "$ADMIN 疑似硬编码了真实 GitHub 令牌（令牌只能存在站长浏览器里）"
  else
    pass "未发现硬编码 GitHub 令牌"
  fi

  # ── 登录体系：auth.php / login.php / logout.php / 凭证模板 ──
  for f in auth.php login.php logout.php auth.example.php; do
    [ -f "admin/$f" ] && pass "admin/$f 存在" || fail "缺少 admin/$f"
  done
  grep -q "password_verify" admin/auth.php \
    && pass "auth.php 用 password_verify 校验哈希密码" || fail "auth.php 缺少 password_verify"
  grep -q "session_regenerate_id" admin/auth.php \
    && pass "登录成功后 regenerate 会话 ID（防会话固定）" || fail "auth.php 缺少会话 regenerate"
  grep -q 'name="password"' admin/login.php \
    && pass "login.php 含密码表单" || fail "login.php 缺少密码输入框"
  grep -q 'hash_equals' admin/login.php \
    && pass "login.php 对 CSRF token 做恒定时间比较" || fail "login.php 缺少 CSRF 校验"
  # 真实凭证绝不能进仓库（auth.example.php 模板可以，且只许是示例哈希）
  if git ls-files --error-unmatch admin/auth.local.php >/dev/null 2>&1 \
     || git ls-files --error-unmatch kefu-admin.config.php >/dev/null 2>&1; then
    fail "真实登录凭证文件被 git 跟踪了（应只存在服务器，且已在 .gitignore）"
  else
    pass "真实凭证文件未入库（auth.local.php / kefu-admin.config.php）"
  fi
  grep -q 'auth.local.php' .gitignore && grep -q 'kefu-admin.config.php' .gitignore \
    && pass ".gitignore 排除了真实凭证文件" || fail ".gitignore 未排除凭证文件"
  # 跟踪的 PHP 文件里不许出现明文密码或真实账号
  if git grep -n -E 'r123456' -- 'admin/*.php' >/dev/null 2>&1; then
    fail "跟踪的 admin PHP 文件中出现了明文密码 r123456"
  else
    pass "admin PHP 文件中没有明文密码"
  fi
  if grep -q "'user' => 'huayula.'" admin/auth.example.php; then
    fail "auth.example.php 看起来被写成了真实凭证（模板里不能放真实账号）"
  else
    pass "auth.example.php 保持为模板"
  fi
  # 本站直存接口 admin/save.php：白名单覆盖服务器 js/ 文件
  if [ -f admin/save.php ]; then
    pass "admin/save.php 存在"
    grep -q "kefu_write_authorized" admin/save.php \
      && pass "save.php 要求登录会话/auth_basic 才允许写入" \
      || fail "save.php 缺少登录态校验"
    grep -q "HTTP_X_ICS_ADMIN" admin/save.php \
      && pass "save.php 校验 X-ICS-Admin 自定义头（CSRF 防护）" \
      || fail "save.php 缺少自定义头校验"
    grep -q "'sponsors.js'" admin/save.php && grep -q "'friends.js'" admin/save.php \
      && pass "save.php 文件白名单只含 sponsors.js / friends.js" \
      || fail "save.php 缺少文件白名单"
    if grep -qE '(htpasswd|github_pat_|BEGIN [A-Z ]*PRIVATE KEY)' admin/save.php; then
      fail "save.php 疑似含有秘密（密码/令牌/私钥）"
    else
      pass "save.php 不含任何硬编码秘密"
    fi
    if grep -q 'id="srvSaveSp"' "$ADMIN" && grep -q 'id="srvSaveFr"' "$ADMIN"; then
      pass "赞助/友链各有「保存到本站」按钮"
    else
      fail "缺少「保存到本站」按钮（srvSaveSp/srvSaveFr）"
    fi
    grep -q 'window.serverSave' "$ADMIN" \
      && pass "本站直存挂在 window.serverSave" || fail "缺少 window.serverSave 定义"
  else
    fail "admin/save.php 不存在（本站直存接口）"
  fi

  # ── Nginx 示例：只放行 4 个白名单 PHP、拒绝点文件/.bak ──
  grep -q 'index|login|logout|save' admin/nginx-auth.example.conf \
    && pass "Nginx 示例只把 4 个白名单 PHP 交给 fastcgi" \
    || fail "nginx 示例缺少 4 文件白名单 fastcgi location"
  grep -q 'fastcgi_pass' admin/nginx-auth.example.conf \
    && pass "Nginx 示例含 fastcgi_pass" || fail "nginx 示例缺少 fastcgi_pass"
  grep -q 'location ~ /\\\.' admin/nginx-auth.example.conf \
    && pass "Nginx 示例拒绝点开头文件（凭证/隐藏文件）" \
    || fail "nginx 示例未拒绝点开头文件"
  grep -q '\.bak' admin/nginx-auth.example.conf \
    && pass "Nginx 示例禁止下载 .bak 备份" || fail "nginx 示例缺少 .bak 拒绝规则"

  # 后台所有内联 <script>（无 src 的）拼起来做语法检查
  adm_js="$(mktemp -t ics-admin-inline.XXXXXX.js)"
  awk '/<script>/{f=1;next} /<\/script>/{f=0} f' "$ADMIN" > "$adm_js"
  # stdin 方式按 CommonJS 解析（mktemp 文件名没有 .js 后缀，node 会拒绝）
  if node --check < "$adm_js" 2>"$adm_js.err"; then
    pass "admin 内联脚本语法检查通过"
  else
    fail "admin 内联脚本语法错误：$(head -3 "$adm_js.err" | tr '\n' ' ')"
  fi
  rm -f "$adm_js" "$adm_js.err"
  # 所有入库 PHP 文件本机有 php 就 lint 一遍（没装自动跳过）
  if command -v php >/dev/null 2>&1; then
    for f in $(git ls-files 'admin/*.php'); do
      if php -l "$f" >/dev/null 2>&1; then pass "php -l $f 通过"; else
        fail "$f PHP 语法错误：$(php -l "$f" 2>&1 | head -1)"; fi
    done
  fi
  # GitHub Pages 发布前必须剔除整个 admin（Pages 没有 PHP）
  if [ -f .github/workflows/deploy.yml ]; then
    grep -qE 'rm -rf admin' .github/workflows/deploy.yml \
      && pass "deploy.yml 发布前剔除 admin/（Pages 上物理 404）" \
      || fail "deploy.yml 没有在上传产物前删除 admin/"
  else
    fail ".github/workflows/deploy.yml 不存在"
  fi
else
  fail "admin/index.php 不存在"
fi

# ─── 18. 友情链接数据 ──────────────────────────────────────
# 文件公开可下载、后台生成、也允许手改 —— 手改最容易留下一条 url 非法的记录，
# 渲染时会被静默丢弃（区块像「少了一张卡」），所以真的把文件执行一遍做校验。
head_ "18. 友情链接数据"
if [ -f js/friends.js ]; then
  grep -q 'window.FRIENDS' js/friends.js && pass "js/friends.js 定义了 window.FRIENDS" \
                                           || fail "js/friends.js 里找不到 window.FRIENDS"
  if grep -q 'src="js/friends.js"' index.html; then
    pass "index.html 加载了 friends.js"
    lf=$(grep -n 'src="js/friends.js"' index.html | head -1 | cut -d: -f1)
    lm=$(grep -n 'src="js/main.js"' index.html | head -1 | cut -d: -f1)
    [ "$lf" -lt "$lm" ] && pass "friends.js 在 main.js 之前加载" \
                          || fail "friends.js 必须排在 main.js 前面，否则渲染拿不到数据"
  else
    fail "index.html 没有加载 friends.js"
  fi
  grep -q 'id="friends"' index.html && pass "首页有 #friends 区块" || fail "首页缺少 #friends 区块"
  if command -v node > /dev/null 2>&1; then
    node <<'NODE'
const fs = require('fs');
let ok = true;
const say = (m) => console.log(m);
const G = '  \033[32m✓\033[0m ';
const R = '  \033[31m✗\033[0m ';
global.window = {};
try { eval(fs.readFileSync('js/sponsors.js', 'utf8')); }
catch (e) { say('  \033[31m✗\033[0m js/sponsors.js 执行失败: ' + e.message); process.exit(1); }
const sp = global.window.SPONSORS;
if (!Array.isArray(sp)) { say(R + 'window.SPONSORS 不是数组'); process.exit(1); }
sp.forEach((s, i) => {
  const where = '第 ' + (i + 1) + ' 位赞助者';
  if (typeof s.name !== 'string' || !s.name.trim()) { say(R + where + '缺少 name'); ok = false; }
  if (s.amount != null && typeof s.amount !== 'number') { say(R + where + '的 amount 不是数字'); ok = false; }
  if (s.email && /@/.test(s.email) && !s.email.includes('*')) { say(R + where + '邮箱未脱敏：' + s.email); ok = false; }
  if (s.date && !/^\d{4}-\d{2}-\d{2}$/.test(s.date)) { say(R + where + '日期不是 YYYY-MM-DD：' + s.date); ok = false; }
  if (s.site) {
    try { const u = new URL(s.site); if (u.protocol !== 'http:' && u.protocol !== 'https:') throw 0; }
    catch (_) { say(R + where + 'site 不是合法 http(s) 地址：' + s.site); ok = false; }
  }
});
if (ok) say(G + 'sponsors.js ' + sp.length + ' 条记录全部合法');

global.window = {};
try { eval(fs.readFileSync('js/friends.js', 'utf8')); }
catch (e) { say('  \033[31m✗\033[0m js/friends.js 执行失败: ' + e.message); process.exit(1); }
const list = global.window.FRIENDS;
if (!Array.isArray(list)) { say(R + 'window.FRIENDS 不是数组'); process.exit(1); }
const norm = (v, siteRelative) => {
  v = String(v == null ? '' : v).trim();
  if (!v) return '';
  if (siteRelative && /^(assets\/friends\/|images\/|\/)/.test(v)) return v;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = 'https://' + v;
  try { const u = new URL(v); return (u.protocol === 'http:' || u.protocol === 'https:') ? u.href : null; }
  catch (_) { return null; }
};
let shown = 0;
list.forEach((f, i) => {
  const where = '第 ' + (i + 1) + ' 条友链';
  if (!f || typeof f !== 'object') { say(R + where + '不是对象'); ok = false; return; }
  if (typeof f.name !== 'string' || !f.name.trim()) { say(R + where + '缺少 name'); ok = false; }
  const u = norm(f.url);
  if (!u) { say(R + where + '（' + (f.name || '?') + '）的 url 不是合法 http(s) 地址：' + f.url); ok = false; }
  if (f.icon !== undefined) { const ic = norm(f.icon, true);
    if (ic === null) { say(R + where + '（' + (f.name || '?') + '）的 icon 协议不合法：' + f.icon); ok = false; } }
  if (f.visible === true) shown++;
});
if (ok) { say(G + 'friends.js ' + list.length + ' 条记录全部合法（' + shown + ' 条可见）'); process.exit(0); }
process.exit(1);
NODE
    [ $? -eq 0 ] || FAIL=1
  fi
else
  fail "js/friends.js 不存在"
fi

# ─── 19. i18n 词条：中英键集一致，页面引用的键都存在 ────────
head_ "19. i18n 中英双语词条"
python3 - "${PAGES[@]}" <<'PYI18N'
import io, re, sys
pages = sys.argv[1:]
s = io.open('js/i18n.js', encoding='utf-8').read()
zh = s[s.index('zh: {'):s.index('en: {')]
en = s[s.index('en: {'):]
pat = re.compile(r"^\s*'([A-Za-z0-9_.]+)':", re.M)
zk, ek = set(pat.findall(zh)), set(pat.findall(en))
bad = 0
if zk == ek:
    print('  \033[32m✓\033[0m zh/en 各 %d 个键，完全对齐' % len(zk))
else:
    only_z, only_e = zk - ek, ek - zk
    if only_z: print('  \033[31m✗\033[0m 仅 zh 有的键：%s' % ', '.join(sorted(only_z))); bad = 1
    if only_e: print('  \033[31m✗\033[0m 仅 en 有的键：%s' % ', '.join(sorted(only_e))); bad = 1
used = set()
for p in pages:
    # 同时覆盖 data-i18n="k" 与 data-i18n-alt/aria-label/title/placeholder="k"
    for k in re.findall(r'data-i18n(?:-[a-z-]+)?="([^"]+)"', io.open(p, encoding='utf-8').read()):
        used.add(k)
missing = sorted(k for k in used if k not in zk)
if missing:
    print('  \033[31m✗\033[0m 页面引用了 zh 词典里没有的键：%s' % ', '.join(missing)); bad = 1
else:
    print('  \033[32m✓\033[0m 页面引用的 %d 个 data-i18n 键全部存在' % len(used))
sys.exit(1 if bad else 0)
PYI18N
[ $? -eq 0 ] || FAIL=1

# ─── 结果 ───────────────────────────────────────────────────
echo
if [ $FAIL -eq 0 ]; then
  printf '\033[42;30m 全部检查通过 \033[0m\n'
else
  printf '\033[41;37m 存在问题，见上方 ✗ \033[0m\n'
fi
exit $FAIL

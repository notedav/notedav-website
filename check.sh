#!/bin/sh
# Checks the finished build, runs in the Dockerfile. If it fails, there is no image.
set -eu
cd "$(dirname "$0")"
failed=0
fail() { echo "FAIL: $*"; failed=1; }
for f in index.html hosting.html imprint.html impressum.html privacy.html datenschutz.html 404.html favicon.svg favicon.ico apple-touch-icon.png \
         robots.txt sitemap.xml OFL.txt; do
  [ -f "dist/$f" ] || fail "dist/$f"
done
# Nothing from other servers (the privacy policy says so), except links in the text
if grep -o -E '<(script|img|iframe|source)[^>]+src="https?://[^"]+|<link[^>]+rel="(stylesheet|preload|icon|apple-touch-icon)"[^>]+href="https?://[^"]+' dist/*.html; then
  fail "embeds something from another server (see above)"
fi
# noindex only on the 404 page, the X-Robots-Tag in nginx.conf keeps previews out
for f in dist/*.html; do
  if [ "$f" = dist/404.html ]; then grep -q 'name="robots" content="noindex' "$f" || fail "noindex is missing in $f"
  else grep -q 'name="robots"' "$f" && fail "noindex left over in $f"; fi
done
# The same header and footer on every page
for f in dist/*.html; do grep -q 'class="site-header"' "$f" && grep -q 'class="site-footer"' "$f" || fail "header or footer is missing in $f"; done
# The button for day and night, and its script before the page is painted
for f in dist/*.html; do sed '/<\/head>/q' "$f" | grep -qE '<script src="/_astro/theme\.[^"]+"></script>' && grep -q 'class="theme"' "$f" || fail "button for day and night is missing in $f"; done
# The question about counting visits is on every page, hidden until consent.js shows it, and nothing counts before a yes
for f in dist/*.html; do
  grep -qE '<section class="consent"[^>]* hidden' "$f" && grep -q 'data-count="yes"' "$f" && grep -q 'data-count="no"' "$f" && grep -q 'src="/_astro/consent\.' "$f" || fail "question about counting is missing in $f"
  grep -q 'stats\.hzwd\.xyz/script' "$f" && fail "counting script without a question in $f"
done
[ "$(grep -oE "(script|connect)-src 'self' https://stats\.hzwd\.xyz;" nginx.conf | wc -l)" = 2 ] || fail "CSP blocks the counting script or its reports"
# Both fonts are in the build, the one of the site is preloaded
[ "$(ls dist/_astro/fonts/*.woff2 | wc -l)" = 2 ] || fail "fonts are missing in dist/_astro/fonts"
grep -q 'rel="preload" href="/_astro/fonts/' dist/index.html || fail "font is not preloaded"
# The home page belongs to the app: "free", the old name, the way to the list, and a single price in the teal section (plans only on /hosting)
for t in 'Free notes and checklists' 'stay&nbsp;free\|stay free' 'Android, Windows and Linux' '<b>Formerly Simple Notes Sync' '_astro/desktop-living' 'href="/hosting#list"'; do grep -q "$t" dist/index.html || fail "home page lacks: $t"; done
[ "$(grep -o '€' dist/index.html | wc -l)" = 1 ] && grep -q 'From €20 a year' dist/index.html && grep -q 'from €20' dist/hosting.html || fail "home page needs exactly one price, the same as on /hosting"
# People still search for the old name: it is in the title and in a heading
grep -q '<title>notedav (Simple Notes Sync)' dist/index.html && grep -q '<h3 id="name">[^<]*Simple Notes Sync' dist/index.html || fail "the old name is missing in the title or the heading"
# A missing screenshot already stops the build in AppImage.astro
grep -l 'undefined' dist/*.html && fail "undefined in the HTML"
# Without this marker Cloudflare replaces every mail address and loads a script
[ "$(grep -l '<!--email_off-->' dist/*.html | wc -l)" = "$(ls dist/*.html | wc -l)" ] || fail "email_off is missing"
# Placeholders that were never filled in
grep -lE '\[(Mail|Telefon|IBAN|Name|Ort|Anschrift)\]' dist/*.html && fail "placeholder in the HTML"
# Straight apostrophes in the text (typographic: ’)
grep -l -E "[a-z]'(s|t|m|ll|re|ve|d)\b" dist/*.html && fail "straight apostrophe in the text"
# Every file of our own must exist: src, srcset and preloaded files
for p in $(grep -oh -E '(src|srcset)="/[^"]+"|rel="preload" href="/[^"]+"' dist/*.html | grep -oE '/[^ ",]+' | sed 's#^/##' | sort -u); do
  [ -f "dist/$p" ] || fail "file dist/$p"
done
# Every CSS variable without a fallback must be set somewhere
for v in $(grep -oh -E 'var\(--[a-z-]+\)' dist/*.html | sort -u | sed -E 's/var\((--[a-z-]+)\)/\1/'); do
  grep -q -- "$v:" dist/*.html || fail "CSS variable $v is never set"
done
grep -l '\*/' dist/*.html && fail "comment in the delivered HTML"
# Scripts only with a hash in their name (Cloudflare caches /*.js), and never inline (CSP script-src 'self')
grep -oh -E '<script[^>]+src="/[^_][^"]*' dist/*.html && fail "script without a hash (belongs in src/scripts)"
grep -oh -E '<script>|<script type="module">' dist/*.html && fail "inline script, the CSP blocks it"
# Link preview: every page names one, and it is in the build
for f in dist/*.html; do
  og=$(grep -oE 'property="og:image" content="https?://[^/"]+/[^"]+' "$f" | sed -E 's#.*://[^/]+/##')
  [ -n "$og" ] && [ -f "dist/$og" ] || fail "link preview is missing in $f (${og:-no og:image})"
done
# Search engines: the data about the app can be read, and the legal pages name each other as translations
node -e "
const a=require('assert'),r=f=>require('fs').readFileSync('dist/'+f,'utf8'),d=f=>JSON.parse(r(f).match(/<script type=.application\/ld\+json.>(.+?)<\/script>/)[1])['@graph'].map(x=>x['@type']);
a.deepEqual(d('index.html'),['WebSite','SoftwareApplication']);a.deepEqual(d('hosting.html'),['BreadcrumbList']);
for(const [en,de] of [['imprint','impressum'],['privacy','datenschutz']])for(const f of [en,de])for(const [l,p] of [['en',en],['de',de]])a.match(r(f+'.html'),new RegExp('hreflang=\"'+l+'\" href=\"https://[^/\"]+/'+p+'\"'));
" || fail "structured data or hreflang is wrong"
grep -ohE '<meta name="description" content="[^"]{161,}"' dist/*.html && fail "description is longer than 160 characters"
# No dashes between words in the text
grep -l ' — \| – ' dist/*.html && fail "dash in the text"
node -e "const t=require('fs').readFileSync('dist/.well-known/security.txt','utf8').match(/^Expires: (.+)$/m);process.exit(t&&new Date(t[1])-Date.now()>30*864e5?0:1)" \
  || fail "security.txt is missing or expires in less than 30 days"
# Early access list: the mail carries the plan and the answers
node -e "
const a=require('assert');require('./src/scripts/early-access.js');
const m=decodeURIComponent(mail({plan:'household',today:'service',eu:'no'}));
a.match(m,/^mailto:hello@notedav\.com\?subject=Early access: Household&body=Plan: Household\r\nWhat I use today: another service\r\nI live in the EU: no\r\n/);
a.match(decodeURIComponent(mail({})),/subject=Early access: not sure yet/);
" || fail "early-access.js builds a wrong mail"
[ $failed = 0 ] && echo "check: ok"
exit $failed

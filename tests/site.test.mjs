// Static checks that enforce the requirements in docs/01-requirements.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = join(repo, 'site');
const read = (f) => readFileSync(join(root, f), 'utf8');
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const pages = walk(root).filter((f) => f.endsWith('.html')).map((f) => relative(root, f).split('\\').join('/'));
const LANGS = { ru: '', kk: 'kk/', en: 'en/' };
const homes = Object.entries(LANGS).map(([lang, dir]) => ({ lang, file: `${dir}index.html`, html: read(`${dir}index.html`) }));
const dict = (lang) => JSON.parse(readFileSync(join(repo, 'src/i18n', `${lang}.json`), 'utf8'));

test('FR-1: every home page has all required sections', () => {
  for (const { file, html } of homes) {
    for (const id of ['services', 'prices', 'how', 'order', 'faq', 'contact']) {
      assert.match(html, new RegExp(`id="${id}"`), `${file}: missing section #${id}`);
    }
  }
});

test('FR-2: price lists contain prices in tenge', () => {
  for (const { file, html } of homes) {
    const prices = html.match(/\d[\d,\u00a0]*\u00a0₸/g) || [];
    assert.ok(prices.length >= 10, `${file}: expected >= 10 prices, found ${prices.length}`);
  }
});

test('FR-3 / FR-4: order form has required fields, consent, and a label for every control', () => {
  for (const { file, html } of homes) {
    for (const id of ['name', 'phone', 'address', 'service', 'consent']) {
      assert.match(html, new RegExp(`id="${id}"`), `${file}: missing field #${id}`);
    }
    assert.match(html, /id="consent"[^>]*required/, `${file}: consent not required`);
    const ids = [...html.matchAll(/<(?:input|select|textarea)[^>]*id="([^"]+)"/g)].map((m) => m[1]);
    for (const id of ids) assert.match(html, new RegExp(`<label for="${id}"`), `${file}: no label for #${id}`);
  }
});

test('FR-8: every price tab controls an existing panel, and fonts are self-hosted', () => {
  for (const { file, html } of homes) {
    const tabs = [...html.matchAll(/role="tab"[^>]*aria-controls="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(tabs.length >= 4, `${file}: expected at least 4 price tabs`);
    for (const id of tabs) assert.match(html, new RegExp(`id="${id}" role="tabpanel"`), `${file}: missing panel ${id}`);
  }
  const css = read('css/styles.css');
  for (const [, url] of css.matchAll(/url\("\.\.\/([^"]+)"\)/g)) assert.ok(existsSync(join(root, url)), `missing font ${url}`);
  assert.doesNotMatch(css, /fonts\.(googleapis|gstatic)\.com/, 'fonts must not load from Google');
});

test('NFR-SEC-1: every page sets a CSP and loads no third-party or inline code', () => {
  for (const p of pages) {
    const html = read(p);
    assert.match(html, /http-equiv="Content-Security-Policy"/, `${p}: no CSP`);
    assert.doesNotMatch(html, /<script[^>]+src="https?:/, `${p}: external script`);
    assert.doesNotMatch(html, /<link[^>]+rel="stylesheet"[^>]+href="https?:/, `${p}: external stylesheet`);
    assert.doesNotMatch(html, /\son[a-z]+="/, `${p}: inline event handler`);
    assert.doesNotMatch(html, /<script>(?!<\/script>)/, `${p}: inline script`);
    assert.doesNotMatch(html, /fonts\.(googleapis|gstatic)\.com/, `${p}: Google Fonts`);
  }
});

test('NFR-PRIV-1: no cookies, storage, analytics or network calls in JS', () => {
  const js = read('js/main.js');
  for (const bad of ['document.cookie', 'localStorage', 'sessionStorage', 'fetch(', 'XMLHttpRequest', 'sendBeacon']) {
    assert.ok(!js.includes(bad), `main.js uses ${bad}`);
  }
});

test('NFR-A11Y-1: pages declare language, viewport, title and a main landmark', () => {
  for (const p of pages) {
    const html = read(p);
    assert.match(html, /<html lang="(ru|kk|en)">/, `${p}: lang`);
    assert.match(html, /name="viewport"/, `${p}: viewport`);
    assert.match(html, /<title>[^<]{5,}<\/title>/, `${p}: title`);
    assert.match(html, /<main id="main"/, `${p}: main landmark`);
  }
});

// The hero ticket is rotated, so automated scanners can't sample its background
// (axe "bgOverlap"). It is excluded in .pa11yci.json and its contrast is checked here instead.
test('NFR-A11Y-2: claim ticket text meets WCAG AA contrast (checked from CSS tokens)', () => {
  const css = read('css/styles.css');
  const token = (name) => css.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))[1];
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  assert.match(css, /\.ticket \{[^}]*background: var\(--orange\); color: var\(--ink\)/, 'ticket must use ink on orange');
  assert.ok(ratio(token('ink'), token('orange')) >= 4.5, `ink on orange is ${ratio(token('ink'), token('orange')).toFixed(2)}:1`);
});

test('NFR-COMP-1: a privacy notice exists in every language and is linked from its home page', () => {
  for (const [lang, dir] of Object.entries(LANGS)) {
    assert.ok(existsSync(join(root, dir, 'privacy.html')), `${lang}: privacy page missing`);
    assert.match(read(`${dir}index.html`), /href="privacy.html"/, `${lang}: privacy link missing`);
  }
});

test('internal links resolve to existing files or anchors', () => {
  for (const p of pages) {
    const html = read(p);
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:)/.test(href)) continue;
      if (href.startsWith('#')) {
        assert.match(html, new RegExp(`id="${href.slice(1)}"`), `${p}: broken anchor ${href}`);
        continue;
      }
      let target = href.startsWith('/freshfold-laundry/')
        ? href.replace('/freshfold-laundry/', '')
        : posix.normalize(posix.join(posix.dirname(p), href.split(/[?#]/)[0]));
      if (target === '.' || target === '' || target.endsWith('/')) target = posix.join(target === '.' ? '' : target, 'index.html');
      assert.ok(existsSync(join(root, target)), `${p}: broken link ${href} (→ ${target})`);
    }
  }
});

test('NFR-DEMO-1: every page says it is a student project and is hidden from search engines', () => {
  for (const p of pages) {
    const html = read(p);
    assert.match(html, p === '404.html' ? /class="demo-note">[^<]{10,}/ : /<footer class="site-footer">[\s\S]*?(вымышленная|ойдан шығарылған|fictional)[\s\S]*?<\/footer>/, `${p}: student-project notice missing`);
    assert.match(html, /<meta name="robots" content="noindex, nofollow">/, `${p}: noindex missing`);
  }
  assert.match(read('robots.txt'), /Disallow: \/\s*$/m, 'robots.txt must disallow all');
  assert.ok(!existsSync(join(root, 'sitemap.xml')), 'sitemap.xml must not exist in demo mode');
});

test('NFR-DEMO-2: no real contact channels (no WhatsApp, tel: or mailto: links)', () => {
  for (const f of [...pages, 'js/main.js']) {
    const src = read(f);
    for (const bad of ['wa.me', 'whatsapp.com', 'href="tel:', 'href="mailto:', 'window.open']) {
      assert.ok(!src.includes(bad), `${f} contains ${bad}`);
    }
  }
});

test('I18N-1: Russian is the default at the root; each language has its own folder, lang and alternates', () => {
  for (const [lang, dir] of Object.entries(LANGS)) {
    for (const page of ['index.html', 'privacy.html']) {
      const html = read(dir + page);
      assert.match(html, new RegExp(`<html lang="${lang}">`), `${dir + page}: should be lang="${lang}"`);
      for (const alt of ['ru', 'kk', 'en', 'x-default']) {
        assert.match(html, new RegExp(`<link rel="alternate" hreflang="${alt}"`), `${dir + page}: missing hreflang ${alt}`);
      }
      assert.match(html, new RegExp(`hreflang="${lang}" lang="${lang}" aria-current="true"`), `${dir + page}: switcher must mark ${lang} as current`);
    }
  }
});

test('I18N-2: all languages have the same structure and price list', () => {
  const shape = (html) => ({
    ids: [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]).join(','),
    rows: (html.match(/<tr><th scope="row">/g) || []).length,
    mods: (html.match(/<b class="(up|down)">/g) || []).length,
  });
  const [ru, ...others] = homes;
  for (const o of others) assert.deepEqual(shape(o.html), shape(ru.html), `${o.file} differs from ${ru.file}`);
});

test('I18N-3: Russian and Kazakh dictionaries contain no untranslated English text', () => {
  const en = dict('en');
  for (const lang of ['ru', 'kk']) {
    const d = dict(lang);
    for (const [key, value] of Object.entries(d)) {
      const plain = value.replace(/<[^>]+>|FreshFold|WhatsApp|GitHub Pages|QR|IP|cookie|demo@example\.com|BIN/g, '');
      assert.ok(!(value === en[key] && /[a-z]{3}/i.test(plain)), `${lang}.json "${key}" is still English: ${value}`);
    }
  }
});

test('NFR-I18N-3: one font file per weight covers Latin and all Kazakh letters; CSS and JS URLs are cache-busted', () => {
  const css = read('css/styles.css');
  assert.doesNotMatch(css, /unicode-range/, 'fonts must not be split by character set (breaks Kazakh kerning)');
  assert.equal((css.match(/@font-face \{[^}]*url\(/g) || []).length, 4, 'expected 4 web font faces');
  assert.match(css, /size-adjust/, 'size-adjusted fallbacks keep text from re-wrapping when fonts load');
  for (const { file, html } of homes) {
    assert.match(html, /href="(\.\.\/)?css\/styles\.css\?v=[0-9a-f]{10}"/, `${file}: stylesheet URL not cache-busted`);
    assert.match(html, /src="(\.\.\/)?js\/main\.js\?v=[0-9a-f]{10}"/, `${file}: script URL not cache-busted`);
  }
});

test('FR-5: form patterns compile in browsers (v flag); every required field has its own linked error message', () => {
  for (const { file, html } of homes) {
    for (const [, pattern] of html.matchAll(/pattern="([^"]+)"/g)) {
      assert.doesNotThrow(() => new RegExp(`^(?:${pattern})$`, 'v'), `${file}: pattern ${pattern} is invalid, so browsers ignore it`);
    }
    for (const [tag] of html.matchAll(/<(?:input|select|textarea)\b[^>]*\brequired\b[^>]*>/g)) {
      const id = tag.match(/\bid="([^"]+)"/)[1];
      assert.match(tag, new RegExp(`aria-describedby="[^"]*\\b${id}-error\\b`), `${file}: #${id} not linked to its error`);
      assert.match(html, new RegExp(`<p id="${id}-error" class="field-error" hidden>[^<]+</p>`), `${file}: #${id}-error missing`);
    }
  }
});

test('NFR-SEC-2: every GitHub Action is pinned to a full commit SHA with a version comment', () => {
  const dir = new URL('../.github/workflows/', import.meta.url);
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.yml'))) {
    const yml = readFileSync(new URL(f, dir), 'utf8');
    for (const [, ref] of yml.matchAll(/^\s*-?\s*uses:\s*(\S+.*)$/gm)) {
      if (ref.startsWith('./')) continue; // local reusable workflow
      assert.match(ref, /^[\w.-]+\/[\w./-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/, `${f}: "${ref}" is not pinned to a commit SHA`);
    }
    assert.doesNotMatch(yml, /persist-credentials:\s*true/, `${f}: checkout must not persist credentials`);
  }
});

test('NFR-A11Y-3: focus rings use high-contrast colours; the page never scrolls sideways', () => {
  const css = read('css/styles.css');
  const ring = css.match(/^:focus-visible \{ outline: 3px solid var\(--([\w-]+)\)/m);
  assert.ok(ring, 'global :focus-visible rule missing');
  // ink is 7:1 or more on white, rinse and sky; orange (2.3:1) and sky (1.2:1) failed WCAG 2.4.13 / 1.4.11.
  assert.equal(ring[1], 'ink', 'global focus ring must be ink');
  assert.doesNotMatch(css, /:focus[^{]*\{[^}]*outline:[^;}]*var\(--(sky|orange)\)(?![^}]*site-footer)/, 'sky/orange focus rings are too faint on light backgrounds');
  assert.match(css, /html \{[^}]*overflow-x: clip/, 'html needs overflow-x: clip');
  assert.match(css, /body \{[^}]*overflow-x: clip/, 'body needs overflow-x: clip');
});

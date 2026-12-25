// Static checks that enforce the requirements in docs/01-requirements.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const read = (f) => readFileSync(join(root, f), 'utf8');
const pages = readdirSync(root).filter((f) => f.endsWith('.html'));
const index = read('index.html');

test('FR-1: home page has all required sections', () => {
  for (const id of ['services', 'prices', 'how', 'order', 'faq', 'contact']) {
    assert.match(index, new RegExp(`id="${id}"`), `missing section #${id}`);
  }
});

test('FR-2: price list contains prices in tenge', () => {
  const prices = index.match(/\d[\d,]* ₸/g) || [];
  assert.ok(prices.length >= 10, `expected >= 10 prices, found ${prices.length}`);
});

test('FR-3: order form has required fields and consent checkbox', () => {
  for (const id of ['name', 'phone', 'address', 'service', 'consent']) {
    assert.match(index, new RegExp(`id="${id}"`), `missing field #${id}`);
  }
  assert.match(index, /id="consent"[^>]*required/);
});

test('FR-4: every form control has a label', () => {
  const ids = [...index.matchAll(/<(?:input|select|textarea)[^>]*id="([^"]+)"/g)].map((m) => m[1]);
  for (const id of ids) assert.match(index, new RegExp(`<label for="${id}"`), `no label for #${id}`);
});

test('NFR-SEC-1: every page sets a Content-Security-Policy and loads no third-party scripts/styles', () => {
  for (const p of pages) {
    const html = read(p);
    assert.match(html, /http-equiv="Content-Security-Policy"/, `${p}: no CSP`);
    assert.doesNotMatch(html, /<script[^>]+src="https?:/, `${p}: external script`);
    assert.doesNotMatch(html, /<link[^>]+rel="stylesheet"[^>]+href="https?:/, `${p}: external stylesheet`);
    assert.doesNotMatch(html, /\son[a-z]+="/, `${p}: inline event handler`);
    assert.doesNotMatch(html, /<script>(?!<\/script>)/, `${p}: inline script`);
  }
});

test('NFR-PRIV-1: no cookies, storage, analytics or network calls in JS', () => {
  const js = read('js/main.js');
  for (const bad of ['document.cookie', 'localStorage', 'sessionStorage', 'fetch(', 'XMLHttpRequest', 'sendBeacon']) {
    assert.ok(!js.includes(bad), `main.js uses ${bad}`);
  }
});

test('NFR-A11Y-1: pages declare language, viewport, title and a skip link / main landmark', () => {
  for (const p of pages) {
    const html = read(p);
    assert.match(html, /<html lang="[a-z]{2}">/, `${p}: lang`);
    assert.match(html, /name="viewport"/, `${p}: viewport`);
    assert.match(html, /<title>[^<]{5,}<\/title>/, `${p}: title`);
    assert.match(html, /<main id="main"/, `${p}: main landmark`);
  }
});

test('NFR-COMP-1: privacy notice exists and is linked from the home page', () => {
  assert.ok(existsSync(join(root, 'privacy.html')));
  assert.match(index, /href="privacy.html"/);
});

test('internal links resolve to existing files or anchors', () => {
  for (const p of pages.filter((f) => f !== '404.html')) {
    const html = read(p);
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:)/.test(href) || href === './') continue;
      if (href.startsWith('#')) {
        assert.match(html, new RegExp(`id="${href.slice(1)}"`), `${p}: broken anchor ${href}`);
      } else {
        assert.ok(existsSync(join(root, href.split('#')[0])), `${p}: broken link ${href}`);
      }
    }
  }
});

test('NFR-DEMO-1: every page shows the student-project banner and is hidden from search engines', () => {
  for (const p of pages) {
    const html = read(p);
    assert.match(html, /class="demo-banner"[^>]*>[\s\S]*not a real business/, `${p}: demo banner missing`);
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

test('FR-8: every price tab controls an existing panel, and fonts are self-hosted', () => {
  const tabs = [...index.matchAll(/role="tab"[^>]*aria-controls="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(tabs.length >= 4, 'expected at least 4 price tabs');
  for (const id of tabs) assert.match(index, new RegExp(`id="${id}" role="tabpanel"`), `missing panel ${id}`);
  const css = read('css/styles.css');
  for (const [, url] of css.matchAll(/url\("\.\.\/([^"]+)"\)/g)) assert.ok(existsSync(join(root, url)), `missing font ${url}`);
  assert.doesNotMatch(css + index, /fonts\.(googleapis|gstatic)\.com/, 'fonts must not load from Google');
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

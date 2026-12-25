// Generates the language versions of the site from one template per page.
//   src/templates/*.html  — page templates with {{placeholders}}
//   src/i18n/<lang>.json  — one dictionary per language (all must have the same keys)
//   src/prices.json       — price list data (item keys + prices in tenge)
// Output: site/<page>.html for the default language (Russian), site/<lang>/<page>.html for the rest.
// Zero dependencies. Run with: npm run build
// With --check it writes nothing and fails if any committed page is missing or out of date (used in CI).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = 'https://mirassio.github.io/freshfold-laundry/';
// Order of the language switcher: Kazakh, Russian, English. Russian stays the default (site root).
const LANGS = [
  { code: 'kk', dir: 'kk/', label: 'Қаз', name: 'Қазақша' },
  { code: 'ru', dir: '', label: 'Рус', name: 'Русский' },
  { code: 'en', dir: 'en/', label: 'Eng', name: 'English' },
];
const DEFAULT = 'ru';

const readJson = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const dicts = Object.fromEntries(LANGS.map((l) => [l.code, readJson(`src/i18n/${l.code}.json`)]));
const prices = readJson('src/prices.json');

// 1. Every dictionary must have exactly the same keys as the default one.
const keys = Object.keys(dicts[DEFAULT]).sort();
for (const { code } of LANGS) {
  const k = Object.keys(dicts[code]).sort();
  const missing = keys.filter((x) => !k.includes(x));
  const extra = k.filter((x) => !keys.includes(x));
  if (missing.length || extra.length) {
    throw new Error(`i18n/${code}.json: missing [${missing.join(', ')}] extra [${extra.join(', ')}]`);
  }
}

// 2. Prices: 1150 → "1 150 ₸" (ru, kk) or "1,150 ₸" (en). Ranges use an en dash.
function formatPrice(spec, lang) {
  const sep = lang === 'en' ? ',' : '\u00a0';
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  return String(spec).split('-').map(Number).map(fmt).join('–') + '\u00a0₸';
}

function priceTabs(lang) {
  const t = dicts[lang];
  return prices.categories.map((c, i) =>
    `<button type="button" role="tab" id="tab-${c.id}" aria-controls="panel-${c.id}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>${t[`cat.${c.id}.tab`]}</button>`
  ).join('\n            ');
}

function pricePanels(lang) {
  const t = dicts[lang];
  return prices.categories.map((c) => {
    const rows = c.items.map(([key, price]) => {
      if (!(`item.${key}` in t)) throw new Error(`i18n/${lang}.json: missing item.${key}`);
      return `                  <tr><th scope="row">${t[`item.${key}`]}</th><td>${formatPrice(price, lang)}</td></tr>`;
    }).join('\n');
    return `            <div class="panel" id="panel-${c.id}" role="tabpanel" aria-labelledby="tab-${c.id}">
              <table class="price-table">
                <caption>${t[`cat.${c.id}.title`]}</caption>
                <thead><tr><th scope="col">${t['prices.colItem']}</th><th scope="col">${t['prices.colPrice']}</th></tr></thead>
                <tbody>
${rows}
                </tbody>
              </table>
            </div>`;
  }).join('\n');
}

function render(templateName, lang) {
  const l = LANGS.find((x) => x.code === lang);
  const base = l.dir ? '../' : '';          // path from this page to the site root
  const home = base || './';
  const page = templateName === 'index.html' ? '' : templateName;
  const vars = {
    lang,
    base,
    home,
    canonical: SITE_URL + l.dir + page,
    alternates: LANGS.map((x) => `<link rel="alternate" hreflang="${x.code}" href="${SITE_URL + x.dir + page}">`)
      .concat(`<link rel="alternate" hreflang="x-default" href="${SITE_URL + page}">`).join('\n  '),
    langSwitch: LANGS.map((x) => {
      const href = (base + x.dir + page) || './';
      const current = x.code === lang ? ' aria-current="true"' : '';
      return `<li><a href="${href}" hreflang="${x.code}" lang="${x.code}"${current}><span aria-hidden="true">${x.label}</span><span class="visually-hidden">${x.name}</span></a></li>`;
    }).join(''),
    priceTabs: priceTabs(lang),
    pricePanels: pricePanels(lang),
  };
  const tpl = readFileSync(join(root, 'src/templates', templateName), 'utf8');
  const out = tpl.replace(/\{\{([\w.:\/-]+)\}\}/g, (_, key) => {
    if (key.startsWith('price:')) return formatPrice(key.slice(6), lang);
    // Cache busting: a content hash in the URL, so a new page never pairs with an old cached stylesheet.
    if (key.startsWith('asset:')) {
      const file = key.slice(6);
      // Line endings normalised so Windows (CRLF) and CI (LF) checkouts produce the same hash.
      const text = readFileSync(join(root, 'site', file), 'utf8').replace(/\r\n/g, '\n');
      const hash = createHash('sha256').update(text).digest('hex').slice(0, 10);
      return `${base}${file}?v=${hash}`;
    }
    if (key in vars) return vars[key];
    if (key in dicts[lang]) return dicts[lang][key];
    throw new Error(`${templateName}: unknown placeholder {{${key}}} for ${lang}`);
  });
  return out.replace('<!DOCTYPE html>\n', '<!DOCTYPE html>\n<!-- Generated by scripts/build.mjs from src/. Do not edit: edit the template or src/i18n instead. -->\n');
}

const CHECK = process.argv.includes('--check');
const templates = readdirSync(join(root, 'src/templates')).filter((f) => f.endsWith('.html'));
const stale = [];
for (const { code, dir } of LANGS) {
  mkdirSync(join(root, 'site', dir), { recursive: true });
  for (const t of templates) {
    const file = join(root, 'site', dir, t);
    const html = render(t, code);
    if (CHECK) {
      if (!existsSync(file) || readFileSync(file, 'utf8') !== html) stale.push(`site/${dir}${t}`);
    } else {
      writeFileSync(file, html);
      console.log(`site/${dir}${t}`);
    }
  }
}
if (CHECK && stale.length) {
  console.error(`Out of date, run "npm run build" and commit: ${stale.join(', ')}`);
  process.exit(1);
}
if (CHECK) console.log('All generated pages are up to date.');

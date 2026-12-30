// build-languages.mjs — makes the Dutch (/nl/...) and French (/fr/...) pages.
//
// Runs automatically after `astro build` (see "build" in package.json).
// How it works: it takes each finished English page in dist/, fills in the NL or FR
// texts from that page's own `translations` block (the same texts the language
// buttons use), and saves a copy under dist/nl/... and dist/fr/...
// Titles and descriptions for Google come from src/data/page-meta.json.
//
// You normally never need to change this file. To change a text: edit the
// translations at the bottom of the page in src/pages/. To add a page: add it to
// src/data/page-meta.json.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { parse } from 'node-html-parser';

const SITE = 'https://siviez.com';
const DIST = 'dist';
const LANGS = { nl: 'nl_BE', fr: 'fr_FR' };
const LOCALES = { en: 'en_US', ...LANGS };
const NAV_TEXT = {
  nl: { book: 'Boek', bookAirbnb: 'Boek op Airbnb' },
  fr: { book: 'Réserver', bookAirbnb: 'Réserver sur Airbnb' },
};
// Links that point to files, not pages — never get a /nl/ or /fr/ in front
const NOT_PAGES = /^\/(photos|logo|map|_astro|favicon|_vercel|nl\/|fr\/)|\.[a-z0-9]+$/i;

const meta = JSON.parse(readFileSync('src/data/page-meta.json', 'utf8'));
const pages = Object.keys(meta).filter((p) => p.startsWith('/'));

// Find `const translations = { ... };` in the page and read it as data
function readTranslations(html, file) {
  const start = html.indexOf('const translations');
  if (start < 0) throw new Error(`No translations found in ${file}`);
  let i = html.indexOf('{', start), depth = 0, quote = null;
  const from = i;
  for (; i < html.length; i++) {
    const c = html[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'" || c === '`') quote = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) break;
  }
  return new Function(`return ${html.slice(from, i + 1)}`)();
}

const escapeHtml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const setAttr = (root, selector, attr, value) => {
  const el = root.querySelector(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  el.setAttribute(attr, value);
};

for (const path of pages) {
  const file = `${DIST}${path === '/' ? '/' : path}index.html`;
  const source = readFileSync(file, 'utf8');
  const translations = readTranslations(source, file);
  const allowHtml = source.includes('siviezLanguage(translations, { html: true })');

  for (const [lang, locale] of Object.entries(LANGS)) {
    const root = parse(source, { comment: true });
    const dict = translations[lang] || {};
    const url = `${SITE}/${lang}${path}`;
    const { title, description } = meta[path][lang];

    // <html lang>, titles and descriptions, canonical, social previews
    setAttr(root, 'html', 'lang', lang);
    setAttr(root, 'html', 'data-page-lang', lang);
    root.querySelector('title').set_content(escapeHtml(title));
    setAttr(root, 'meta[name="description"]', 'content', description);
    setAttr(root, 'meta[property="og:title"]', 'content', title);
    setAttr(root, 'meta[property="og:description"]', 'content', description);
    setAttr(root, 'meta[name="twitter:title"]', 'content', title);
    setAttr(root, 'meta[name="twitter:description"]', 'content', description);
    setAttr(root, 'link[rel="canonical"]', 'href', url);
    setAttr(root, 'meta[property="og:url"]', 'content', url);
    setAttr(root, 'meta[property="og:locale"]', 'content', locale);
    const others = Object.entries(LOCALES).filter(([l]) => l !== lang).map(([, loc]) => loc);
    root.querySelectorAll('meta[property="og:locale:alternate"]').forEach((el, n) => el.setAttribute('content', others[n]));

    // Texts on the page
    let missing = 0;
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const text = dict[el.getAttribute('data-i18n')];
      if (!text) { missing++; return; }
      el.set_content(allowHtml ? text : escapeHtml(text));
    });
    root.querySelectorAll('[data-nav-i18n]').forEach((el) => {
      el.set_content(escapeHtml(NAV_TEXT[lang][el.getAttribute('data-nav-i18n')]));
    });
    root.querySelectorAll('.nav-lang button').forEach((b) => {
      if (b.getAttribute('data-lang') === lang) b.setAttribute('class', 'active');
      else b.removeAttribute('class');
    });

    // Links to other pages stay in the same language
    root.querySelectorAll('a[href^="/"]').forEach((a) => {
      const href = a.getAttribute('href');
      if (href.startsWith('//') || NOT_PAGES.test(href.split(/[?#]/)[0])) return;
      a.setAttribute('href', `/${lang}${href}`);
    });

    const out = `${DIST}/${lang}${path}index.html`;
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, root.toString());
    console.log(`  ${lang}: ${out}${missing ? `  (${missing} texts without ${lang.toUpperCase()} translation, kept in English)` : ''}`);
  }
}
console.log('Language pages done.');

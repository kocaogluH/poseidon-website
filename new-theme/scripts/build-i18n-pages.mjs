/**
 * POSEIDON TECHNOLOGIES — Phase 7.1 Static International SEO Page Generator
 * Generates 28 pre-rendered, indexable HTML pages under:
 *   /new-theme/{tr,en,ru,ar}/{index,products/*,demos/index,resources/index}.html
 * Sharing common CSS, JS, images, PDFs, and demos with zero manual duplication.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve("new-theme");
const LANGS = ["tr", "en", "ru", "ar"];

const PAGES = [
  { rel: "index.html", scope: "home", depth: 0, canonSuffix: "" },
  { rel: "products/exper-pro.html", scope: "product", subKey: "exper-pro", depth: 1, canonSuffix: "products/exper-pro.html" },
  { rel: "products/erp-pro.html", scope: "product", subKey: "erp-pro", depth: 1, canonSuffix: "products/erp-pro.html" },
  { rel: "products/finance.html", scope: "product", subKey: "finance", depth: 1, canonSuffix: "products/finance.html" },
  { rel: "products/restaurant.html", scope: "product", subKey: "restaurant", depth: 1, canonSuffix: "products/restaurant.html" },
  { rel: "demos/index.html", scope: "demoCenter", depth: 1, canonSuffix: "demos/" },
  { rel: "resources/index.html", scope: "resources", depth: 1, canonSuffix: "resources/" }
];

function loadLocales() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const lang of LANGS) {
    const code = fs.readFileSync(path.join(ROOT, "js", "locales", `${lang}.js`), "utf8");
    vm.runInContext(code, ctx);
  }
  return ctx.window.POSEIDON_LOCALES;
}

function getMergedDict(locales, lang, scope, subKey) {
  const b = locales[lang] || locales.tr;
  const common = b.common || {};
  if (scope === "home") return { ...common, ...(b.home || {}) };
  if (scope === "product") return { ...common, ...(b.productCommon || {}), ...((b.products && b.products[subKey]) || {}) };
  if (scope === "demoCenter") return { ...common, ...(b.demoCenter || {}) };
  if (scope === "resources") return { ...common, ...(b.resources || {}) };
  return { ...common };
}

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeText(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function shiftRelativePaths(html, depth) {
  // Base pages at depth 0 use css/, js/, assets/, ../assets/, ../kataloglar/, ../demos/
  // Base pages at depth 1 use ../css/, ../js/, ../assets/, ../../assets/, ../../kataloglar/, ../../demos/
  // Inside /new-theme/{lang}/, every file is 1 directory deeper than its base counterpart!
  // Internal links to other new-theme pages (index.html, products/*, demos/*, resources/*) stay relative inside {lang}/.
  // Asset/legacy paths (css/, js/, assets/, kataloglar/, demos/exper-pro*) gain one extra "../".
  let out = html;

  // Replace asset/CSS/JS/legacy relative paths in href, src, data-src, and inline loader
  out = out.replace(/(href|src|data-src)="(\.\.\/\.\.\/(?:assets|kataloglar|demos\/exper-pro)[^"]*)"/g, '$1="../$2"');
  out = out.replace(/(href|src|data-src)="(\.\.\/(?:css|js|assets|kataloglar|demos\/exper-pro)[^"]*)"/g, '$1="../$2"');
  if (depth === 0) {
    out = out.replace(/(href|src|data-src)="((?:css|js|assets)\/[^"]*)"/g, '$1="../$2"');
  }

  // Update inline single-locale loader path in <head>
  if (depth === 0) {
    out = out.replace("src=\"js/locales/'", "src=\"../js/locales/'").replace("'js/locales/'", "'../js/locales/'");
  } else {
    out = out.replace("'../js/locales/'", "'../../js/locales/'");
  }

  return out;
}

function prerenderHtml(baseHtml, dict, lang, page) {
  let html = baseHtml;
  const dir = lang === "ar" ? "rtl" : "ltr";

  // 1. Set <html lang="..." dir="...">
  html = html.replace(/<html\s+lang="[^"]*"(\s+dir="[^"]*")?/i, `<html lang="${lang}" dir="${dir}"`);

  // 2. Update <title>, meta description, og:title, og:description, twitter:title, twitter:description, canonical
  const titleText = dict.metaTitle || "";
  const descText = dict.metaDescription || dict.metaDesc || "";

  if (titleText) {
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeText(titleText)}</title>`);
    html = html.replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/i, `$1${escapeAttr(titleText)}$2`);
    html = html.replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/i, `$1${escapeAttr(titleText)}$2`);
  }
  if (descText) {
    html = html.replace(/(<meta\s+name="description"\s+content=")[^"]*(")/i, `$1${escapeAttr(descText)}$2`);
    html = html.replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/i, `$1${escapeAttr(descText)}$2`);
    html = html.replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/i, `$1${escapeAttr(descText)}$2`);
  }

  // 2b. Swap brand logo & OG image for Turkish vs International (EN/RU/AR)
  if (lang === "tr") {
    html = html.replace(/poseidon-technologies-(light|dark)\.webp/g, "poseidon-yazilim-$1.webp");
    html = html.replace(/alt="Poseidon Technologies"/g, 'alt="Poseidon Yazılım"');
    html = html.replace(/og-brand-en\.png/g, "og-brand-tr.png");
  }

  const protoUrl = `https://xn--poseidonyazlm-ebcb.com/new-theme/${lang}/${page.canonSuffix}`;
  html = html.replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/i, `$1${protoUrl}$2`);
  html = html.replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/i, `$1${protoUrl}$2`);

  // 3. Pin initial language in inline head script for this static language route
  html = html.replace(
    /document\.documentElement\.lang=l;document\.documentElement\.dir=\(l==="ar"\?"rtl":"ltr"\);/,
    `l="${lang}";document.documentElement.lang="${lang}";document.documentElement.dir="${dir}";`
  );

  // 4. Pre-render [data-i18n="key"] text content
  html = html.replace(
    /(<[a-z0-9]+\b[^>]*\bdata-i18n="([^"]+)"[^>]*>)([\s\S]*?)(<\/[a-z0-9]+>)/gi,
    (full, openTag, key, inner, closeTag) => {
      if (dict[key] === undefined) return full;
      // Only replace leaf elements (no nested tags inside) to avoid clobbering child SVGs/spans
      if (/<[a-z]/i.test(inner)) return full;
      return `${openTag}${escapeText(dict[key])}${closeTag}`;
    }
  );

  // 5. Pre-render placeholder, aria-label, title attributes
  html = html.replace(
    /(<[a-z0-9]+\b[^>]*\bdata-i18n-placeholder="([^"]+)"[^>]*>)/gi,
    (tag, _, key) => {
      if (dict[key] === undefined) return tag;
      if (/\bplaceholder="[^"]*"/i.test(tag)) {
        return tag.replace(/\bplaceholder="[^"]*"/i, `placeholder="${escapeAttr(dict[key])}"`);
      }
      return tag.replace(/>$/, ` placeholder="${escapeAttr(dict[key])}">`);
    }
  );

  html = html.replace(
    /(<[a-z0-9]+\b[^>]*\bdata-i18n-aria-label="([^"]+)"[^>]*>)/gi,
    (tag, _, key) => {
      if (dict[key] === undefined) return tag;
      if (/\baria-label="[^"]*"/i.test(tag)) {
        return tag.replace(/\baria-label="[^"]*"/i, `aria-label="${escapeAttr(dict[key])}"`);
      }
      return tag.replace(/>$/, ` aria-label="${escapeAttr(dict[key])}">`);
    }
  );

  // 6. Shift relative asset paths for /new-theme/{lang}/
  html = shiftRelativePaths(html, page.depth);

  return html;
}

const locales = loadLocales();
let count = 0;

for (const lang of LANGS) {
  for (const page of PAGES) {
    const srcPath = path.join(ROOT, page.rel);
    const outPath = path.join(ROOT, lang, page.rel);
    const baseHtml = fs.readFileSync(srcPath, "utf8");
    const dict = getMergedDict(locales, lang, page.scope, page.subKey);
    const rendered = prerenderHtml(baseHtml, dict, lang, page);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, rendered, "utf8");
    count++;
  }
}

console.log(`Generated ${count} static international SEO prototype pages under /new-theme/{tr,en,ru,ar}/`);

/**
 * POSEIDON TECHNOLOGIES — Phase 7.3 Production Static Builder
 * Generates:
 *  - /tr/, /en/, /ru/, /ar/ (28 static indexable HTML pages with mutual hreflang, x-default, canonical)
 *  - Root /index.html (Turkish corporate homepage, canonical -> /tr/)
 *  - /legacy/index.html (Preserved original site homepage with relative paths adjusted)
 *  - Root /sitemap.xml (Production 28-page i18n URLs + root + preserved legacy URLs)
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execSync } from "node:child_process";

const REPO = process.cwd();
const THEME_DIR = path.join(REPO, "new-theme");
const DOMAIN = "https://xn--poseidonyazlm-ebcb.com";
const LANGS = ["tr", "en", "ru", "ar"];
const TODAY = "2026-12-31";

const PAGES = [
  { rel: "index.html", scope: "home", depth: 0, urlPath: "" },
  { rel: "products/exper-pro.html", scope: "product", subKey: "exper-pro", depth: 1, urlPath: "products/exper-pro.html" },
  { rel: "products/erp-pro.html", scope: "product", subKey: "erp-pro", depth: 1, urlPath: "products/erp-pro.html" },
  { rel: "products/finance.html", scope: "product", subKey: "finance", depth: 1, urlPath: "products/finance.html" },
  { rel: "products/restaurant.html", scope: "product", subKey: "restaurant", depth: 1, urlPath: "products/restaurant.html" },
  { rel: "demos/index.html", scope: "demoCenter", depth: 1, urlPath: "demos/" },
  { rel: "resources/index.html", scope: "resources", depth: 1, urlPath: "resources/" }
];

function loadLocales() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const lang of LANGS) {
    const code = fs.readFileSync(path.join(THEME_DIR, "js", "locales", `${lang}.js`), "utf8");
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
  return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function escapeText(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function buildHreflangBlock(urlPath) {
  const lines = LANGS.map(
    (l) => `  <link rel="alternate" hreflang="${l}" href="${DOMAIN}/${l}/${urlPath}" />`
  );
  lines.push(`  <link rel="alternate" hreflang="x-default" href="${DOMAIN}/tr/${urlPath}" />`);
  return lines.join("\n");
}

function rewriteForProd(baseHtml, dict, lang, page, isRootHome = false) {
  let html = baseHtml;
  const dir = lang === "ar" ? "rtl" : "ltr";

  // 1. <html lang="..." dir="..." data-pt-static="...">
  html = html.replace(/<html\s+lang="[^"]*"(\s+dir="[^"]*")?/i, `<html lang="${lang}" dir="${dir}" data-pt-static="${lang}"`);

  // 2. Title, description, OG, Twitter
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

  // 3. Canonical, og:url, hreflang + x-default
  const canonicalUrl = `${DOMAIN}/${lang}/${page.urlPath}`;
  html = html.replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/i, `$1${canonicalUrl}$2`);
  html = html.replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/i, `$1${canonicalUrl}$2`);
  const hreflang = buildHreflangBlock(page.urlPath);
  html = html.replace(/(<link\s+rel="canonical"[^>]*>)/i, `$1\n${hreflang}`);

  // 4. Pin language in inline head loader
  html = html.replace(
    /document\.documentElement\.lang=l;document\.documentElement\.dir=\(l==="ar"\?"rtl":"ltr"\);/,
    `l="${lang}";document.documentElement.lang="${lang}";document.documentElement.dir="${dir}";`
  );

  // 5. Pre-render [data-i18n], placeholder, aria-label
  html = html.replace(
    /(<[a-z0-9]+\b[^>]*\bdata-i18n="([^"]+)"[^>]*>)([\s\S]*?)(<\/[a-z0-9]+>)/gi,
    (full, openTag, key, inner, closeTag) => {
      if (dict[key] === undefined || /<[a-z]/i.test(inner)) return full;
      return `${openTag}${escapeText(dict[key])}${closeTag}`;
    }
  );
  html = html.replace(
    /(<[a-z0-9]+\b[^>]*\bdata-i18n-placeholder="([^"]+)"[^>]*>)/gi,
    (tag, _, key) => {
      if (dict[key] === undefined) return tag;
      return /\bplaceholder="[^"]*"/i.test(tag)
        ? tag.replace(/\bplaceholder="[^"]*"/i, `placeholder="${escapeAttr(dict[key])}"`)
        : tag.replace(/>$/, ` placeholder="${escapeAttr(dict[key])}">`);
    }
  );
  html = html.replace(
    /(<[a-z0-9]+\b[^>]*\bdata-i18n-aria-label="([^"]+)"[^>]*>)/gi,
    (tag, _, key) => {
      if (dict[key] === undefined) return tag;
      return /\baria-label="[^"]*"/i.test(tag)
        ? tag.replace(/\baria-label="[^"]*"/i, `aria-label="${escapeAttr(dict[key])}"`)
        : tag.replace(/>$/, ` aria-label="${escapeAttr(dict[key])}">`);
    }
  );

  // 6. Rewrite asset & internal paths for Production:
  //    Shared new-theme CSS/JS/assets live under /new-theme/{css,js,assets}/
  //    Legacy assets/pdfs/demos live under /{assets,kataloglar,demos}/
  if (isRootHome) {
    html = html.replace(/(href|src|data-src)="((?:css|js|assets)\/[^"]*)"/g, '$1="new-theme/$2"');
    html = html.replace(/(href|src|data-src)="\.\.\/((?:assets|kataloglar|demos)\/[^"]*)"/g, '$1="$2"');
    html = html.replace(/'js\/locales\/'/g, "'new-theme/js/locales/'");
    html = html.replace(/href="(products\/[^"]*|demos\/[^"]*|resources\/[^"]*)"/g, 'href="tr/$1"');
    html = html.replace(/href="\.\.\/index\.html"([^>]*data-i18n="footerClassicSite")/g, 'href="legacy/"$1');
  } else if (page.depth === 0) {
    html = html.replace(/(href|src|data-src)="((?:css|js|assets)\/[^"]*)"/g, '$1="../new-theme/$2"');
    html = html.replace(/'js\/locales\/'/g, "'../new-theme/js/locales/'");
    html = html.replace(/href="\.\.\/index\.html"([^>]*data-i18n="footerClassicSite")/g, 'href="../legacy/"$1');
  } else {
    html = html.replace(/(href|src|data-src)="\.\.\/((?:css|js|assets)\/[^"]*)"/g, '$1="../../new-theme/$2"');
    html = html.replace(/'\.\.\/js\/locales\/'/g, "'../../new-theme/js/locales/'");
    html = html.replace(/href="\.\.\/\.\.\/index\.html"([^>]*data-i18n="footerClassicSite")/g, 'href="../../legacy/"$1');
  }

  return html;
}

const locales = loadLocales();

// A. Generate 28 production pages under /{tr,en,ru,ar}/
let count = 0;
for (const lang of LANGS) {
  for (const page of PAGES) {
    const baseHtml = fs.readFileSync(path.join(THEME_DIR, page.rel), "utf8");
    const dict = getMergedDict(locales, lang, page.scope, page.subKey);
    const outHtml = rewriteForProd(baseHtml, dict, lang, page, false);
    const outPath = path.join(REPO, lang, page.rel);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, outHtml, "utf8");
    count++;
  }
}

// B. Preserve original legacy root index.html under /legacy/index.html using <base href="../" />
const origRootPath = path.join(REPO, "index.html");
const legacyDir = path.join(REPO, "legacy");
const legacyOutPath = path.join(legacyDir, "index.html");
{
  let legacyHtml = execSync("git show main:index.html", { encoding: "utf8" });
  if (!legacyHtml.includes("<base ")) {
    legacyHtml = legacyHtml.replace("<head>", '<head>\n  <base href="../" />');
  }
  fs.mkdirSync(legacyDir, { recursive: true });
  fs.writeFileSync(legacyOutPath, legacyHtml, "utf8");
  console.log("Preserved legacy homepage at /legacy/index.html");
}

// C. Generate root /index.html (Turkish corporate homepage)
{
  const baseHome = fs.readFileSync(path.join(THEME_DIR, "index.html"), "utf8");
  const trDict = getMergedDict(locales, "tr", "home");
  const rootHome = rewriteForProd(baseHome, trDict, "tr", PAGES[0], true);
  fs.writeFileSync(origRootPath, rootHome, "utf8");
  console.log("Generated production root /index.html (TR)");
}

// D. Mark /new-theme/ staging HTML files with noindex, follow so staging copies don't duplicate
for (const page of PAGES) {
  const fp = path.join(THEME_DIR, page.rel);
  let s = fs.readFileSync(fp, "utf8");
  if (!s.includes('name="robots"')) {
    s = s.replace("<head>", '<head>\n  <meta name="robots" content="noindex, follow" />');
    fs.writeFileSync(fp, s, "utf8");
  }
}

// E. Generate production root /sitemap.xml (only canonical URLs — root / canonicalizes to /tr/ so omitted)
{
  const urlEntries = [];

  // 28 i18n canonical URLs with mutual xhtml:link alternates
  for (const page of PAGES) {
    const alternates = LANGS.map(
      (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${DOMAIN}/${l}/${page.urlPath}" />`
    ).concat([
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${DOMAIN}/tr/${page.urlPath}" />`
    ]).join("\n");

    for (const lang of LANGS) {
      urlEntries.push(`  <url>
    <loc>${DOMAIN}/${lang}/${page.urlPath}</loc>
${alternates}
    <lastmod>${TODAY}</lastmod>
    <changefreq>${page.depth === 0 ? "weekly" : "monthly"}</changefreq>
    <priority>${page.depth === 0 ? "1.0" : "0.9"}</priority>
  </url>`);
    }
  }

  // Preserved legacy URLs
  for (const leg of ["legacy/", "exper-pro.html", "erp-pro.html", "on-muhasebe.html", "restoran.html"]) {
    urlEntries.push(`  <url>
    <loc>${DOMAIN}/${leg}</loc>
    <lastmod>2026-12-28</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries.join("\n")}
</urlset>
`;
  fs.writeFileSync(path.join(REPO, "sitemap.xml"), xml, "utf8");
  console.log("Updated production /sitemap.xml with 28 i18n URLs + root + legacy URLs");
}

console.log(`Generated ${count} production static pages under /tr, /en, /ru, /ar.`);

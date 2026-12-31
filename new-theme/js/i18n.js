(function () {
  "use strict";

  var STORAGE_KEY = "poseidon_tech_lang";
  var SUPPORTED = ["tr", "en", "ru", "ar"];
  var LANG_META = {
    tr: { code: "TR", label: "Türkçe", dir: "ltr" },
    en: { code: "EN", label: "English", dir: "ltr" },
    ru: { code: "RU", label: "Русский", dir: "ltr" },
    ar: { code: "AR", label: "العربية", dir: "rtl" }
  };

  var currentLang = "tr";
  var activeScope = "home";
  var activeSubKey = null;
  var localesBasePath = (function () {
    var scripts = document.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i--) {
      var src = scripts[i].getAttribute("src") || "";
      if (src.indexOf("i18n.js") !== -1) {
        return src.replace(/i18n\.js(?:\?.*)?$/, "locales/");
      }
    }
    return "js/locales/";
  })();

  function loadLocale(lang, cb) {
    var normalized = normalizeLang(lang) || "tr";
    var locales = window.POSEIDON_LOCALES || {};
    if (locales[normalized]) {
      if (cb) cb(normalized);
      return;
    }
    var script = document.createElement("script");
    script.src = localesBasePath + normalized + ".js";
    script.async = true;
    script.onload = function () {
      if (cb) cb(normalized);
    };
    script.onerror = function () {
      if (cb) cb(normalized);
    };
    document.head.appendChild(script);
  }

  function normalizeLang(raw) {
    if (!raw || typeof raw !== "string") return null;
    var base = raw.toLowerCase().trim().split(/[-_]/)[0];
    return SUPPORTED.indexOf(base) !== -1 ? base : null;
  }

  function detectInitialLanguage() {
    var pathMatch = window.location.pathname.match(/^(?:\/new-theme)?\/(tr|en|ru|ar)(?:\/|$)/i);
    if (pathMatch) {
      var routeLang = normalizeLang(pathMatch[1]);
      if (routeLang) return routeLang;
    }
    if (document.documentElement.getAttribute("data-pt-static")) {
      var docLang = normalizeLang(document.documentElement.lang);
      if (docLang) return docLang;
    }

    try {
      var saved = normalizeLang(localStorage.getItem(STORAGE_KEY));
      if (saved) return saved;
    } catch (e) {}

    var navList = [];
    if (Array.isArray(navigator.languages) && navigator.languages.length) {
      navList = navigator.languages;
    } else if (navigator.language) {
      navList = [navigator.language];
    }

    for (var i = 0; i < navList.length; i++) {
      var matched = normalizeLang(navList[i]);
      if (matched) return matched;
    }

    return "tr";
  }

  function getLocaleBundle(lang) {
    var locales = window.POSEIDON_LOCALES || {};
    return locales[lang] || locales.tr || locales.en || {};
  }

  function mergeObjects() {
    var out = {};
    for (var i = 0; i < arguments.length; i++) {
      var obj = arguments[i];
      if (!obj || typeof obj !== "object") continue;
      var keys = Object.keys(obj);
      for (var j = 0; j < keys.length; j++) {
        out[keys[j]] = obj[keys[j]];
      }
    }
    return out;
  }

  function getDict(scope, subKey, langOverride) {
    var lang = normalizeLang(langOverride) || currentLang;
    var sc = scope || activeScope;
    var sk = subKey !== undefined ? subKey : activeSubKey;
    var bundle = getLocaleBundle(lang);
    var common = bundle.common || {};

    if (sc === "home") {
      return mergeObjects(common, bundle.home || {});
    }
    if (sc === "product") {
      var pCommon = bundle.productCommon || {};
      var pItem = (bundle.products && sk && bundle.products[sk]) || {};
      return mergeObjects(common, pCommon, pItem);
    }
    if (sc === "demoCenter") {
      return mergeObjects(common, bundle.demoCenter || {});
    }
    if (sc === "resources") {
      return mergeObjects(common, bundle.resources || {});
    }
    return mergeObjects(common);
  }

  function formatTemplate(str, vars) {
    if (typeof str !== "string" || !vars) return str;
    return str.replace(/\{(\w+)\}/g, function (_, k) {
      return vars[k] !== undefined ? String(vars[k]) : "{" + k + "}";
    });
  }

  function closeAllDropdowns(exceptEl) {
    document.querySelectorAll(".pt-lang-dropdown.open").forEach(function (dd) {
      if (exceptEl && dd === exceptEl) return;
      dd.classList.remove("open");
      var btn = dd.querySelector(".pt-lang-trigger");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }

  function buildDropdown(container) {
    if (container.dataset.i18nBound === "1") return;
    container.dataset.i18nBound = "1";

    var isCompact = container.classList.contains("ec-lang-toggle");
    var isDropup = Boolean(container.closest(".mobile-drawer-footer"));

    container.classList.add("pt-lang-dropdown");
    if (isCompact) container.classList.add("pt-lang-dropdown--compact");
    if (isDropup) container.classList.add("pt-lang-dropdown--up");
    container.removeAttribute("role");

    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "pt-lang-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("data-i18n-aria-label", "langSelectorLabel");
    trigger.setAttribute("aria-label", "Language Selector");

    trigger.innerHTML =
      '<svg class="pt-lang-globe" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="10"></circle>' +
      '<line x1="2" y1="12" x2="22" y2="12"></line>' +
      '<path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>' +
      "</svg>" +
      '<span class="pt-lang-current-code">TR</span>' +
      '<span class="pt-lang-current-name">Türkçe</span>' +
      '<svg class="pt-lang-chevron" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polyline points="6 9 12 15 18 9"></polyline>' +
      "</svg>";

    var menu = document.createElement("ul");
    menu.className = "pt-lang-menu";
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-label", "Languages");

    SUPPORTED.forEach(function (code) {
      var meta = LANG_META[code];
      var li = document.createElement("li");
      li.setAttribute("role", "none");

      var opt = document.createElement("button");
      opt.type = "button";
      opt.className = "pt-lang-option";
      opt.setAttribute("role", "option");
      opt.setAttribute("data-lang-option", code);
      opt.setAttribute("aria-selected", "false");
      if (meta.dir === "rtl") opt.setAttribute("data-lang-dir", "rtl");

      opt.innerHTML =
        '<span class="pt-lang-opt-code">' + meta.code + "</span>" +
        '<span class="pt-lang-opt-label">' + meta.label + "</span>" +
        '<svg class="pt-lang-opt-check" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';

      opt.addEventListener("click", function (e) {
        e.stopPropagation();
        setLanguage(code);
        closeAllDropdowns();
        trigger.focus();
      });

      opt.addEventListener("keydown", function (e) {
        var opts = Array.prototype.slice.call(menu.querySelectorAll(".pt-lang-option"));
        var idx = opts.indexOf(opt);
        if (e.key === "ArrowDown") {
          e.preventDefault();
          opts[(idx + 1) % opts.length].focus();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          opts[(idx - 1 + opts.length) % opts.length].focus();
        } else if (e.key === "Escape") {
          e.preventDefault();
          closeAllDropdowns();
          trigger.focus();
        }
      });

      li.appendChild(opt);
      menu.appendChild(li);
    });

    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = !container.classList.contains("open");
      closeAllDropdowns(container);
      container.classList.toggle("open", willOpen);
      trigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
      if (willOpen) {
        var activeOpt = menu.querySelector('.pt-lang-option[data-lang-option="' + currentLang + '"]');
        if (activeOpt) activeOpt.focus();
      }
    });

    trigger.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        if (!container.classList.contains("open")) {
          e.preventDefault();
          trigger.click();
        }
      } else if (e.key === "Escape") {
        closeAllDropdowns();
      }
    });

    container.innerHTML = "";
    container.appendChild(trigger);
    container.appendChild(menu);
  }

  function initLanguageSelectors() {
    document.querySelectorAll(".lang-toggle, .ec-lang-toggle").forEach(buildDropdown);
    if (!document.documentElement.dataset.ptLangDocBound) {
      document.documentElement.dataset.ptLangDocBound = "1";
      document.addEventListener("click", function () {
        closeAllDropdowns();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeAllDropdowns();
      });
    }
  }

  function syncBrandLogos(lang) {
    var isTr = lang === "tr";
    var base = isTr ? "poseidon-yazilim" : "poseidon-technologies";
    var alt = isTr ? "Poseidon Yazılım" : "Poseidon Technologies";
    document.querySelectorAll("img[data-pt-logo]").forEach(function (img) {
      var tone = img.getAttribute("data-pt-logo") === "dark" ? "dark" : "light";
      var curr = img.getAttribute("src") || "";
      var next = curr.replace(/poseidon-(?:yazilim|technologies)-(?:light|dark)\.(webp|png)/i, base + "-" + tone + ".$1");
      if (next !== curr) img.setAttribute("src", next);
      img.setAttribute("alt", alt);
    });
  }

  function syncDropdownUI(lang) {
    var meta = LANG_META[lang] || LANG_META.tr;
    document.querySelectorAll(".pt-lang-dropdown").forEach(function (dd) {
      var codeEl = dd.querySelector(".pt-lang-current-code");
      var nameEl = dd.querySelector(".pt-lang-current-name");
      if (codeEl) codeEl.textContent = meta.code;
      if (nameEl) nameEl.textContent = meta.label;
      dd.querySelectorAll(".pt-lang-option").forEach(function (opt) {
        var isMatch = opt.getAttribute("data-lang-option") === lang;
        opt.classList.toggle("active", isMatch);
        opt.setAttribute("aria-selected", isMatch ? "true" : "false");
      });
    });
  }

  function applyDomTranslations(dict) {
    if (!dict) return;

    if (dict.metaTitle) {
      document.title = dict.metaTitle;
    }
    var metaDescription = dict.metaDescription || dict.metaDesc;
    if (metaDescription) {
      var metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute("content", metaDescription);
    }

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (key && dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-html");
      if (key && dict[key] !== undefined) {
        el.innerHTML = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-placeholder");
      if (key && dict[key] !== undefined) {
        el.setAttribute("placeholder", dict[key]);
      }
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-aria-label");
      if (key && dict[key] !== undefined) {
        el.setAttribute("aria-label", dict[key]);
      }
    });

    document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-title");
      if (key && dict[key] !== undefined) {
        el.setAttribute("title", dict[key]);
      }
    });
  }

  function applyLanguage(lang, options) {
    var opts = options || {};
    var normalized = normalizeLang(lang) || "tr";
    currentLang = normalized;

    var meta = LANG_META[normalized] || LANG_META.tr;
    document.documentElement.lang = normalized;
    document.documentElement.dir = meta.dir;

    if (opts.persist) {
      try {
        localStorage.setItem(STORAGE_KEY, normalized);
      } catch (e) {}
    }

    var dict = getDict(activeScope, activeSubKey, normalized);
    if (!opts.skipDom && !(opts.initial && document.documentElement.getAttribute("data-pt-static") === normalized)) {
      applyDomTranslations(dict);
      syncBrandLogos(normalized);
    }
    syncDropdownUI(normalized);

    window.dispatchEvent(
      new CustomEvent("poseidon:langchange", {
        detail: { lang: normalized, dir: meta.dir, dict: dict }
      })
    );

    return normalized;
  }

  function setLanguage(lang) {
    var normalized = normalizeLang(lang) || "tr";
    try { localStorage.setItem(STORAGE_KEY, normalized); } catch (e) {}

    // On static production language routes (/tr/..., /en/..., /ru/..., /ar/... or root static), navigate to target static URL
    var p = window.location.pathname;
    var prodRoute = p.match(/^\/(tr|en|ru|ar)(\/.*)?$/i);
    if (prodRoute) {
      var rest = prodRoute[2] || "/";
      window.location.href = "/" + normalized + rest + window.location.search + window.location.hash;
      return normalized;
    }
    if ((p === "/" || p === "/index.html") && document.documentElement.getAttribute("data-pt-static")) {
      window.location.href = "/" + normalized + "/" + window.location.search + window.location.hash;
      return normalized;
    }

    var locales = window.POSEIDON_LOCALES || {};
    if (locales[normalized]) {
      return applyLanguage(normalized, { persist: true });
    }
    loadLocale(normalized, function () {
      applyLanguage(normalized, { persist: true });
    });
    return normalized;
  }

  function init(config) {
    var cfg = config || {};
    if (cfg.scope) activeScope = cfg.scope;
    if (cfg.subKey !== undefined) activeSubKey = cfg.subKey;

    initLanguageSelectors();
    var initial = detectInitialLanguage();
    applyLanguage(initial, { persist: false, initial: true });
    return initial;
  }

  window.PoseidonI18n = {
    SUPPORTED: SUPPORTED,
    STORAGE_KEY: STORAGE_KEY,
    LANG_META: LANG_META,
    init: init,
    getLanguage: function () {
      return currentLang;
    },
    getDirection: function () {
      return (LANG_META[currentLang] && LANG_META[currentLang].dir) || "ltr";
    },
    setLanguage: setLanguage,
    applyLanguage: applyLanguage,
    getDict: getDict,
    format: formatTemplate
  };
})();

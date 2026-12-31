/**
 * POSEIDON TECHNOLOGIES — Phase 4/5 Resource & Documentation Center Script
 * Instant category filtering, live search, built-in PDF preview modal, and 4-language support via PoseidonI18n.
 */
(function () {
  "use strict";

  var i18n = window.PoseidonI18n;
  var currentLang = i18n ? i18n.init({ scope: "resources" }) : "tr";

  function getDict() {
    return i18n ? i18n.getDict("resources", null, currentLang) : {};
  }

  var pdfPrefix = /\/new-theme\/(?:tr|en|ru|ar)\//i.test(window.location.pathname)
    ? "../../../kataloglar/"
    : "../../kataloglar/";

  var PDF_URLS = {
    corporate: pdfPrefix + "Poseidon_Genel_Kurumsal_Sunum.pdf",
    "exper-pro": pdfPrefix + "Poseidon_Exper_Pro_Sunum.pdf",
    "erp-pro": pdfPrefix + "Poseidon_ERP_Pro_Sunum.pdf",
    finance: pdfPrefix + "Poseidon_On_Muhasebe_Sunum.pdf",
    restaurant: pdfPrefix + "Poseidon_Restoran_Sunum.pdf"
  };

  var activeCategory = "all";
  var searchQuery = "";
  var activePdfKey = null;
  var lastFocusedEl = null;

  var searchInput = document.getElementById("resSearchInput");
  var filterBtns = document.querySelectorAll(".res-filter-btn");
  var catalogCards = Array.prototype.slice.call(document.querySelectorAll(".cat-card"));
  var docCards = Array.prototype.slice.call(document.querySelectorAll(".doc-card"));
  var emptyState = document.getElementById("resEmptyState");
  var countPill = document.getElementById("resCountPill");

  function getCardHaystack(card) {
    if (card._ptHaystack === undefined) {
      card._ptHaystack = ((card.getAttribute("data-search") || "") + " " + (card.textContent || "")).toLowerCase();
    }
    return card._ptHaystack;
  }

  function applyFilters() {
    var q = searchQuery.trim().toLowerCase();
    var visibleCats = 0;
    var visibleDocs = 0;

    catalogCards.forEach(function (card) {
      var cat = card.getAttribute("data-category") || "";
      var hay = getCardHaystack(card);
      var matchCat = activeCategory === "all" || cat === activeCategory;
      var matchSearch = !q || hay.includes(q);
      var show = matchCat && matchSearch;
      card.hidden = !show;
      if (show) visibleCats++;
    });

    docCards.forEach(function (card) {
      var cats = (card.getAttribute("data-category") || "").split(/\s+/);
      var hay = getCardHaystack(card);
      var matchCat = activeCategory === "all" || cats.indexOf(activeCategory) !== -1;
      var matchSearch = !q || hay.includes(q);
      var show = matchCat && matchSearch;
      card.hidden = !show;
      if (show) visibleDocs++;
    });

    if (emptyState) emptyState.hidden = visibleCats > 0 || visibleDocs > 0;
    var dict = getDict();
    if (countPill && dict.countTpl) {
      countPill.textContent = i18n
        ? i18n.format(dict.countTpl, { c: visibleCats, d: visibleDocs })
        : visibleCats + " / " + visibleDocs;
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", function (e) {
      searchQuery = e.target.value;
      applyFilters();
    });
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeCategory = btn.getAttribute("data-filter") || "all";
      filterBtns.forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      applyFilters();
    });
  });

  var resetBtn = document.getElementById("resResetFilterBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      activeCategory = "all";
      searchQuery = "";
      if (searchInput) searchInput.value = "";
      filterBtns.forEach(function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-filter") === "all");
      });
      applyFilters();
    });
  }

  // ===== PDF Preview Modal =====
  var pdfModal = document.getElementById("resPdfModal");
  var pdfDialog = document.getElementById("resPdfDialog");
  var pdfTitle = document.getElementById("resPdfTitle");
  var pdfMeta = document.getElementById("resPdfMeta");
  var pdfFrame = document.getElementById("resPdfFrame");
  var pdfLoader = document.getElementById("resPdfLoader");
  var pdfNewTabBtn = document.getElementById("resPdfNewTabBtn");
  var pdfDownloadBtn = document.getElementById("resPdfDownloadBtn");
  var pdfFallbackLink = document.getElementById("resPdfFallbackLink");
  var pdfCloseBtn = document.getElementById("resPdfCloseBtn");
  var pdfFsBtn = document.getElementById("resPdfFsBtn");

  function getPdfMeta(key) {
    var dict = getDict();
    var titles = dict.pdfTitles || {};
    return titles[key] || { title: key, meta: "PDF" };
  }

  function openPdfModal(key) {
    var url = PDF_URLS[key];
    if (!url || !pdfModal) return;
    activePdfKey = key;
    lastFocusedEl = document.activeElement;
    var info = getPdfMeta(key);

    pdfTitle.textContent = info.title;
    pdfMeta.textContent = info.meta;
    pdfNewTabBtn.href = url;
    pdfDownloadBtn.href = url;
    pdfFallbackLink.href = url;

    pdfLoader.classList.remove("is-hidden");
    pdfFrame.src = url + "#view=FitH";

    pdfModal.removeAttribute("hidden");
    document.documentElement.classList.add("pdf-modal-open");
    pdfCloseBtn.focus();
  }

  function closePdfModal() {
    if (!pdfModal || pdfModal.hasAttribute("hidden")) return;
    pdfModal.setAttribute("hidden", "");
    pdfDialog.classList.remove("is-fullscreen");
    document.documentElement.classList.remove("pdf-modal-open");
    pdfFrame.src = "about:blank";
    activePdfKey = null;
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") lastFocusedEl.focus();
  }

  if (pdfFrame) {
    pdfFrame.addEventListener("load", function () {
      if (activePdfKey) pdfLoader.classList.add("is-hidden");
    });
  }

  document.querySelectorAll("[data-pdf-open]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openPdfModal(btn.getAttribute("data-pdf-open"));
    });
  });

  if (pdfCloseBtn) pdfCloseBtn.addEventListener("click", closePdfModal);
  var pdfBackdrop = document.getElementById("resPdfBackdrop");
  if (pdfBackdrop) pdfBackdrop.addEventListener("click", closePdfModal);
  if (pdfFsBtn) {
    pdfFsBtn.addEventListener("click", function () {
      pdfDialog.classList.toggle("is-fullscreen");
      if (pdfDialog.classList.contains("is-fullscreen") && pdfDialog.requestFullscreen) {
        pdfDialog.requestFullscreen().catch(function () {});
      } else if (document.fullscreenElement) {
        document.exitFullscreen().catch(function () {});
      }
    });
  }

  // ===== Mobile Menu =====
  var mobileMenuBtn = document.getElementById("mobileMenuBtn");
  var mobileDrawer = document.getElementById("mobileDrawer");
  function setMobileMenu(open) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) mobileDrawer.removeAttribute("hidden");
    else mobileDrawer.setAttribute("hidden", "");
  }
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", function () {
      setMobileMenu(mobileMenuBtn.getAttribute("aria-expanded") !== "true");
    });
  }
  if (mobileDrawer) {
    mobileDrawer.querySelectorAll("a[href]").forEach(function (a) {
      if (a.closest(".pt-lang-dropdown")) return;
      a.addEventListener("click", function () {
        setMobileMenu(false);
      });
    });
  }
  window.addEventListener("resize", function () {
    if (window.innerWidth > 920) setMobileMenu(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (pdfModal && !pdfModal.hasAttribute("hidden")) closePdfModal();
      else setMobileMenu(false);
    }
  });

  // ===== Language Change Listener =====
  window.addEventListener("poseidon:langchange", function (e) {
    catalogCards.forEach(function (c) { c._ptHaystack = undefined; });
    docCards.forEach(function (c) { c._ptHaystack = undefined; });
    currentLang = (e.detail && e.detail.lang) || currentLang;
    if (activePdfKey && PDF_URLS[activePdfKey]) {
      var info = getPdfMeta(activePdfKey);
      pdfTitle.textContent = info.title;
      pdfMeta.textContent = info.meta;
    }
    applyFilters();
  });

  applyFilters();
})();

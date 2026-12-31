/**
 * POSEIDON TECHNOLOGIES - Corporate Product Pages Script (Phase 5 Multilingual)
 * Shared across exper-pro.html, erp-pro.html, finance.html, restaurant.html
 */
(function () {
  "use strict";

  var WHATSAPP_NUMBER = "905316640705";
  var productKey = document.body.getAttribute("data-product") || "";

  var i18n = window.PoseidonI18n;
  var currentLang = i18n ? i18n.init({ scope: "product", subKey: productKey }) : "tr";

  function getMergedDict(lang) {
    return i18n ? i18n.getDict("product", productKey, lang || currentLang) : {};
  }

  var siteHeader = document.getElementById("siteHeader");
  var mobileMenuBtn = document.getElementById("mobileMenuBtn");
  var mobileDrawer = document.getElementById("mobileDrawer");
  var contactForm = document.getElementById("ptProductForm");
  var whatsappBtn = document.getElementById("ptProductWhatsappBtn");
  var directWhatsappChannel = document.getElementById("directWhatsappChannel");
  var feedbackEl = document.getElementById("ptProductFormFeedback");

  var WA_PRODUCT_INTROS = {
    tr: function (p) { return "Merhaba Poseidon Technologies, " + p + " hakkında bilgi ve teklif almak istiyorum."; },
    en: function (p) { return "Hello Poseidon Technologies, I would like information and pricing for " + p + "."; },
    ru: function (p) { return "Здравствуйте, Poseidon Technologies! Я хотел(а) бы получить информацию и коммерческое предложение по " + p + "."; },
    ar: function (p) { return "مرحبًا Poseidon Technologies، أود الحصول على معلومات وعرض سعر بخصوص " + p + "."; }
  };

  function buildProductWhatsAppUrl(includeFormFields) {
    var dict = getMergedDict(currentLang);
    var prodName = dict.waProductName || "Poseidon Technologies";
    var introFn = WA_PRODUCT_INTROS[currentLang] || WA_PRODUCT_INTROS.en;
    var lines = [introFn(prodName)];

    if (includeFormFields) {
      var nameEl = document.getElementById("ptName");
      var emailEl = document.getElementById("ptEmail");
      var messageEl = document.getElementById("ptMessage");
      var name = nameEl ? nameEl.value.trim() : "";
      var email = emailEl ? emailEl.value.trim() : "";
      var message = messageEl ? messageEl.value.trim() : "";
      if (name) lines.push(dict.formNameLbl + ": " + name);
      if (email) lines.push(dict.formEmailLbl + ": " + email);
      if (message) lines.push(dict.formMsgLbl + ": " + message);
    }

    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  function syncWhatsAppLinks() {
    if (whatsappBtn) whatsappBtn.href = buildProductWhatsAppUrl(true);
    if (directWhatsappChannel) directWhatsappChannel.href = buildProductWhatsAppUrl(false);
  }

  // ===== Mobile Navigation Drawer =====
  function setMobileMenuOpen(isOpen) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    if (isOpen) {
      mobileDrawer.removeAttribute("hidden");
    } else {
      mobileDrawer.setAttribute("hidden", "");
    }
    requestAnimationFrame(function () {
      mobileDrawer.classList.toggle("open", isOpen);
    });
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", function () {
      var isExpanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      setMobileMenuOpen(!isExpanded);
    });

    mobileDrawer.querySelectorAll("a[href]").forEach(function (link) {
      if (link.closest(".pt-lang-dropdown")) return;
      link.addEventListener("click", function () {
        setMobileMenuOpen(false);
      });
    });

    document.addEventListener("click", function (e) {
      if (
        mobileDrawer.classList.contains("open") &&
        !mobileDrawer.contains(e.target) &&
        !mobileMenuBtn.contains(e.target)
      ) {
        setMobileMenuOpen(false);
      }
    });
  }

  // ===== Sticky Header Shadow =====
  function updateHeaderScroll() {
    if (!siteHeader) return;
    siteHeader.classList.toggle("scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  // ===== FAQ Accordion =====
  document.querySelectorAll(".faq-trigger").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      var panel = item ? item.querySelector(".faq-panel") : null;
      if (!item || !panel) return;
      var isOpen = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", isOpen ? "false" : "true");
      item.classList.toggle("is-open", !isOpen);
      if (isOpen) {
        panel.setAttribute("hidden", "");
      } else {
        panel.removeAttribute("hidden");
      }
    });
  });

  // ===== Software Interface Lightbox =====
  var lightbox = document.getElementById("ptLightbox");
  var lbImg = document.getElementById("ptLightboxImg");
  var lbCaption = document.getElementById("ptLightboxCaption");
  var lbClose = document.getElementById("ptLightboxClose");
  var lbPrev = document.getElementById("ptLightboxPrev");
  var lbNext = document.getElementById("ptLightboxNext");
  var screenCards = Array.prototype.slice.call(document.querySelectorAll(".screen-card"));
  var currentIndex = 0;
  var lastFocusedEl = null;
  var lightboxOpen = false;

  function updateLightboxView() {
    if (!screenCards.length || !lbImg || !lbCaption) return;
    var card = screenCards[currentIndex];
    var img = card.querySelector("img");
    var captionEl = card.querySelector(".screen-caption");
    if (img) {
      lbImg.src = img.getAttribute("src") || "";
      lbImg.alt = img.getAttribute("alt") || "";
    }
    if (captionEl) {
      lbCaption.textContent = captionEl.textContent || "";
    }
  }

  function openLightbox(index) {
    if (!lightbox || !screenCards.length) return;
    lastFocusedEl = document.activeElement;
    currentIndex = (index + screenCards.length) % screenCards.length;
    updateLightboxView();
    lightbox.removeAttribute("hidden");
    lightboxOpen = true;
    document.body.style.overflow = "hidden";
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.setAttribute("hidden", "");
    lightboxOpen = false;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  screenCards.forEach(function (card, idx) {
    card.addEventListener("click", function () {
      openLightbox(idx);
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) {
    lbPrev.addEventListener("click", function () {
      currentIndex = (currentIndex - 1 + screenCards.length) % screenCards.length;
      updateLightboxView();
    });
  }
  if (lbNext) {
    lbNext.addEventListener("click", function () {
      currentIndex = (currentIndex + 1) % screenCards.length;
      updateLightboxView();
    });
  }

  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (lightboxOpen) closeLightbox();
      if (mobileDrawer && mobileDrawer.classList.contains("open")) {
        setMobileMenuOpen(false);
        if (mobileMenuBtn) mobileMenuBtn.focus();
      }
    } else if (lightboxOpen && e.key === "ArrowLeft" && lbPrev) {
      lbPrev.click();
    } else if (lightboxOpen && e.key === "ArrowRight" && lbNext) {
      lbNext.click();
    }
  });

  window.addEventListener("poseidon:langchange", function (e) {
    currentLang = (e.detail && e.detail.lang) || currentLang;
    syncWhatsAppLinks();
    if (lightboxOpen) updateLightboxView();
  });

  // ===== Product Inquiry Form (Formspree + Product-Specific WhatsApp) =====
  function setFormFeedback(text, state) {
    if (!feedbackEl) return;
    feedbackEl.textContent = text || "";
    feedbackEl.className = "form-feedback";
    if (state) feedbackEl.classList.add(state);
  }

  if (contactForm) {
    contactForm.addEventListener("input", syncWhatsAppLinks);
    contactForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      var dict = getMergedDict(currentLang);
      var nameEl = document.getElementById("ptName");
      var emailEl = document.getElementById("ptEmail");
      var messageEl = document.getElementById("ptMessage");

      var name = nameEl ? nameEl.value.trim() : "";
      var email = emailEl ? emailEl.value.trim() : "";
      var message = messageEl ? messageEl.value.trim() : "";
      var emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !emailValid || !message) {
        setFormFeedback(dict.formValidation, "is-error");
        return;
      }

      setFormFeedback(dict.formSending, "is-loading");

      try {
        var endpoint = contactForm.getAttribute("action") || "https://formspree.io/f/mzerdkly";
        var response = await fetch(endpoint, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: name,
            email: email,
            interest: dict.waProductName || productKey,
            message: message,
            lang: currentLang,
            source: "poseidon-technologies-product-" + productKey
          })
        });

        if (!response.ok) throw new Error("HTTP_" + response.status);
        setFormFeedback(dict.formSuccess, "is-success");
        contactForm.reset();
        syncWhatsAppLinks();
      } catch (_) {
        setFormFeedback(dict.formError, "is-error");
      }
    });
  }

  syncWhatsAppLinks();
})();

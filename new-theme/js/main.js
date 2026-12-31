/**
 * POSEIDON TECHNOLOGIES - Corporate Light Theme Script (Phase 5 Multilingual)
 * Uses centralized PoseidonI18n ("poseidon_tech_lang") with zero legacy collision.
 */
(function () {
  "use strict";

  var i18n = window.PoseidonI18n;
  var currentLang = i18n ? i18n.init({ scope: "home" }) : "tr";

  function getDict() {
    return i18n ? i18n.getDict("home", null, currentLang) : {};
  }

  var siteHeader = document.getElementById("siteHeader");
  var mobileMenuBtn = document.getElementById("mobileMenuBtn");
  var mobileDrawer = document.getElementById("mobileDrawer");
  var contactForm = document.getElementById("ptContactForm");
  var whatsappBtn = document.getElementById("ptWhatsappBtn");
  var directWhatsappChannel = document.getElementById("directWhatsappChannel");
  var feedbackEl = document.getElementById("ptFormFeedback");

  function buildWhatsAppLink() {
    var dict = getDict();
    var nameEl = document.getElementById("ptName");
    var emailEl = document.getElementById("ptEmail");
    var interestEl = document.getElementById("ptInterest");
    var messageEl = document.getElementById("ptMessage");

    var name = nameEl ? nameEl.value.trim() : "";
    var email = emailEl ? emailEl.value.trim() : "";
    var interest = interestEl ? interestEl.value : "";
    var message = messageEl ? messageEl.value.trim() : "";

    var lines = [dict.waIntro || "Poseidon Technologies"];
    if (name) lines.push(dict.formNameLbl + ": " + name);
    if (email) lines.push(dict.formEmailLbl + ": " + email);
    if (interest) lines.push(dict.formTopicLbl + ": " + interest);
    if (message) lines.push(dict.formMsgLbl + ": " + message);

    return "https://wa.me/905316640705?text=" + encodeURIComponent(lines.join("\n"));
  }

  function syncWhatsAppLinks() {
    var url = buildWhatsAppLink();
    if (whatsappBtn) whatsappBtn.href = url;
    if (directWhatsappChannel) {
      var dict = getDict();
      directWhatsappChannel.href =
        "https://wa.me/905316640705?text=" + encodeURIComponent(dict.waIntro || "Poseidon Technologies");
    }
  }

  window.addEventListener("poseidon:langchange", function (e) {
    currentLang = (e.detail && e.detail.lang) || currentLang;
    syncWhatsAppLinks();
  });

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

    mobileDrawer.querySelectorAll("a[href^='#'], a[href]").forEach(function (link) {
      if (link.closest(".pt-lang-dropdown")) return;
      link.addEventListener("click", function () {
        setMobileMenuOpen(false);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileDrawer.classList.contains("open")) {
        setMobileMenuOpen(false);
        mobileMenuBtn.focus();
      }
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

  // ===== Sticky Header Shadow on Scroll =====
  function updateHeaderScroll() {
    if (!siteHeader) return;
    siteHeader.classList.toggle("scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  // ===== Smooth Scroll with Header Offset =====
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      var target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      var headerHeight = siteHeader ? siteHeader.offsetHeight : 76;
      var topPos = target.getBoundingClientRect().top + window.scrollY - headerHeight - 10;
      window.scrollTo({
        top: Math.max(0, topPos),
        behavior: "smooth"
      });
    });
  });

  // ===== Subtle Intersection Reveal =====
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length > 0) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  // ===== Corporate Inquiry Form (Formspree + Live WhatsApp Sync) =====
  function setFormFeedback(text, state) {
    if (!feedbackEl) return;
    feedbackEl.textContent = text || "";
    feedbackEl.className = "form-feedback";
    if (state) feedbackEl.classList.add(state);
  }

  if (contactForm) {
    contactForm.addEventListener("input", syncWhatsAppLinks);
    contactForm.addEventListener("change", syncWhatsAppLinks);

    contactForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      var dict = getDict();

      var nameEl = document.getElementById("ptName");
      var emailEl = document.getElementById("ptEmail");
      var interestEl = document.getElementById("ptInterest");
      var messageEl = document.getElementById("ptMessage");

      var name = nameEl ? nameEl.value.trim() : "";
      var email = emailEl ? emailEl.value.trim() : "";
      var interest = interestEl ? interestEl.value : "";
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
            interest: interest,
            message: message,
            lang: currentLang,
            source: "poseidon-technologies-new-theme"
          })
        });

        if (!response.ok) {
          throw new Error("HTTP_" + response.status);
        }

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

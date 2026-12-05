
/* Tree Service Duluth — nav, theme, back-to-top, own Formspree fetch handler. */
(function () {
  "use strict";
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
  // Theme toggle
  var themeBtn = document.querySelector(".theme-toggle");
  if (themeBtn) {
    var syncIcon = function () {
      themeBtn.textContent = document.documentElement.getAttribute("data-theme") === "dark" ? "\u263E" : "\u2600";
    };
    syncIcon();
    themeBtn.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("tsd-theme", next); } catch (e) {}
      syncIcon();
    });
  }
  // Mobile nav
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }
  // Submenus
  document.querySelectorAll(".nav-sub-toggle").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var li = btn.closest(".has-sub");
      var open = li.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.addEventListener("click", function () {
    document.querySelectorAll(".has-sub.open").forEach(function (li) {
      li.classList.remove("open");
    });
  });
  // Back to top
  var toTop = document.querySelector(".to-top");
  if (toTop) {
    window.addEventListener("scroll", function () {
      toTop.hidden = window.scrollY < 600;
    }, { passive: true });
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  // Forms — own fetch handler; never a native POST redirect to Formspree.
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-fs-form]").forEach(function (form) {
    if (form.dataset.fsInit) return;
    form.dataset.fsInit = "1";
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = form.querySelector("[data-fs-submit-btn]");
      var wrap = form.parentElement;
      var thanks = wrap ? wrap.querySelector(".form-thanks") : null;
      var errBox = wrap ? wrap.querySelector(".form-error-box") : null;
      function showError(msg) {
        if (errBox) { errBox.textContent = msg; errBox.hidden = false; }
        if (thanks) thanks.hidden = true;
      }
      function hideError() { if (errBox) errBox.hidden = true; }
      var consent = form.querySelector('input[name="consent"]');
      var consentField = consent ? consent.closest(".checkbox-field") : null;
      var firstBad = null;
      form.querySelectorAll("[required]").forEach(function (field) {
        var bad = field.type === "checkbox" ? !field.checked : !String(field.value || "").trim();
        if (bad && !firstBad) firstBad = field;
      });
      if (consentField) consentField.classList.remove("invalid");
      if (!consent || !consent.checked) {
        if (consentField) consentField.classList.add("invalid");
        showError("Please tick the consent box so we can contact you about your service request.");
        if (consent) consent.focus();
        return;
      }
      if (firstBad) {
        showError("Please fill in all required fields before sending your request.");
        firstBad.focus();
        return;
      }
      hideError();
      var originalLabel = btn ? btn.textContent : "";
      if (btn) { btn.disabled = true; btn.textContent = "Sending\u2026"; }
      fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { "Accept": "application/json" }
      }).then(function (response) {
        if (!response.ok) throw new Error("Formspree error " + response.status);
        return response.json().catch(function () { return {}; });
      }).then(function () {
        form.hidden = true;
        if (thanks) {
          thanks.hidden = false;
          thanks.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
        }
      }).catch(function () {
        showError("Something went wrong sending the form. Please try again, or call (844) 443-0150 instead.");
        if (btn) { btn.disabled = false; btn.textContent = originalLabel; }
      });
    });
  });
  // Scroll reveal — classes added by JS only; content visible with JS off.
  if (!reduced && "IntersectionObserver" in window) {
    var els = document.querySelectorAll("main section:not(.hero), main .card, main .side-card, main details.faq, main .table-wrap, main .page-media");
    els.forEach(function (el) { el.classList.add("reveal"); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }
})();

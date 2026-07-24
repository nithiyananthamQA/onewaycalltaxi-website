/* ============================================================
   UI interactions — nav, theme, scroll reveal, sticky header
   Small, dependency-free, respects reduced-motion.
   ============================================================ */
(function () {
  "use strict";

  /* year in footer */
  var yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  /* sticky header shadow on scroll */
  var head = document.getElementById("head");
  if (head) {
    var onScroll = function () { head.classList.toggle("scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* mobile nav toggle */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navlinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.tagName === "A") { navLinks.classList.remove("open"); navToggle.setAttribute("aria-expanded", "false"); }
    });
  }

  /* theme toggle — persists choice, defaults to OS preference */
  var themeBtn = document.getElementById("themeBtn");
  var saved = null;
  try { saved = localStorage.getItem("oct-theme"); } catch (e) {}
  if (saved) document.documentElement.setAttribute("data-theme", saved);
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme");
      if (!cur) cur = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      var next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("oct-theme", next); } catch (e) {}
    });
  }

  /* reveal on scroll — guide the eye down the page */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var useIO = !reduce && ("IntersectionObserver" in window);
  var io = null;
  if (useIO) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  }
  function reveal(el) { if (io) io.observe(el); else el.classList.add("in"); }
  document.querySelectorAll("[data-reveal]").forEach(reveal);

  /* popular routes grid (home) */
  var rg = document.getElementById("routeGrid");
  if (rg && window.OCT) {
    var top = window.OCT.routes.slice(0, 8);
    rg.innerHTML = top.map(function (r, i) {
      return '<a class="card route-card" data-reveal style="--reveal-delay:' + (i * 45) + 'ms" href="route.html?from=' +
        encodeURIComponent(r.from) + '&to=' + encodeURIComponent(r.to) + '">' +
        '<span class="r"><span class="from">' + r.from + '</span><span class="arw">→</span>' + r.to + '</span>' +
        '<span class="km">' + r.km + ' km</span></a>';
    }).join("");
    rg.querySelectorAll("[data-reveal]").forEach(reveal);
  }

  /* smooth-scroll for in-page anchors is handled by CSS scroll-behavior */
})();

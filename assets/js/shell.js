/* ============================================================
   Shared header + footer injector (keeps every page consistent,
   incl. social links). Set <body data-nav="tariff"> to mark active.
   ============================================================ */
(function () {
  "use strict";
  var active = document.body.getAttribute("data-nav") || "";
  var P = ""; // pages are all at site root

  var CALL_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';
  var WA_SVG = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15l-1.4 5 5.1-1.3A10 10 0 1 0 12 2z"/></svg>';

  function link(href, label, key) {
    return '<a href="' + href + '"' + (active === key ? ' aria-current="page"' : '') + '>' + label + '</a>';
  }

  var header =
    '<header class="site-head" id="head"><div class="wrap nav">' +
    '<a class="logo" href="index.html"><img src="assets/img/logo.webp" alt="One Way Call Taxi"></a>' +
    '<div class="spacer"></div>' +
    '<nav class="links" id="navlinks">' +
      link("index.html#book", "Book", "book") +
      link("tariff.html", "Tariff", "tariff") +
      link("routes.html", "Routes", "routes") +
      link("blog.html", "Blog", "blog") +
      link("about.html", "About", "about") +
      link("feedback.html", "Feedback", "feedback") +
      '<a class="call" href="tel:9499922073">' + CALL_SVG + ' 94999 22073</a>' +
    '</nav>' +
    '<button class="theme-btn" id="themeBtn" title="Toggle light / dark" aria-label="Toggle theme"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>' +
    '<button class="nav-toggle" id="navToggle" aria-label="Menu" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" width="24" height="24"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>' +
    '</div></header>';

  var footer =
    '<footer class="site-foot"><div class="wrap"><div class="foot-grid">' +
    '<div class="foot-brand"><a class="logo foot-logo" href="index.html"><img src="assets/img/logo.webp" alt="One Way Call Taxi"></a>' +
    '<p style="margin-top:1rem;color:#A9C6B4;font-size:var(--step--1);max-width:34ch">One-way drop taxi across Tamil Nadu, Bangalore, Pondicherry, Kerala &amp; Andhra Pradesh. Serving since 2016.</p>' +
    '<div class="socials">' +
      '<a href="https://www.facebook.com/One-way-call-taxi-service-101713587847968/" aria-label="Facebook" rel="noopener" target="_blank"><svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M14 9h3V6h-3a4 4 0 0 0-4 4v2H7v3h3v6h3v-6h3l1-3h-4v-2a1 1 0 0 1 1-1z"/></svg></a>' +
      '<a href="https://twitter.com/onewaycalltaxi1" aria-label="Twitter / X" rel="noopener" target="_blank"><svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M17 3h3l-7 8 8 10h-6l-5-6-5 6H3l8-9L3 3h6l4 5z"/></svg></a>' +
      '<a href="https://www.linkedin.com/company/one-way-call-taxi-india-private-limited" aria-label="LinkedIn" rel="noopener" target="_blank"><svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M4 4h3v3H4zM4 9h3v11H4zM10 9h3v1.5A3.5 3.5 0 0 1 16 9c3 0 4 2 4 5v6h-3v-6c0-1.5-.5-2.5-2-2.5S13 12.5 13 14v6h-3z"/></svg></a>' +
    '</div></div>' +
    '<div><h4>Quick links</h4><ul>' +
      '<li><a href="index.html#book">Book a taxi</a></li>' +
      '<li><a href="tariff.html">Tariff chart</a></li>' +
      '<li><a href="routes.html">Routes &amp; cities</a></li>' +
      '<li><a href="blog.html">Blog</a></li>' +
      '<li><a href="about.html">About &amp; contact</a></li>' +
      '<li><a href="feedback.html">Feedback</a></li>' +
    '</ul></div>' +
    '<div><h4>Get in touch</h4><ul>' +
      '<li><a href="tel:9499922073">Call · 94999 22073</a></li>' +
      '<li><a href="https://wa.me/919499922073">WhatsApp</a></li>' +
      '<li><a href="mailto:support@onewaycalltaxi.in">support@onewaycalltaxi.in</a></li>' +
      '<li><a href="https://play.google.com/store/apps/details?id=in.onewaycalltaxi.customer" rel="noopener" target="_blank">Android app</a></li>' +
    '</ul>' +
    '<h4 style="margin-top:1.2rem">Policies</h4><ul>' +
      '<li><a href="cancellation.html">Cancellation</a></li>' +
      '<li><a href="privacy.html">Privacy</a></li>' +
      '<li><a href="terms.html">Terms of use</a></li>' +
      '<li><a href="disclaimer.html">Disclaimer</a></li>' +
    '</ul></div>' +
    '</div><div class="foot-bottom">' +
    '<span>© <span id="yr"></span> One Way Call Taxi. All rights reserved.</span>' +
    '<span>24 × 7 · No hidden charges</span>' +
    '</div></div></footer>' +
    '<div class="fab-stack">' +
      '<a class="fab fab--wa" href="https://wa.me/919499922073" aria-label="WhatsApp">' + WA_SVG + '</a>' +
      '<a class="fab fab--call" href="tel:9499922073" aria-label="Call">' + CALL_SVG + '</a>' +
    '</div>';

  var hSlot = document.getElementById("site-header");
  var fSlot = document.getElementById("site-footer");
  if (hSlot) hSlot.outerHTML = header;
  if (fSlot) fSlot.outerHTML = footer;
})();

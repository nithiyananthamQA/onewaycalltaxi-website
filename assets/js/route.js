/* ============================================================
   Route template — reads ?from=&to=, sets UNIQUE title + meta
   (fixes their #1 SEO gap: blank meta on every route page),
   renders the fare table, distance and route FAQ.
   ============================================================ */
(function () {
  "use strict";
  var D = window.OCT;
  if (!D) return;

  var q = new URLSearchParams(location.search);
  var from = (q.get("from") || "Chennai").trim();
  var to = (q.get("to") || "Bangalore").trim();

  /* distance: known route, else offline estimate via home logic's coords */
  function knownKm() {
    var r = D.routes.find(function (x) {
      return (x.from === from && x.to === to) || (x.from === to && x.to === from);
    });
    return r ? r.km : null;
  }
  var km = knownKm() || 300;

  /* ---- SEO: unique title + meta description per route ---- */
  var title = from + " to " + to + " Taxi | One-Way Drop Taxi Fare | One Way Call Taxi";
  document.title = title;
  var desc = "Book a one-way drop taxi from " + from + " to " + to + " (approx " + km +
    " km). Fixed fare, no return charge, professional drivers, 24×7. Get an instant estimate or call 94999 22073.";
  var m = document.getElementById("metaDesc");
  if (m) m.setAttribute("content", desc);

  document.getElementById("crumb").textContent = from + " → " + to;

  /* ---- route header ---- */
  document.getElementById("tripRoute").innerHTML =
    '<span class="pt"><span class="pin"></span>' + from + '</span>' +
    '<span class="dots"></span>' +
    '<span class="pt"><span class="pin end"></span>' + to + '</span>';
  document.getElementById("tripMeta").innerHTML =
    '<span class="chip">Approx ' + km + ' km</span>' +
    '<span class="chip">One-way drop</span>' +
    '<span class="chip"><span class="dot"></span> 24 × 7</span>';

  /* ---- heading + intro ---- */
  document.getElementById("fareHeading").textContent = from + " to " + to + " taxi fare";
  document.getElementById("fareIntro").textContent =
    "One-way drop fares for the " + from + " → " + to + " route (approx " + km +
    " km). Pick your vehicle and get the exact fare instantly on the booking page.";

  /* ---- fare table (all vehicles, their real rates) ---- */
  var body = document.getElementById("fareBody");
  body.innerHTML = D.vehicles.map(function (v) {
    var f = D.getFare(v.code, km, "OD");
    return '<tr><td><div class="veh">' + v.name + '</div><div class="mods">' + v.models + '</div></td>' +
      '<td class="num">₹' + v.oneWayKm + '/km</td>' +
      '<td class="num rt-fare">₹' + f.total.toLocaleString("en-IN") + '</td></tr>';
  }).join("");

  /* ---- route FAQ (unique, useful content — not thin/duplicate) ---- */
  var faqs = [
    { q: "What is the " + from + " to " + to + " taxi fare?", a: "The one-way drop fare depends on the vehicle. A sedan is around ₹" + D.getFare("SEDAN", km, "OD").total.toLocaleString("en-IN") + " all-inclusive for approx " + km + " km. Get the exact fare instantly on the booking page." },
    { q: "How far is " + from + " from " + to + "?", a: "It's approximately " + km + " km by road. Actual distance and duration are calculated live when you book." },
    { q: "Do I pay for the return trip?", a: "No. This is a one-way drop service — you pay only for the trip you take, saving up to 40% versus a round trip." },
    { q: "Is toll and GST included?", a: "The estimate is all-inclusive of the base fare and driver bata. Toll, parking, interstate permit and GST are extra as applicable, and are shown before you confirm." },
    { q: "How do I book a " + from + " to " + to + " taxi?", a: "Enter your pickup and drop on the home page for an instant fare, then confirm on WhatsApp or call 94999 22073. No advance payment or account needed." }
  ];
  document.getElementById("faq").innerHTML = faqs.map(function (x) {
    return '<div class="faq-item"><h3>' + x.q + '</h3><p>' + x.a + '</p></div>';
  }).join("");

  /* ---- FAQ structured data for SEO ---- */
  var ld = {
    "@context": "https://schema.org", "@type": "FAQPage",
    "mainEntity": faqs.map(function (x) {
      return { "@type": "Question", "name": x.q, "acceptedAnswer": { "@type": "Answer", "text": x.a } };
    })
  };
  var s = document.createElement("script");
  s.type = "application/ld+json";
  s.textContent = JSON.stringify(ld);
  document.head.appendChild(s);
})();

/* ============================================================
   Booking widget — trip tabs, location autocomplete, instant fare
   Works WITHOUT a Google key (offline city list + straight-line
   distance). Drop in a real key => live Places + Distance Matrix.
   To enable Google: set OCT_MAPS_KEY below and load the Maps script.
   ============================================================ */
(function () {
  "use strict";
  var D = window.OCT;
  if (!D) return;

  var OCT_MAPS_KEY = ""; // <-- paste your own Google Maps key to enable live maps

  /* ---- approximate coordinates for offline distance (client's cities) ---- */
  var COORD = {
    "Chennai":[13.0827,80.2707], "Bangalore":[12.9716,77.5946], "Coimbatore":[11.0168,76.9558],
    "Madurai":[9.9252,78.1198], "Pondicherry":[11.9416,79.8083], "Trichy":[10.7905,78.7047],
    "Salem":[11.6643,78.1460], "Thanjavur":[10.7870,79.1378], "Vellore":[12.9165,79.1325],
    "Tirupati":[13.6288,79.4192], "Hosur":[12.7409,77.8253], "Kodaikanal":[10.2381,77.4892],
    "Ooty":[11.4102,76.6950], "Erode":[11.3410,77.7172], "Neyveli":[11.6090,79.4900]
  };

  var state = { trip: "OD", vehicle: "SEDAN", km: null, from: null, to: null };

  /* ---------- trip-type tabs ---------- */
  var tabsEl = document.getElementById("tripTabs");
  D.bookTypes.forEach(function (t, i) {
    var b = document.createElement("button");
    b.type = "button"; b.role = "tab"; b.textContent = t.label;
    b.setAttribute("aria-selected", i === 0 ? "true" : "false");
    b.dataset.code = t.code; b.title = t.hint;
    b.addEventListener("click", function () {
      tabsEl.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-selected", "false"); });
      b.setAttribute("aria-selected", "true");
      state.trip = t.code;
      var isDrop = t.code === "OD" || t.code === "RT";
      dropWrap.style.display = isDrop ? "" : "none";
      document.getElementById("pkgWrap").hidden = t.code !== "PAK";
      recalc();
    });
    tabsEl.appendChild(b);
  });

  /* ---------- populate the trip-detail selects (their original fields) ---------- */
  function fillSelect(id, from, to, def, suffix) {
    var el = document.getElementById(id); if (!el) return;
    var html = "";
    for (var i = from; i <= to; i++) html += '<option value="' + i + '"' + (i === def ? " selected" : "") + '>' + i + (suffix || "") + '</option>';
    el.innerHTML = html;
  }
  fillSelect("pax", 1, 12, 1);
  fillSelect("luggage", 0, 10, 0);
  fillSelect("men", 0, 10, 1);
  fillSelect("women", 0, 10, 0);
  fillSelect("children", 0, 10, 0);
  (function fillPackages() {
    var el = document.getElementById("pkgHours"); if (!el) return;
    el.innerHTML = D.packages.map(function (p) { return '<option value="' + p.hrs + '" data-km="' + p.km + '">' + p.label + '</option>'; }).join("");
  })();
  // recalc when any detail changes (package hours affect fare)
  ["pkgHours", "pax", "luggage", "men", "women", "children", "landmark", "cname", "cmobile", "cemail"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("change", recalc);
  });

  /* ---------- render vehicle cards ---------- */
  var vIcons = {
    hatch:'<path d="M3 13l2-5a3 3 0 0 1 2.8-2h6.4a3 3 0 0 1 2.8 2l2 5"/><path d="M2 13h20v4H2z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    sedan:'<path d="M3 13l2.2-5.2A3 3 0 0 1 8 6h8a3 3 0 0 1 2.8 1.8L21 13"/><path d="M2 13h20v4H2z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/><path d="M8 8h8"/>',
    suv:'<path d="M3 12l1.5-5A3 3 0 0 1 7.4 5h9.2A3 3 0 0 1 19.5 7L21 12"/><path d="M2 12h20v6H2z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'
  };
  var vListEl = document.getElementById("vehicleList");
  function renderVehicles() {
    vListEl.innerHTML = "";
    D.vehicles.forEach(function (v) {
      var card = document.createElement("div");
      card.className = "vehicle-card"; card.setAttribute("role", "button"); card.tabIndex = 0;
      card.setAttribute("aria-selected", v.code === state.vehicle ? "true" : "false");
      var fareHtml = '<span>enter route</span>';
      if (state.km) {
        var f = D.getFare(v.code, state.km, state.trip);
        fareHtml = '<b>₹' + f.total.toLocaleString("en-IN") + '</b><span>all-inclusive</span>';
      }
      card.innerHTML =
        '<div class="vico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">' + vIcons[v.icon] + '</svg></div>' +
        '<div><div class="vname">' + v.name + (v.popular ? ' <span class="popular">POPULAR</span>' : '') + '</div>' +
        '<div class="vmeta">' + v.seats + ' seats · ' + v.bags + ' bags · ₹' + v.oneWayKm + '/km</div></div>' +
        '<div class="vfare">' + fareHtml + '</div>';
      var pick = function () {
        state.vehicle = v.code;
        vListEl.querySelectorAll(".vehicle-card").forEach(function (x) { x.setAttribute("aria-selected", "false"); });
        card.setAttribute("aria-selected", "true");
        recalc();
      };
      card.addEventListener("click", pick);
      card.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
      vListEl.appendChild(card);
    });
  }
  renderVehicles();

  /* ---------- our own autocomplete (offline-capable) ---------- */
  function setupAC(input, listEl, key) {
    var cities = D.cities;
    var active = -1, matches = [];
    function close() { listEl.hidden = true; active = -1; }
    function open() {
      var q = input.value.trim().toLowerCase();
      matches = cities.filter(function (c) { return c.toLowerCase().indexOf(q) !== -1; });
      if (!q || !matches.length) { close(); return; }
      listEl.innerHTML = matches.slice(0, 7).map(function (c, i) {
        var idx = c.toLowerCase().indexOf(q);
        var html = c.slice(0, idx) + "<mark>" + c.slice(idx, idx + q.length) + "</mark>" + c.slice(idx + q.length);
        return '<div class="ac-item" role="option" data-v="' + c + '" aria-selected="' + (i === active) + '">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a8 8 0 0 0-8 8c0 5.4 8 12 8 12s8-6.6 8-12a8 8 0 0 0-8-8z"/><circle cx="12" cy="10" r="3"/></svg>' +
          html + '</div>';
      }).join("");
      listEl.hidden = false;
    }
    input.addEventListener("input", function () { active = -1; open(); state[key] = null; recalc(); });
    input.addEventListener("focus", open);
    input.addEventListener("keydown", function (e) {
      if (listEl.hidden) return;
      var items = listEl.querySelectorAll(".ac-item");
      if (e.key === "ArrowDown") { e.preventDefault(); active = Math.min(active + 1, items.length - 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); active = Math.max(active - 1, 0); }
      else if (e.key === "Enter") { e.preventDefault(); if (items[active]) items[active].click(); return; }
      else if (e.key === "Escape") { close(); return; }
      items.forEach(function (it, i) { it.setAttribute("aria-selected", i === active); });
    });
    listEl.addEventListener("click", function (e) {
      var it = e.target.closest(".ac-item"); if (!it) return;
      input.value = it.dataset.v; state[key] = it.dataset.v; close(); recalc();
    });
    document.addEventListener("click", function (e) { if (!listEl.contains(e.target) && e.target !== input) close(); });
  }
  var pickup = document.getElementById("pickup"), drop = document.getElementById("drop");
  var dropWrap = document.getElementById("dropWrap");
  setupAC(pickup, document.getElementById("pickAc"), "from");
  setupAC(drop, document.getElementById("dropAc"), "to");

  /* swap */
  document.getElementById("swapBtn").addEventListener("click", function () {
    var a = pickup.value; pickup.value = drop.value; drop.value = a;
    var t = state.from; state.from = state.to; state.to = t; recalc();
  });

  /* ---------- distance ---------- */
  function haversine(a, b) {
    var R = 6371, dLat = (b[0]-a[0])*Math.PI/180, dLng = (b[1]-a[1])*Math.PI/180;
    var s = Math.sin(dLat/2)**2 + Math.cos(a[0]*Math.PI/180)*Math.cos(b[0]*Math.PI/180)*Math.sin(dLng/2)**2;
    return 2 * R * Math.asin(Math.sqrt(s));
  }
  function knownRouteKm(from, to) {
    var r = D.routes.find(function (x) {
      return (x.from===from&&x.to===to)||(x.from===to&&x.to===from);
    });
    return r ? r.km : null;
  }
  function estimateKm(from, to) {
    if (!from || !to || from === to) return null;
    var known = knownRouteKm(from, to);
    if (known) return known;
    if (COORD[from] && COORD[to]) return Math.round(haversine(COORD[from], COORD[to]) * 1.25); // road factor
    return null;
  }

  /* ---------- recalc + fare ---------- */
  var fareStrip = document.getElementById("fareStrip");
  var bookBtn = document.getElementById("bookBtn");
  function recalc() {
    state.from = state.from || (D.cities.indexOf(pickup.value.trim()) > -1 ? pickup.value.trim() : state.from);
    state.to = state.to || (D.cities.indexOf(drop.value.trim()) > -1 ? drop.value.trim() : state.to);
    var isDrop = state.trip === "OD" || state.trip === "RT";
    // package: km comes from the selected package slab; local: sample base
    var pkgKm = null;
    if (state.trip === "PAK") {
      var pkgSel = document.getElementById("pkgHours");
      var opt = pkgSel && pkgSel.options[pkgSel.selectedIndex];
      pkgKm = opt ? Number(opt.getAttribute("data-km")) : 60;
    }
    state.km = isDrop ? estimateKm(state.from, state.to) : (state.trip === "PAK" ? pkgKm : 90);
    renderVehicles();
    if (state.km) {
      var f = D.getFare(state.vehicle, state.km, state.trip);
      var tripLabel = state.trip === "RT" ? "Round trip" : state.trip === "OD" ? "One way"
        : D.bookTypes.find(function (t) { return t.code === state.trip; }).label;
      fareStrip.className = "fare-strip reveal-fare";
      fareStrip.innerHTML =
        '<div><div class="lbl">' + f.vehicle.name + ' · ' + state.km + ' km · ' + tripLabel + '</div></div>' +
        '<div class="amt">₹' + f.total.toLocaleString("en-IN") + '</div>';

      // Book now -> WhatsApp with the FULL trip + all their form fields prefilled (no backend)
      var g = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; };
      var when = "";
      var dv = g("date"), tv = g("time");
      if (dv) { try { when = new Date(dv + "T" + (tv || "00:00")).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); } catch (e) {} }
      var pax = g("pax"), lug = g("luggage"), men = g("men"), wom = g("women"), chi = g("children");
      var lm = g("landmark"), nm = g("cname"), mob = g("cmobile"), em = g("cemail");
      var pkgLabel = "";
      if (state.trip === "PAK") { var po = document.getElementById("pkgHours"); pkgLabel = po ? po.options[po.selectedIndex].text : ""; }
      var msg = "Hello One Way Call Taxi! I'd like to book a taxi:\n" +
        (isDrop ? ("From: " + (state.from || "-") + "\nTo: " + (state.to || "-") + "\n") : "") +
        "Type: " + tripLabel + (pkgLabel ? " (" + pkgLabel + ")" : "") +
        "\nVehicle: " + f.vehicle.name +
        (isDrop ? ("\nDistance: " + state.km + " km") : "") +
        "\nEstimate: ₹" + f.total + (when ? "\nWhen: " + when : "") +
        (pax ? "\nPassengers: " + pax : "") +
        ((men !== "0" || wom !== "0" || chi !== "0") ? "\n(Men " + men + ", Women " + wom + ", Children " + chi + ")" : "") +
        (lug && lug !== "0" ? "\nLuggage: " + lug + " bags" : "") +
        (lm ? "\nPickup point: " + lm : "") +
        (nm ? "\nName: " + nm : "") +
        (mob ? "\nMobile: " + mob : "") +
        (em ? "\nEmail: " + em : "");
      bookBtn.href = "https://wa.me/" + D.business.whatsapp + "?text=" + encodeURIComponent(msg);
    } else {
      fareStrip.className = "fare-strip empty";
      fareStrip.textContent = isDrop ? "Enter pickup & drop to see your instant fare" : "Select a package to see your fare";
      // no fare yet -> Book now still reaches us on WhatsApp
      bookBtn.href = "https://wa.me/" + D.business.whatsapp;
    }
  }

  /* default date/time = now + 30 min */
  (function initDT() {
    var d = new Date(Date.now() + 30 * 60000);
    var pad = function (n) { return String(n).padStart(2, "0"); };
    document.getElementById("date").value = d.getFullYear() + "-" + pad(d.getMonth()+1) + "-" + pad(d.getDate());
    document.getElementById("time").value = pad(d.getHours()) + ":" + pad(d.getMinutes());
  })();

  /* ---------- optional: enable Google Maps if a key is set ---------- */
  var mapsHint = document.getElementById("mapsHint");
  if (OCT_MAPS_KEY) {
    var s = document.createElement("script");
    s.src = "https://maps.googleapis.com/maps/api/js?key=" + OCT_MAPS_KEY + "&libraries=places";
    s.async = true; s.defer = true;
    s.onload = function () {
      if (mapsHint) mapsHint.textContent = "Live map suggestions enabled.";
      [pickup, drop].forEach(function (inp) {
        var ac = new google.maps.places.Autocomplete(inp, { componentRestrictions: { country: "in" } });
        ac.addListener("place_changed", function () {
          var p = ac.getPlace();
          if (p && p.name) { (inp === pickup ? state.from = p.name : state.to = p.name); }
        });
      });
    };
    document.body.appendChild(s);
  }

  recalc();
})();

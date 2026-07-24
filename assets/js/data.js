/* ============================================================
   One Way Call Taxi — SINGLE SOURCE OF TRUTH for data
   All figures are the client's own (from their tariff & route
   pages), normalised to ONE consistent set. When the real
   backend is ready, replace OCT.tariff / OCT.getFare with API calls.
   ============================================================ */
window.OCT = (function () {

  /* ---- business / contact (their real details) ---- */
  const business = {
    name: "One Way Call Taxi",
    tagline: "One-way drop taxi across South India — pay only one way, save up to 40%.",
    phone: "9499922073",
    phoneDisplay: "94999 22073",
    whatsapp: "919499922073",
    email: "support@onewaycalltaxi.in",
    playStore: "https://play.google.com/store/apps/details?id=in.onewaycalltaxi.customer",
    hours: "24 × 7",
    established: 2016,
    coverage: ["Tamil Nadu", "Bangalore", "Pondicherry", "Kerala", "Andhra Pradesh", "Tirupati"],
  };

  /* ---- vehicles (their fleet & categories) ---- */
  const vehicles = [
    {
      code: "HATCH", name: "Hatchback", seats: 3, bags: 1,
      models: "Indica, Figo, Ritz, Beat",
      oneWayKm: 12, roundKm: 11, minKmOneWay: 130,
      icon: "hatch",
    },
    {
      code: "SEDAN", name: "Sedan", seats: 4, bags: 3,
      models: "Swift Dzire, Zest, Xcent, Etios",
      oneWayKm: 13, roundKm: 12, minKmOneWay: 130,
      icon: "sedan", popular: true,
    },
    {
      code: "SUV", name: "SUV / MUV", seats: 7, bags: 4,
      models: "Innova, Xylo, Lodgy, Enjoy",
      oneWayKm: 18, roundKm: 16, minKmOneWay: 130,
      icon: "suv",
    },
  ];

  /* ---- fare rules (their tariff.html) ---- */
  const rules = {
    driverBata(km) { return km <= 400 ? 300 : 500; },   // their live JS rule
    minKmOneWay: 130,
    minKmRound: 250,
    gstNote: "Toll, parking, permit & GST extra as applicable.",
    hill: 300, kerala: 1, waitingPerMin: 2,
  };

  /* ---- booking types (surface Local & Package too — their site hides them) ---- */
  const bookTypes = [
    { code: "OD",  label: "One Way",   hint: "Drop only — pay one side" },
    { code: "RT",  label: "Round Trip",hint: "Return to pickup" },
    { code: "LOC", label: "Local",     hint: "Within-city hourly" },
    { code: "PAK", label: "Package",   hint: "Hourly / day packages" },
  ];

  /* ---- package hour options (their site: 5–12 hr slabs) ---- */
  const packages = [
    { hrs: 5,  km: 50,  label: "5 hrs / 50 km" },
    { hrs: 6,  km: 60,  label: "6 hrs / 60 km" },
    { hrs: 8,  km: 80,  label: "8 hrs / 80 km" },
    { hrs: 10, km: 100, label: "10 hrs / 100 km" },
    { hrs: 12, km: 120, label: "12 hrs / 120 km" },
  ];

  /* ---- popular routes (their real distances) ---- */
  const routes = [
    { from: "Chennai", to: "Bangalore",   km: 350 },
    { from: "Chennai", to: "Madurai",     km: 470 },
    { from: "Chennai", to: "Pondicherry", km: 150 },
    { from: "Chennai", to: "Coimbatore",  km: 500 },
    { from: "Chennai", to: "Trichy",      km: 320 },
    { from: "Chennai", to: "Salem",       km: 350 },
    { from: "Chennai", to: "Thanjavur",   km: 345 },
    { from: "Chennai", to: "Vellore",     km: 135 },
    { from: "Chennai", to: "Tirupati",    km: 135 },
    { from: "Chennai", to: "Hosur",       km: 310 },
    { from: "Chennai", to: "Kodaikanal",  km: 530 },
    { from: "Chennai", to: "Ooty",        km: 535 },
    { from: "Chennai", to: "Neyveli",     km: 200 },
    { from: "Bangalore", to: "Pondicherry", km: 320 },
    { from: "Bangalore", to: "Vellore",     km: 215 },
    { from: "Coimbatore", to: "Trichy",     km: 218 },
    { from: "Trichy", to: "Bangalore",      km: 350 },
  ];

  const cities = ["Chennai", "Bangalore", "Coimbatore", "Madurai", "Pondicherry", "Trichy",
    "Salem", "Thanjavur", "Vellore", "Tirupati", "Hosur", "Kodaikanal", "Ooty", "Erode", "Neyveli"];

  /* ---- fare estimator (transparent, single source) ---- */
  function getFare(vehicleCode, km, tripType) {
    const v = vehicles.find(x => x.code === vehicleCode) || vehicles[1];
    const round = tripType === "RT";
    const minKm = round ? rules.minKmRound : rules.minKmOneWay;
    const chargedKm = Math.max(km, minKm);
    const rate = round ? v.roundKm : v.oneWayKm;
    const base = chargedKm * rate * (round ? 2 : 1);
    const bata = rules.driverBata(km) * (round ? 2 : 1);
    const total = Math.round(base + bata);
    return {
      vehicle: v, rate, chargedKm, km, tripType,
      base: Math.round(base), bata, total,
      breakdown: [
        { label: `${chargedKm} km × ₹${rate}/km${round ? " × 2" : ""}`, value: Math.round(base) },
        { label: `Driver bata${round ? " × 2" : ""}`, value: bata },
      ],
      note: rules.gstNote,
    };
  }

  return { business, vehicles, rules, bookTypes, packages, routes, cities, getFare };
})();

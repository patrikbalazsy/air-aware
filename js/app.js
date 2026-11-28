// Air Aware — map + live AQHI overlay
(function () {
  var T = {
    en: {
      air: "Clean indoor air", mask: "Free masks & support",
      directions: "Directions", call: "Call",
      levels: ["Low risk", "Moderate risk", "High risk", "Very high risk"],
      advice: [
        "Ideal air quality for outdoor activities.",
        "Fine for most people. If you have asthma or a heart or lung condition, ease off hard outdoor activity if you notice symptoms.",
        "Smoky air. Reduce or reschedule hard outdoor activity, especially if you have asthma, a heart or lung condition, are pregnant, older, or caring for children. A clean-air space on the map can help.",
        "Very smoky air. Avoid hard outdoor activity. Spend time in a clean-air space, and wear a well-fitted N95 if you must go out — free at the health centres marked on the map."
      ],
      updated: "Updated", source: "Environment and Climate Change Canada",
      cached: "Live data unavailable — showing last reading from",
      unavailable: "Live air quality is unavailable right now. Check",
      demoOn: "Showing a simulated smoke day (AQHI 8). Tap again for live data.",
      demoBtn: "Preview a smoke day", demoBtnOn: "Back to live data"
    },
    fr: {
      air: "Air intérieur pur", mask: "Masques gratuits et soutien",
      directions: "Itinéraire", call: "Appeler",
      levels: ["Risque faible", "Risque modéré", "Risque élevé", "Risque très élevé"],
      advice: [
        "Qualité de l'air idéale pour les activités extérieures.",
        "Convient à la plupart des gens. Si vous souffrez d'asthme ou d'une maladie du cœur ou des poumons, réduisez les efforts intenses à l'extérieur si vous ressentez des symptômes.",
        "Air enfumé. Réduisez ou reportez les efforts intenses à l'extérieur, surtout si vous avez de l'asthme, une maladie du cœur ou des poumons, êtes enceinte, âgé(e) ou prenez soin d'enfants. Un lieu d'air pur sur la carte peut aider.",
        "Air très enfumé. Évitez les efforts intenses à l'extérieur. Restez dans un lieu d'air pur et portez un N95 bien ajusté si vous devez sortir — gratuit aux centres de santé indiqués sur la carte."
      ],
      updated: "Mis à jour", source: "Environnement et Changement climatique Canada",
      cached: "Données en direct indisponibles — dernière mesure du",
      unavailable: "La qualité de l'air en direct est indisponible. Consultez",
      demoOn: "Simulation d'une journée de fumée (CQAS 8). Appuyez de nouveau pour les données en direct.",
      demoBtn: "Simuler une journée de fumée", demoBtnOn: "Revenir aux données en direct"
    }
  };
  function t(k) { return T[window.AA_LANG || "en"][k]; }

  // Official AQHI colours, index 1..10 then 10+
  var COLORS = ["#01cbff", "#0099cc", "#016797", "#fffe03", "#ffcb00", "#ff9835", "#fd6866", "#fe0002", "#cc0001", "#9a0100", "#640100"];
  var API = "https://api.weather.gc.ca/collections/aqhi-observations-realtime/items?f=json&location_id=JAFUV&latest=true";
  var PAGE = "https://weather.gc.ca/airquality/pages/bcaq-008_e.html";
  var CACHE = "airaware-aqhi";

  // ---------- Map ----------
  var mobile = window.matchMedia("(max-width: 640px)").matches;
  var map = L.map("map", { zoomControl: false }).setView([49.875, -119.47], 12);
  L.control.zoom({ position: "topright" }).addTo(map);
  L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
    maxZoom: 19, subdomains: "abcd",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
  }).addTo(map);

  var ICONS = {
    air: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M3 9h11a3 3 0 1 0-3-3"/><path d="M3 15h15a3 3 0 1 1-3 3"/></svg>',
    mask: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
  };
  function icon(type) {
    return L.divIcon({ className: "", html: '<div class="pin pin-' + type + '">' + ICONS[type] + "</div>", iconSize: [28, 28], iconAnchor: [14, 14], popupAnchor: [0, -14] });
  }
  document.querySelectorAll("[data-pin]").forEach(function (el) {
    var type = el.getAttribute("data-pin");
    el.innerHTML = '<div class="pin pin-' + type + '">' + ICONS[type] + "</div>";
  });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function popup(loc) {
    var fr = window.AA_LANG === "fr";
    var html =
      '<div class="pop-tag ' + loc.type + '">' + t(loc.type) + "</div>" +
      '<div class="pop-name">' + esc(loc.name) + "</div>" +
      '<p class="pop-addr">' + esc(loc.address) + "</p>" +
      '<p class="pop-desc">' + esc(fr && loc.desc_fr ? loc.desc_fr : loc.desc) + "</p>" +
      '<div class="pop-actions"><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' +
      loc.lat + "," + loc.lng + '">' + t("directions") + "</a>";
    if (loc.phone) html += '<a class="ghost" href="tel:' + loc.phone.replace(/\D/g, "") + '">' + t("call") + " " + loc.phone + "</a>";
    return html + "</div>";
  }

  var layers = { air: L.layerGroup().addTo(map), mask: L.layerGroup().addTo(map) };
  window.LOCATIONS.forEach(function (loc) {
    L.marker([loc.lat, loc.lng], { icon: icon(loc.type), title: loc.name, riseOnHover: true, zIndexOffset: loc.type === "mask" ? 1000 : 0 })
      .bindPopup(function () { return popup(loc); }, {
        maxWidth: 280,
        autoPanPaddingTopLeft: mobile ? [16, 140] : [350, 80],
        autoPanPaddingBottomRight: mobile ? [16, 270] : [20, 20]
      })
      .addTo(layers[loc.type]);
  });

  // Frame every location, leaving room for the overlay panels
  map.fitBounds(L.latLngBounds(window.LOCATIONS.map(function (l) { return [l.lat, l.lng]; })), {
    paddingTopLeft: mobile ? [20, 110] : [350, 40],
    paddingBottomRight: mobile ? [20, 250] : [60, 40]
  });

  document.querySelectorAll(".legend input").forEach(function (box) {
    box.addEventListener("change", function () {
      var g = layers[box.value];
      box.checked ? g.addTo(map) : map.removeLayer(g);
    });
  });

  // ---------- AQHI overlay ----------
  var el = {
    panel: document.querySelector(".aq"),
    ring: document.querySelector(".aq-ring"),
    level: document.querySelector(".aq-level"),
    advice: document.querySelector(".aq-advice"),
    meta: document.querySelector(".aq-meta"),
    demo: document.querySelector(".aq-demo"),
    scale: document.querySelector(".aq-scale")
  };
  el.scale.innerHTML = COLORS.map(function (c) { return '<span style="background:' + c + '"></span>'; }).join("");

  var state = { live: null, demo: false, error: false, cachedAt: null };

  function bucket(v) { return v <= 3 ? 0 : v <= 6 ? 1 : v <= 10 ? 2 : 3; }

  function fmtTime(iso) {
    try {
      return new Date(iso).toLocaleString(window.AA_LANG === "fr" ? "fr-CA" : "en-CA",
        { timeZone: "America/Vancouver", hour: "numeric", minute: "2-digit", weekday: "short", month: "short", day: "numeric" });
    } catch (e) { return iso; }
  }

  function render() {
    var reading = state.demo ? { aqhi: 8, time: null } : state.live;
    var srcLink = '<a href="' + PAGE + '" target="_blank" rel="noopener">' + t("source") + "</a>";

    el.demo.textContent = state.demo ? t("demoBtnOn") : t("demoBtn");
    el.demo.setAttribute("aria-pressed", state.demo ? "true" : "false");

    if (!reading) {
      el.ring.textContent = "–";
      el.ring.style.setProperty("--aq-color", "#9aa9bf");
      el.level.textContent = "AQHI";
      el.advice.textContent = "";
      el.meta.innerHTML = state.error ? t("unavailable") + " " + srcLink + "." : "…";
      return;
    }
    var v = Math.max(1, Math.round(reading.aqhi));
    var idx = Math.min(v, 11) - 1;
    var b = bucket(reading.aqhi);
    el.ring.textContent = reading.aqhi > 10.5 ? "10+" : v;
    el.ring.style.setProperty("--aq-color", COLORS[idx]);
    el.ring.classList.toggle("dark-text", idx >= 3 && idx <= 5);
    el.level.textContent = t("levels")[b];
    el.advice.textContent = t("advice")[b];

    if (state.demo) el.meta.textContent = t("demoOn");
    else if (state.cachedAt) el.meta.innerHTML = t("cached") + " " + fmtTime(reading.time) + ". " + srcLink;
    else el.meta.innerHTML = t("updated") + " " + fmtTime(reading.time) + " · " + srcLink;
  }

  function load() {
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
    fetch(API, ctrl ? { signal: ctrl.signal } : {})
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        var p = data.features && data.features[0] && data.features[0].properties;
        if (!p || typeof p.aqhi !== "number") throw new Error("no data");
        state.live = { aqhi: p.aqhi, time: p.observation_datetime };
        state.cachedAt = null;
        try { localStorage.setItem(CACHE, JSON.stringify(state.live)); } catch (e) {}
      })
      .catch(function () {
        var c = null;
        try { c = JSON.parse(localStorage.getItem(CACHE)); } catch (e) {}
        if (c) { state.live = c; state.cachedAt = true; } else { state.error = true; }
      })
      .then(function () { clearTimeout(timer); render(); });
  }

  el.demo.addEventListener("click", function () { state.demo = !state.demo; render(); });
  var collapse = document.querySelector(".aq-collapse");
  collapse.addEventListener("click", function () {
    var c = el.panel.classList.toggle("collapsed");
    collapse.textContent = c ? "▴" : "▾";
    collapse.setAttribute("aria-expanded", c ? "false" : "true");
  });

  document.addEventListener("aa:lang", function () { render(); map.closePopup(); });
  render();
  load();
  setInterval(load, 15 * 60 * 1000);
})();

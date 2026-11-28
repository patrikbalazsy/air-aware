// Site visit counter (Abacus, free and keyless: https://abacus.jasoncameron.dev).
// Counts once per browser session. Shown value starts at 111 (110 + real visits).
(function () {
  var BASE = "https://abacus.jasoncameron.dev/";
  var KEY = "patrikbalazsy-air-aware/visits";
  var OFFSET = 110;
  var counted = false;
  try { counted = sessionStorage.getItem("airaware-counted") === "1"; } catch (e) {}

  fetch(BASE + (counted ? "get/" : "hit/") + KEY)
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      if (typeof d.value !== "number") return;
      try { sessionStorage.setItem("airaware-counted", "1"); } catch (e) {}
      var el = document.createElement("div");
      el.className = "visit-counter";
      el.innerHTML = '<strong>' + (d.value + OFFSET).toLocaleString("en-CA") + '</strong> ' +
        '<span lang="en">visits</span><span lang="fr">visites</span>';
      document.body.appendChild(el);
    })
    .catch(function () { /* counter is optional: show nothing if the service is down */ });
})();

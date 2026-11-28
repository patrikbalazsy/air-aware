// Shared English/French toggle. Content is written in both languages in the HTML
// (elements marked lang="en" / lang="fr"); CSS hides the inactive one.
(function () {
  var KEY = "airaware-lang";
  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function store(v) {
    try { localStorage.setItem(KEY, v); } catch (e) { /* ignore */ }
  }
  var initial = new URLSearchParams(location.search).get("lang") || saved() ||
    ((navigator.language || "").toLowerCase().indexOf("fr") === 0 ? "fr" : "en");

  window.AA_LANG = initial === "fr" ? "fr" : "en";
  document.documentElement.lang = window.AA_LANG;

  function apply(l) {
    window.AA_LANG = l;
    document.documentElement.lang = l;
    store(l);
    var btn = document.querySelector(".lang-toggle");
    if (btn) {
      btn.textContent = l === "fr" ? "EN" : "FR";
      btn.setAttribute("aria-label", l === "fr" ? "Switch to English" : "Passer au français");
    }
    var t = document.querySelector("title[data-en]");
    if (t) document.title = t.getAttribute("data-" + l);
    document.dispatchEvent(new CustomEvent("aa:lang", { detail: l }));
  }

  document.addEventListener("DOMContentLoaded", function () {
    apply(window.AA_LANG);
    var btn = document.querySelector(".lang-toggle");
    if (btn) btn.addEventListener("click", function () {
      apply(window.AA_LANG === "fr" ? "en" : "fr");
    });
  });
})();

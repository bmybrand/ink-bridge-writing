/* Ink Bridge Writing - PPC Leads chat + form capture (replaces Tawk.to)
   Delayed until after full page load so Next.js hydration does not wipe the widget. */
(function () {
  if (window.__INK_PPC_BOOTSTRAPPED__) return;
  window.__INK_PPC_BOOTSTRAPPED__ = true;

  var SITE = "pk_aSO4kX6a7E1g9JWCOtwKmMVR";
  var BASE = "https://ppcleads.serverlinktestwebsites.com";
  var injectCount = 0;

  function hasChat() {
    return !!document.getElementById("ppc-chat-root");
  }

  function inject(src) {
    var s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.setAttribute("data-site", SITE);
    (document.body || document.documentElement).appendChild(s);
  }

  function loadWidgets(force) {
    if (!force && hasChat()) return;
    if (force) {
      try {
        window.PPCChat = undefined;
      } catch (e) {}
      document.querySelectorAll("script[src*='ppc-chat'],script[src*='ppc-leads']").forEach(function (el) {
        el.remove();
      });
      var old = document.getElementById("ppc-chat-root");
      if (old) old.remove();
    }
    injectCount += 1;
    var bust = "v=5&r=" + injectCount + "-" + Date.now();
    inject(BASE + "/ppc-chat.js?" + bust);
    inject(BASE + "/ppc-leads.js?" + bust);
  }

  function start() {
    // Wait for Next/polish to finish mutating the DOM
    setTimeout(function () {
      loadWidgets(false);
      // If hydration (or polish) removes the widget, put it back
      setInterval(function () {
        if (!hasChat()) loadWidgets(true);
      }, 1200);
    }, 900);
  }

  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();

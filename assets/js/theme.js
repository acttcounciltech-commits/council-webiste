/* Light / pure-black theme. Loaded in <head> before the page paints, so there is no flash.
   Saved choice wins; otherwise the device setting decides. */
(function () {
  var KEY = "cec-theme";
  var root = document.documentElement;
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function system() { return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; }
  function apply(t) { root.setAttribute("data-theme", t); root.style.colorScheme = t; }
  apply(saved() || system());

  // Follow the device setting live, until the person picks a theme themselves
  if (window.matchMedia) {
    var mq = matchMedia("(prefers-color-scheme: dark)");
    var onChange = function () { if (!saved()) { apply(system()); document.dispatchEvent(new CustomEvent("themechange")); } };
    mq.addEventListener ? mq.addEventListener("change", onChange) : mq.addListener(onChange);
  }

  window.Theme = {
    get: function () { return root.getAttribute("data-theme"); },
    // Switch theme; when started from a button, the new theme spreads out from it in a circle
    toggle: function (fromEl) {
      var next = this.get() === "dark" ? "light" : "dark";
      var set = function () {
        apply(next);
        try { localStorage.setItem(KEY, next); } catch (e) {}
        document.dispatchEvent(new CustomEvent("themechange"));
      };
      var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!document.startViewTransition || reduce || !fromEl) return set();
      var r = fromEl.getBoundingClientRect();
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      var radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.classList.add("theme-switching");
      var vt = document.startViewTransition(set);
      vt.ready.then(function () {
        root.animate(
          { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + radius + "px at " + x + "px " + y + "px)"] },
          { duration: 600, easing: "cubic-bezier(.22, 1, .36, 1)", pseudoElement: "::view-transition-new(root)" }
        );
      }).catch(function () {});
      vt.finished.then(function () { root.classList.remove("theme-switching"); }, function () { root.classList.remove("theme-switching"); });
    }
  };
})();

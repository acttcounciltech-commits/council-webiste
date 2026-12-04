/* Home: splits the council's name into words and letters for its opening (styles in hero-name.css),
   and gives the two buttons a ripple from where they are pressed. Loaded right after the hero, so it runs before the loading screen goes. */
(function () {
  const h = document.querySelector("#hero .hero-title.hn");
  if (h && !h.querySelector(".hn-w")) {
    const name = h.textContent.trim().replace(/\s+/g, " ");
    let i = 0;
    h.setAttribute("aria-label", name);
    h.innerHTML = name.split(" ").map((w, k) =>
      `<span class="hn-w" aria-hidden="true"><span class="hn-in" style="--k:${k}">${[...w].map((c) =>
        `<span class="hn-c" style="--i:${i++}">${c.replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x])}</span>`).join("")}</span></span>`).join(" ");
  }

  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll("#hero .hero-actions .btn").forEach((b) => {
    b.addEventListener("pointerdown", (e) => {
      if (calm.matches) return;
      const r = b.getBoundingClientRect(), d = document.createElement("span");
      d.className = "hn-ripple";
      d.setAttribute("aria-hidden", "true");
      d.style.left = `${e.clientX - r.left}px`;
      d.style.top = `${e.clientY - r.top}px`;
      d.style.setProperty("--s", Math.ceil((Math.hypot(r.width, r.height) * 2) / 12));
      b.appendChild(d);
      d.addEventListener("animationend", () => d.remove());
    });
  });
})();

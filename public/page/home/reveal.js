/* ============================================================
 *  Generic scroll reveal — fades/raises any [data-reveal-up]
 *  element in as it enters the viewport (used by the projects
 *  section). Respects reduced-motion. Self-contained.
 * ========================================================== */
(() => {
  "use strict";
  const els = document.querySelectorAll("[data-reveal-up]");
  if (!els.length) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    els.forEach((el) => el.classList.add("in"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );
  els.forEach((el) => io.observe(el));
})();

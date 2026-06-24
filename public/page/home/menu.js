/* ============================================================
 *  Home page — dropdown nav menu toggle
 *
 *  Desktop: open/close is driven by the pointer's position against
 *  the menu's *live* bounding box (small when closed, tall when open),
 *  NOT by mouseenter/mouseleave on the element. The pill resizes the
 *  instant it opens, and on this page (GSAP/Lenis/WebGL compositing)
 *  the enter/leave pair can misfire mid-transition — the pill shrinks
 *  back under the cursor and re-opens, producing an open/close loop.
 *  Geometry hit-testing with a small tolerance is immune to that.
 *
 *  Touch: tap the header to toggle.
 * ========================================================== */
(() => {
  "use strict";
  const root = document.documentElement;
  const menu = document.querySelector(".nav-menu");
  if (!menu) return;
  const head = menu.querySelector(".nm-head");
  const isTouch = window.matchMedia("(hover: none)").matches;
  const PAD = 10; // px of slack around the box so edge jitter never closes it
  let closeTimer = null;

  function open() {
    clearTimeout(closeTimer);
    if (menu.classList.contains("open")) return;
    menu.classList.add("open");
    root.classList.add("menu-open");
    if (head) head.setAttribute("aria-expanded", "true");
  }
  function close() {
    clearTimeout(closeTimer);
    if (!menu.classList.contains("open")) return;
    menu.classList.remove("open");
    root.classList.remove("menu-open");
    if (head) head.setAttribute("aria-expanded", "false");
  }

  if (!isTouch) {
    document.addEventListener(
      "pointermove",
      (e) => {
        const r = menu.getBoundingClientRect();
        const inside =
          e.clientX >= r.left - PAD &&
          e.clientX <= r.right + PAD &&
          e.clientY >= r.top - PAD &&
          e.clientY <= r.bottom + PAD;
        if (inside) {
          open();
        } else if (menu.classList.contains("open") && !closeTimer) {
          closeTimer = setTimeout(() => {
            closeTimer = null;
            close();
          }, 160);
        }
      },
      { passive: true }
    );
  }

  // Click/tap the header toggles (primary path on touch, also works on desktop)
  if (head)
    head.addEventListener("click", (e) => {
      e.preventDefault();
      menu.classList.contains("open") ? close() : open();
    });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
  const scrim = document.querySelector(".menu-scrim");
  if (scrim) scrim.addEventListener("click", close);
  menu.querySelectorAll(".nm-body a").forEach((a) => {
    a.addEventListener("click", () => setTimeout(close, 60));
  });
})();

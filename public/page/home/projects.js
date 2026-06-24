/* ============================================================
 *  Projects — floating glass "play" button that replaces the
 *  cursor while hovering a project thumbnail. Eased pop in / out
 *  and smooth follow (rAF, no CSS transition). Pointer devices
 *  only; touch keeps the native behaviour.
 * ========================================================== */
(() => {
  "use strict";
  const medias = document.querySelectorAll(".proj-media");
  if (!medias.length) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const cur = document.createElement("div");
  cur.className = "proj-cursor";
  cur.setAttribute("aria-hidden", "true");
  cur.innerHTML =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M8 5.5v13a1 1 0 0 0 1.52.86l10.5-6.5a1 1 0 0 0 0-1.72L9.52 4.64A1 1 0 0 0 8 5.5z"/>' +
    "</svg>";
  document.body.appendChild(cur);

  let tx = -300, ty = -300; // target (mouse) position
  let cx = -300, cy = -300; // eased position
  let scale = 0, scaleTarget = 0; // eased pop scale

  function loop() {
    cx += (tx - cx) * 0.2;
    cy += (ty - cy) * 0.2;
    scale += (scaleTarget - scale) * 0.18;
    cur.style.transform =
      "translate(" + cx + "px," + cy + "px) translate(-50%, -50%) scale(" +
      scale.toFixed(3) + ")";
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  document.addEventListener(
    "pointermove",
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
    },
    { passive: true }
  );

  medias.forEach((m) => {
    m.addEventListener("pointerenter", (e) => {
      tx = cx = e.clientX; // snap to the entry point so it pops in place
      ty = cy = e.clientY;
      scaleTarget = 1;
    });
    m.addEventListener("pointerleave", () => {
      scaleTarget = 0;
    });
  });
})();

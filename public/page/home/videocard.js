/* ============================================================
 *  Hero video card — the showreel autoplays muted + loops (set
 *  on the <video> markup). Clicking the card opens it fullscreen;
 *  while fullscreen it unmutes and shows native controls, then
 *  restores muted looping autoplay on exit.
 * ========================================================== */
(function () {
  "use strict";
  var card = document.querySelector(".video-card");
  if (!card) return;
  var vid = card.querySelector("video");
  if (!vid) return;

  function fsEl() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  card.addEventListener("click", function () {
    // already fullscreen -> let the native controls / Esc handle exit
    if (fsEl() === vid) return;
    if (vid.requestFullscreen) vid.requestFullscreen();
    else if (vid.webkitRequestFullscreen) vid.webkitRequestFullscreen();
    else if (vid.webkitEnterFullscreen) vid.webkitEnterFullscreen(); // iOS Safari
    else if (vid.msRequestFullscreen) vid.msRequestFullscreen();
  });

  function onFsChange() {
    if (fsEl() === vid) {
      // actively watching -> sound on, give them controls
      vid.muted = false;
      vid.controls = true;
    } else {
      // back inline -> restore the silent, controlless, looping autoplay
      vid.controls = false;
      vid.muted = true;
      var p = vid.play();
      if (p && p.catch) p.catch(function () {});
    }
  }
  document.addEventListener("fullscreenchange", onFsChange);
  document.addEventListener("webkitfullscreenchange", onFsChange);
})();

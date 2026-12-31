// Shared by the toddler games: fits them together with the picture menu in ToddlerGames/.
(() => {
  "use strict";
  // Opened from a Home Screen icon, so there are no tabs or address bar
  const app = navigator.standalone === true || matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches && !document.fullscreenElement;
  let fromMenu = app;
  try { fromMenu = fromMenu || sessionStorage.getItem("toddlermenu") === "1"; } catch (e) {}

  if (app) {
    // It already fills the screen. Browser full screen would only add a swipe that cancels it.
    const stay = () => Promise.resolve();
    Element.prototype.requestFullscreen = stay;
    Element.prototype.webkitRequestFullscreen = stay;
  }
  const home = document.querySelector("a.home");
  if (fromMenu && home) {
    home.href = "../ToddlerGames/";
    home.textContent = "← All games";
    // Leave no history behind, so swiping from the edge can't go back
    home.addEventListener("click", e => { e.preventDefault(); location.replace(home.href); });
  }
})();

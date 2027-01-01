/* Hamster Gourmet v25.11.12 — background endless level builder. */
importScripts('logic.js?v=25.11.12-cb9b3a6', 'difficulty.js?v=25.11.12-cb9b3a6', 'endless.js?v=25.11.12-cb9b3a6');
self.onmessage = function (ev) {
  var id = ev.data;
  var lv = null;
  try { lv = self.HamsterEndless.makeLevel(id); } catch (e) { lv = null; }
  self.postMessage({ id: id, lv: lv });
};

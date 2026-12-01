// ui.js — HUD updates, overlays, toast messages for LUMEN HARVEST.
(function (global) {
  "use strict";
  const $ = (id) => document.getElementById(id);
  let toastTimer = null;
  function updateHUD(game) {
    $("score-num").textContent = String(game.score);
    $("wave-num").textContent = String(game.wave);
    $("orbs-num").textContent = String(game.orbs);
    const lives = game.player ? game.player.lives : 3;
    $("lives-icons").textContent = "◆ ".repeat(Math.max(0, lives)).trim() || "—";
    const combo = $("combo-badge");
    if (game.combo > 1) { combo.classList.remove("hidden"); $("combo-num").textContent = String(game.combo); }
    else combo.classList.add("hidden");
    const shield = $("shield-badge");
    if (game.player && game.player.shield) shield.classList.remove("hidden");
    else shield.classList.add("hidden");
  }
  function toast(msg, ms) {
    const el = $("toast");
    el.textContent = msg || "";
    if (toastTimer) clearTimeout(toastTimer);
    if (msg) toastTimer = setTimeout(() => { el.textContent = ""; }, ms || 1800);
  }
  function show(id) { $(id).classList.remove("hidden"); }
  function hide(id) { $(id).classList.add("hidden"); }
  function showGameOver(game) {
    $("final-score").textContent = String(game.score);
    $("final-wave").textContent = `Reached wave ${game.wave} · ${game.orbs} orbs harvested · ${game.kills} enemies destroyed`;
    const best = Math.max(game.score, game.best || 0);
    game.best = best;
    $("final-best").textContent = `Best this session: ${best}`;
    show("overlay-gameover");
  }
  global.LHUI = { updateHUD, toast, show, hide, showGameOver };
})(window);

// items.js — power-ups: shield, rapid fire, extra life. Dropped by destroyed enemies.
(function (global) {
  "use strict";
  const KINDS = {
    shield: { label: "SHIELD", color: "#7dffce", r: 13 },
    rapid: { label: "RAPID", color: "#ffd166", r: 13 },
    life: { label: "+1 LIFE", color: "#ff5d7a", r: 13 },
  };
  function rollDrop(rng) {
    const roll = rng();
    if (roll < 0.10) return "life";
    if (roll < 0.32) return "shield";
    if (roll < 0.55) return "rapid";
    return null;
  }
  function spawn(kind, x, y) {
    return { kind, x, y, vx: (Math.random() - 0.5) * 30, vy: 20 + Math.random() * 20, r: KINDS[kind].r, t: 0, life: 9 };
  }
  function step(items, dt) {
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.t += dt; it.life -= dt;
      it.x += it.vx * dt; it.y += it.vy * dt;
      if (it.x < it.r) it.x = it.r;
      if (it.x > 1280 - it.r) it.x = 1280 - it.r;
      if (it.y < it.r + 56) it.y = it.r + 56;
      if (it.y > 720 - it.r) it.y = 720 - it.r;
      if (it.life <= 0) items.splice(i, 1);
    }
  }
  function apply(kind, game) {
    if (kind === "shield") { game.player.shield = true; return "SHIELD UP"; }
    if (kind === "rapid") { game.player.rapid = 8; return "RAPID FIRE!"; }
    if (kind === "life") {
      if (game.player.lives < 5) { game.player.lives += 1; return "+1 LIFE"; }
      game.score += 500; return "+500 BONUS";
    }
    return "";
  }
  function draw(ctx, items) {
    for (const it of items) {
      const k = KINDS[it.kind];
      const pulse = 1 + Math.sin(it.t * 5) * 0.12;
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.scale(pulse, pulse);
      ctx.shadowBlur = 16; ctx.shadowColor = k.color;
      ctx.fillStyle = "rgba(5,10,25,0.9)";
      ctx.strokeStyle = k.color; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, it.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = k.color;
      ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(it.kind === "life" ? "+1" : it.kind === "shield" ? "S" : "R", 0, 1);
      ctx.restore();
    }
  }
  global.LHItems = { KINDS, rollDrop, spawn, step, apply, draw };
})(window);

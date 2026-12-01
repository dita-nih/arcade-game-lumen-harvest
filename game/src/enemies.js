// enemies.js — drifters (chase), spinners (orbit + fire), mines (drift + explode).
(function (global) {
  "use strict";
  const W = 1280, H = 720;
  let nextId = 1;
  function spawnDrifter(rng) {
    const edge = Math.floor(rng() * 4);
    let x, y;
    if (edge === 0) { x = rng() * W; y = 70; }
    else if (edge === 1) { x = rng() * W; y = H - 10; }
    else if (edge === 2) { x = 10; y = 80 + rng() * (H - 100); }
    else { x = W - 10; y = 80 + rng() * (H - 100); }
    return { id: nextId++, kind: "drifter", x, y, vx: 0, vy: 0, r: 15, hp: 1, speed: 70 + rng() * 50, score: 100, t: rng() * 10 };
  }
  function spawnSpinner(rng, cx, cy) {
    return { id: nextId++, kind: "spinner", x: cx, y: cy, vx: (rng() - 0.5) * 60, vy: (rng() - 0.5) * 60, r: 17, hp: 2, speed: 45 + rng() * 25, score: 150, t: rng() * 10, fireCd: 1.5 + rng() };
  }
  function spawnMine(rng) {
    return { id: nextId++, kind: "mine", x: 60 + rng() * (W - 120), y: 110 + rng() * (H - 160), vx: (rng() - 0.5) * 30, vy: (rng() - 0.5) * 30, r: 13, hp: 1, speed: 20, score: 75, t: rng() * 10, blink: 0 };
  }
  function stepEnemy(e, p, dt, fireBullet) {
    e.t += dt;
    if (e.kind === "drifter") {
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      e.vx += (dx / d) * e.speed * dt * 3;
      e.vy += (dy / d) * e.speed * dt * 3;
      const sp = Math.hypot(e.vx, e.vy);
      if (sp > e.speed) { e.vx *= e.speed / sp; e.vy *= e.speed / sp; }
    } else if (e.kind === "spinner") {
      e.vx += Math.cos(e.t * 1.7) * 30 * dt; e.vy += Math.sin(e.t * 1.3) * 30 * dt;
      const sp = Math.hypot(e.vx, e.vy);
      if (sp > e.speed) { e.vx *= e.speed / sp; e.vy *= e.speed / sp; }
      e.fireCd -= dt;
      if (e.fireCd <= 0 && fireBullet) {
        e.fireCd = 2.4;
        const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
        fireBullet(e.x, e.y, (dx / d) * 170, (dy / d) * 170);
      }
    } else { // mine: slow drift, blink faster near player
      const d = Math.hypot(p.x - e.x, p.y - e.y);
      e.blink = d < 160 ? 0.12 : 0.5;
    }
    e.x += e.vx * dt; e.y += e.vy * dt;
    if (e.x < e.r) { e.x = e.r; e.vx = Math.abs(e.vx); }
    if (e.x > W - e.r) { e.x = W - e.r; e.vx = -Math.abs(e.vx); }
    if (e.y < e.r + 56) { e.y = e.r + 56; e.vy = Math.abs(e.vy); }
    if (e.y > H - e.r) { e.y = H - e.r; e.vy = -Math.abs(e.vy); }
  }
  function drawEnemy(ctx, e) {
    ctx.save();
    ctx.translate(e.x, e.y);
    if (e.kind === "drifter") {
      ctx.rotate(Math.atan2(e.vy, e.vx) + Math.PI / 2);
      ctx.shadowBlur = 14; ctx.shadowColor = "#ff5d7a";
      ctx.fillStyle = "#3a0b16"; ctx.strokeStyle = "#ff5d7a"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -15); ctx.lineTo(12, 10); ctx.lineTo(0, 5); ctx.lineTo(-12, 10);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ff8fa3";
      ctx.beginPath(); ctx.arc(0, -2, 3.5, 0, Math.PI * 2); ctx.fill();
    } else if (e.kind === "spinner") {
      ctx.rotate(e.t * 1.5);
      ctx.shadowBlur = 14; ctx.shadowColor = "#c77dff";
      ctx.strokeStyle = "#c77dff"; ctx.lineWidth = 2; ctx.fillStyle = "#22103a";
      for (let i = 0; i < 3; i++) {
        ctx.rotate(Math.PI * 2 / 3);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(17, -6); ctx.lineTo(17, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = "#e3c2ff";
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    } else {
      const on = Math.floor(e.t / e.blink) % 2 === 0;
      ctx.shadowBlur = on ? 16 : 4; ctx.shadowColor = "#ffb347";
      ctx.fillStyle = "#2a1a08"; ctx.strokeStyle = on ? "#ff5d3c" : "#ffb347"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, e.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#ffb347";
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * e.r, Math.sin(a) * e.r);
        ctx.lineTo(Math.cos(a) * (e.r + 5), Math.sin(a) * (e.r + 5));
        ctx.stroke();
      }
      ctx.fillStyle = on ? "#ff5d3c" : "#ffd166";
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  global.LHEnemies = { spawnDrifter, spawnSpinner, spawnMine, stepEnemy, drawEnemy };
})(window);

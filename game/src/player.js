// player.js — the harvester ship: thrust movement, aiming, firing, lives, shield.
(function (global) {
  "use strict";
  const W = 1280, H = 720;
  function createPlayer() {
    return {
      x: W / 2, y: H / 2, vx: 0, vy: 0, angle: -Math.PI / 2,
      r: 16, lives: 3, invuln: 0, fireCd: 0, fireRate: 0.16,
      rapid: 0, shield: false, alive: true, thrust: 0,
    };
  }
  function step(p, input, dt, fire) {
    if (!p.alive) return;
    const ACC = 900, MAXV = 340, DAMP = 0.90;
    let ax = 0, ay = 0;
    if (input.left) ax -= 1;
    if (input.right) ax += 1;
    if (input.up) ay -= 1;
    if (input.down) ay += 1;
    if (ax || ay) {
      const m = Math.hypot(ax, ay); ax /= m; ay /= m;
      p.vx += ax * ACC * dt; p.vy += ay * ACC * dt;
      p.thrust = 1;
    } else {
      p.thrust = 0;
      p.vx *= Math.pow(DAMP, dt * 60); p.vy *= Math.pow(DAMP, dt * 60);
    }
    const sp = Math.hypot(p.vx, p.vy);
    if (sp > MAXV) { p.vx *= MAXV / sp; p.vy *= MAXV / sp; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.x < p.r + 8) { p.x = p.r + 8; p.vx = Math.abs(p.vx) * 0.4; }
    if (p.x > W - p.r - 8) { p.x = W - p.r - 8; p.vx = -Math.abs(p.vx) * 0.4; }
    if (p.y < p.r + 64) { p.y = p.r + 64; p.vy = Math.abs(p.vy) * 0.4; }
    if (p.y > H - p.r - 8) { p.y = H - p.r - 8; p.vy = -Math.abs(p.vy) * 0.4; }
    p.angle = Math.atan2(input.mouseY - p.y, input.mouseX - p.x);
    if (p.invuln > 0) p.invuln -= dt;
    if (p.rapid > 0) p.rapid -= dt;
    p.fireCd -= dt;
    if (fire && p.fireCd <= 0) {
      p.fireCd = p.rapid > 0 ? 0.07 : p.fireRate;
      return true; // caller spawns the bullet
    }
    return false;
  }
  function hurt(p) {
    if (!p.alive || p.invuln > 0) return "none";
    if (p.shield) { p.shield = false; p.invuln = 1.2; return "shield"; }
    p.lives -= 1; p.invuln = 2.0;
    if (p.lives <= 0) { p.alive = false; return "dead"; }
    return "hit";
  }
  function draw(ctx, p, t) {
    if (!p.alive) return;
    if (p.invuln > 0 && Math.floor(t * 12) % 2 === 0) return; // blink while invulnerable
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#00e5ff";
    ctx.fillStyle = "#0b2a3a";
    ctx.strokeStyle = "#00e5ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 0); ctx.lineTo(-12, -12); ctx.lineTo(-6, 0); ctx.lineTo(-12, 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#7df9ff";
    ctx.beginPath(); ctx.arc(6, 0, 4, 0, Math.PI * 2); ctx.fill();
    if (p.thrust) {
      ctx.shadowColor = "#ff9d00"; ctx.fillStyle = "#ffb347";
      ctx.beginPath();
      ctx.moveTo(-12, -6); ctx.lineTo(-22 - Math.random() * 8, 0); ctx.lineTo(-12, 6);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    if (p.shield) {
      ctx.save();
      ctx.strokeStyle = "rgba(125,255,206,0.85)"; ctx.lineWidth = 2.5;
      ctx.shadowBlur = 14; ctx.shadowColor = "#7dffce";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 10, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
  global.LHPlayer = { createPlayer, step, hurt, draw };
})(window);

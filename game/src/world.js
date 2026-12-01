// world.js — seeded RNG, starfield, orbs, particles for LUMEN HARVEST.
// No libraries, no network. All visuals are canvas primitives.
(function (global) {
  "use strict";
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeStars(rng, w, h, count) {
    const stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: rng() * w, y: rng() * h,
        r: 0.5 + rng() * 1.6,
        tw: rng() * Math.PI * 2,
        sp: 0.4 + rng() * 1.2,
        c: rng() < 0.7 ? "#cfe0ff" : (rng() < 0.5 ? "#9fd8ff" : "#ffd9a0"),
      });
    }
    return stars;
  }

  function makeOrbs(rng, w, h, count) {
    const orbs = [];
    for (let i = 0; i < count; i++) {
      orbs.push({
        x: 80 + rng() * (w - 160), y: 110 + rng() * (h - 200),
        vx: (rng() - 0.5) * 24, vy: (rng() - 0.5) * 24,
        r: 9 + rng() * 5, phase: rng() * Math.PI * 2,
        hue: 175 + rng() * 30, // cyan-green lumen range
        value: 25,
      });
    }
    return orbs;
  }

  function makeParticles() { return []; }
  function burst(particles, x, y, color, n, speed) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (0.3 + Math.random() * 0.7) * speed;
      particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: 0.5 + Math.random() * 0.5, max: 1, r: 1.5 + Math.random() * 2.5,
        color,
      });
    }
  }
  function stepParticles(particles, dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= 0.96; p.vy *= 0.96;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }
  function drawParticles(ctx, particles) {
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  global.LHWorld = { mulberry32, makeStars, makeOrbs, makeParticles, burst, stepParticles, drawParticles };
})(window);

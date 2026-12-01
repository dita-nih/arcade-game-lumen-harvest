// main.js — LUMEN HARVEST bootstrap, game loop, rendering, input, waves, collisions.
// Original neon arcade game. Canvas 2D, zero libraries, zero network.
(function () {
  "use strict";
  const W = 1280, H = 720;
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const params = new URLSearchParams(location.search);
  const shotMode = params.get("shot") || null;

  const game = {
    state: "title", // title | playing | paused | gameover
    score: 0, wave: 1, orbs: 0, kills: 0,
    combo: 1, comboTimer: 0, best: 0,
    player: LHPlayer.createPlayer(),
    enemies: [], bullets: [], ebullets: [], items: [],
    orbsList: [], particles: [], stars: [],
    spawnQueue: [], spawnTimer: 0,
    time: 0, shake: 0, rng: LHWorld.mulberry32(1337),
  };
  window.GAME = game;

  const input = { left: false, right: false, up: false, down: false, mouseX: W / 2, mouseY: H / 2 - 100, firing: false };
  game.stars = LHWorld.makeStars(LHWorld.mulberry32(42), W, H, 140);

  function waveComposition(n) {
    return {
      drifters: 3 + n,
      spinners: Math.floor(n / 2),
      mines: 1 + Math.floor(n / 2),
    };
  }
  function startWave(n) {
    const c = waveComposition(n);
    game.spawnQueue = [];
    for (let i = 0; i < c.drifters; i++) game.spawnQueue.push("drifter");
    for (let i = 0; i < c.spinners; i++) game.spawnQueue.push("spinner");
    for (let i = 0; i < c.mines; i++) game.spawnQueue.push("mine");
    game.spawnTimer = 0.3;
    LHUI.toast(`WAVE ${n} — ${c.drifters + c.spinners + c.mines} HOSTILES INBOUND`);
    LHAudio.play("wave");
  }
  function startGame() {
    game.score = 0; game.wave = 1; game.orbs = 0; game.kills = 0;
    game.combo = 1; game.comboTimer = 0;
    game.player = LHPlayer.createPlayer();
    game.enemies = []; game.bullets = []; game.ebullets = []; game.items = [];
    game.particles = [];
    game.orbsList = LHWorld.makeOrbs(LHWorld.mulberry32(1000 + game.wave), W, H, 9);
    game.state = "playing";
    LHUI.hide("overlay-title"); LHUI.hide("overlay-gameover"); LHUI.hide("overlay-pause"); LHUI.hide("overlay-help");
    startWave(1);
    LHUI.updateHUD(game);
  }
  function addScore(base) {
    game.score += base * game.combo;
  }
  function collectOrb(orb) {
    game.orbs += 1;
    game.comboTimer = 2.5;
    if (game.combo < 5) game.combo += 1;
    addScore(orb.value);
    LHAudio.play("orb", game.combo);
    LHWorld.burst(game.particles, orb.x, orb.y, "#7dffce", 10, 120);
  }
  function killEnemy(e, idx) {
    game.enemies.splice(idx, 1);
    game.kills += 1;
    addScore(e.score);
    LHAudio.play("boom");
    const color = e.kind === "drifter" ? "#ff5d7a" : e.kind === "spinner" ? "#c77dff" : "#ffb347";
    LHWorld.burst(game.particles, e.x, e.y, color, 18, 200);
    game.shake = Math.max(game.shake, 5);
    const drop = LHItems.rollDrop(game.rng);
    if (drop) game.items.push(LHItems.spawn(drop, e.x, e.y));
    if (game.enemies.length === 0 && game.spawnQueue.length === 0) {
      const bonus = 200 * game.wave;
      game.score += bonus;
      LHUI.toast(`WAVE ${game.wave} CLEAR — BONUS +${bonus}`);
      game.wave += 1;
      setTimeout(() => { if (game.state === "playing") startWave(game.wave); }, 1200);
    }
  }
  function playerHit() {
    const r = LHPlayer.hurt(game.player);
    if (r === "none") return;
    game.combo = 1; game.comboTimer = 0;
    if (r === "shield") { LHUI.toast("SHIELD ABSORBED THE HIT"); LHAudio.play("hit"); }
    else if (r === "hit") {
      LHAudio.play("hurt");
      game.shake = 10;
      LHWorld.burst(game.particles, game.player.x, game.player.y, "#ff5d7a", 22, 240);
    } else if (r === "dead") {
      LHAudio.play("over");
      game.shake = 14;
      LHWorld.burst(game.particles, game.player.x, game.player.y, "#00e5ff", 40, 320);
      game.state = "gameover";
      LHUI.updateHUD(game);
      LHUI.showGameOver(game);
    }
    LHUI.updateHUD(game);
  }

  function fireBullet() {
    const p = game.player;
    const a = p.angle;
    game.bullets.push({
      x: p.x + Math.cos(a) * 22, y: p.y + Math.sin(a) * 22,
      vx: Math.cos(a) * 620 + p.vx * 0.4, vy: Math.sin(a) * 620 + p.vy * 0.4,
      r: 4, life: 0.9,
    });
    LHAudio.play("shoot");
  }
  function enemyFire(x, y, vx, vy) {
    game.ebullets.push({ x, y, vx, vy, r: 5, life: 3.5 });
  }

  function step(dt) {
    game.time += dt;
    if (game.comboTimer > 0) {
      game.comboTimer -= dt;
      if (game.comboTimer <= 0) game.combo = 1;
    }
    if (game.state !== "playing") {
      LHWorld.stepParticles(game.particles, dt);
      return;
    }
    // Player.
    const wantFire = input.firing;
    if (LHPlayer.step(game.player, input, dt, wantFire)) fireBullet();
    // Spawn queue.
    if (game.spawnQueue.length) {
      game.spawnTimer -= dt;
      if (game.spawnTimer <= 0) {
        game.spawnTimer = 0.55;
        const kind = game.spawnQueue.shift();
        if (kind === "drifter") game.enemies.push(LHEnemies.spawnDrifter(game.rng));
        else if (kind === "spinner") game.enemies.push(LHEnemies.spawnSpinner(game.rng, 200 + game.rng() * 880, 140 + game.rng() * 440));
        else game.enemies.push(LHEnemies.spawnMine(game.rng));
      }
    }
    // Orbs drift + pickup.
    for (let i = game.orbsList.length - 1; i >= 0; i--) {
      const o = game.orbsList[i];
      o.x += o.vx * dt; o.y += o.vy * dt; o.phase += dt * 3;
      if (o.x < 20 || o.x > W - 20) o.vx *= -1;
      if (o.y < 80 || o.y > H - 20) o.vy *= -1;
      const d = Math.hypot(game.player.x - o.x, game.player.y - o.y);
      if (game.player.alive && d < game.player.r + o.r + 4) {
        collectOrb(o);
        game.orbsList.splice(i, 1);
      }
    }
    if (game.orbsList.length < 6 && game.rng() < dt * 0.5) {
      const more = LHWorld.makeOrbs(game.rng, W, H, 1);
      game.orbsList.push(more[0]);
    }
    // Enemies.
    for (const e of game.enemies) LHEnemies.stepEnemy(e, game.player, dt, enemyFire);
    // Player bullets.
    for (let i = game.bullets.length - 1; i >= 0; i--) {
      const b = game.bullets[i];
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.life <= 0 || b.x < 0 || b.x > W || b.y < 56 || b.y > H) { game.bullets.splice(i, 1); continue; }
      for (let j = game.enemies.length - 1; j >= 0; j--) {
        const e = game.enemies[j];
        if (Math.hypot(b.x - e.x, b.y - e.y) < b.r + e.r) {
          game.bullets.splice(i, 1);
          e.hp -= 1;
          LHAudio.play("hit");
          LHWorld.burst(game.particles, b.x, b.y, "#ffe14d", 6, 120);
          if (e.hp <= 0) killEnemy(e, j);
          break;
        }
      }
    }
    // Enemy bullets.
    for (let i = game.ebullets.length - 1; i >= 0; i--) {
      const b = game.ebullets[i];
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.life <= 0 || b.x < 0 || b.x > W || b.y < 56 || b.y > H) { game.ebullets.splice(i, 1); continue; }
      if (game.player.alive && Math.hypot(b.x - game.player.x, b.y - game.player.y) < b.r + game.player.r) {
        game.ebullets.splice(i, 1);
        playerHit();
      }
    }
    // Enemy vs player collision.
    if (game.player.alive) {
      for (let j = game.enemies.length - 1; j >= 0; j--) {
        const e = game.enemies[j];
        if (Math.hypot(e.x - game.player.x, e.y - game.player.y) < e.r + game.player.r - 2) {
          if (e.kind === "mine") { killEnemy(e, j); LHAudio.play("boom"); }
          playerHit();
          break;
        }
      }
    }
    // Power-ups.
    LHItems.step(game.items, dt);
    if (game.player.alive) {
      for (let i = game.items.length - 1; i >= 0; i--) {
        const it = game.items[i];
        if (Math.hypot(it.x - game.player.x, it.y - game.player.y) < it.r + game.player.r) {
          const msg = LHItems.apply(it.kind, game);
          LHUI.toast(msg);
          LHAudio.play("power");
          game.items.splice(i, 1);
        }
      }
    }
    LHWorld.stepParticles(game.particles, dt);
    if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 30);
    LHUI.updateHUD(game);
  }

  function draw() {
    ctx.save();
    if (game.shake > 0) ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
    // Background.
    ctx.fillStyle = "#070818";
    ctx.fillRect(-20, -20, W + 40, H + 40);
    for (const s of game.stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(game.time * s.sp + s.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = s.c;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Nebula blobs.
    ctx.globalAlpha = 0.10;
    ctx.fillStyle = "#2244aa";
    ctx.beginPath(); ctx.arc(220, 180, 180, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7722aa";
    ctx.beginPath(); ctx.arc(1050, 520, 200, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    // Arena border.
    ctx.strokeStyle = "rgba(0,229,255,0.35)"; ctx.lineWidth = 2;
    ctx.strokeRect(6, 58, W - 12, H - 64);
    // Orbs.
    for (const o of game.orbsList) {
      const pulse = 1 + Math.sin(o.phase) * 0.18;
      ctx.save();
      ctx.shadowBlur = 18; ctx.shadowColor = `hsl(${o.hue},100%,60%)`;
      ctx.fillStyle = `hsl(${o.hue},100%,65%)`;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r * 0.35 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    LHItems.draw(ctx, game.items);
    for (const e of game.enemies) LHEnemies.drawEnemy(ctx, e);
    // Bullets.
    ctx.save();
    ctx.shadowBlur = 10; ctx.shadowColor = "#ffe14d";
    ctx.fillStyle = "#ffe14d";
    for (const b of game.bullets) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); }
    ctx.shadowColor = "#c77dff"; ctx.fillStyle = "#e3c2ff";
    for (const b of game.ebullets) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    LHWorld.drawParticles(ctx, game.particles);
    LHPlayer.draw(ctx, game.player, game.time);
    ctx.restore();
  }

  // ---- Deterministic ?shot= staging for real screenshots (fixed seed 1337) ----
  function stage(mode) {
    const rng = LHWorld.mulberry32(1337);
    game.state = "playing";
    game.orbsList = LHWorld.makeOrbs(rng, W, H, 8);
    game.enemies = []; game.bullets = []; game.ebullets = []; game.items = []; game.particles = [];
    LHUI.hide("overlay-title"); LHUI.hide("overlay-pause"); LHUI.hide("overlay-help"); LHUI.hide("overlay-gameover");
    if (mode === "action") {
      game.score = 1250; game.wave = 2; game.orbs = 14; game.kills = 9; game.combo = 3; game.comboTimer = 2.0;
      game.player = LHPlayer.createPlayer();
      game.player.x = 430; game.player.y = 420; game.player.angle = 0.4;
      game.enemies.push(LHEnemies.spawnDrifter(rng), LHEnemies.spawnDrifter(rng), LHEnemies.spawnDrifter(rng));
      game.enemies.push(LHEnemies.spawnSpinner(rng, 900, 300));
      game.enemies.push(LHEnemies.spawnMine(rng));
      game.enemies[0].x = 760; game.enemies[0].y = 300;
      game.enemies[1].x = 980; game.enemies[1].y = 520;
      game.enemies[2].x = 640; game.enemies[2].y = 180;
      game.bullets.push({ x: 520, y: 400, vx: 500, vy: -120, r: 4, life: 0.8 });
      game.bullets.push({ x: 600, y: 380, vx: 520, vy: -60, r: 4, life: 0.8 });
      LHWorld.burst(game.particles, 760, 300, "#ff5d7a", 8, 120);
    } else if (mode === "wave") {
      game.score = 8450; game.wave = 5; game.orbs = 52; game.kills = 38; game.combo = 4; game.comboTimer = 2.2;
      game.player = LHPlayer.createPlayer();
      game.player.x = 640; game.player.y = 480; game.player.lives = 2; game.player.angle = -1.2;
      for (let i = 0; i < 6; i++) game.enemies.push(LHEnemies.spawnDrifter(rng));
      game.enemies.push(LHEnemies.spawnSpinner(rng, 300, 220));
      game.enemies.push(LHEnemies.spawnSpinner(rng, 980, 240));
      game.enemies.push(LHEnemies.spawnMine(rng));
      game.enemies.push(LHEnemies.spawnMine(rng));
      game.enemies.forEach((e, i) => { e.x = 180 + (i % 5) * 230; e.y = 150 + Math.floor(i / 5) * 180; });
      game.ebullets.push({ x: 500, y: 380, vx: 120, vy: 120, r: 5, life: 3 });
      game.ebullets.push({ x: 800, y: 360, vx: -120, vy: 120, r: 5, life: 3 });
    } else if (mode === "powerup") {
      game.score = 3200; game.wave = 3; game.orbs = 27; game.kills = 19; game.combo = 4; game.comboTimer = 2.4;
      game.player = LHPlayer.createPlayer();
      game.player.x = 640; game.player.y = 430; game.player.shield = true; game.player.rapid = 6; game.player.angle = -0.6;
      game.items.push(LHItems.spawn("shield", 820, 300));
      game.items.push(LHItems.spawn("rapid", 460, 300));
      game.enemies.push(LHEnemies.spawnDrifter(rng), LHEnemies.spawnDrifter(rng));
      game.enemies[0].x = 980; game.enemies[0].y = 300;
      game.enemies[1].x = 300; game.enemies[1].y = 560;
      LHUI.toast("SHIELD UP");
    } else if (mode === "gameover") {
      game.score = 12450; game.wave = 6; game.orbs = 87; game.kills = 41; game.combo = 1;
      game.player = LHPlayer.createPlayer();
      game.player.lives = 0; game.player.alive = false;
      game.enemies.push(LHEnemies.spawnDrifter(rng), LHEnemies.spawnSpinner(rng, 900, 250));
      game.enemies[0].x = 900; game.enemies[0].y = 250;
      LHWorld.burst(game.particles, 640, 430, "#00e5ff", 30, 260);
      game.state = "gameover";
      LHUI.updateHUD(game);
      LHUI.showGameOver(game);
    }
    // Settle the scene a few fixed steps so particles/enemies sit naturally.
    for (let i = 0; i < 12; i++) {
      game.time += 1 / 60;
      LHWorld.stepParticles(game.particles, 1 / 60);
    }
    LHUI.updateHUD(game);
  }

  // ---- Input ----
  const KEYMAP = { KeyW: "up", ArrowUp: "up", KeyS: "down", ArrowDown: "down", KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right" };
  window.addEventListener("keydown", (e) => {
    if (KEYMAP[e.code]) { input[KEYMAP[e.code]] = true; e.preventDefault(); }
    if (e.code === "Space") { input.firing = true; e.preventDefault(); }
    if (e.code === "KeyP") {
      if (game.state === "playing") { game.state = "paused"; LHUI.show("overlay-pause"); }
      else if (game.state === "paused") { game.state = "playing"; LHUI.hide("overlay-pause"); }
    }
    if (e.code === "KeyH") {
      if (game.state === "playing" || game.state === "title") LHUI.show("overlay-help");
    }
    if (e.code === "KeyM") LHAudio.toggleMute();
    if (e.code === "Enter" && game.state === "title") startGame();
  });
  window.addEventListener("keyup", (e) => {
    if (KEYMAP[e.code]) input[KEYMAP[e.code]] = false;
    if (e.code === "Space") input.firing = false;
  });
  canvas.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) * (W / r.width);
    input.mouseY = (e.clientY - r.top) * (H / r.height);
  });
  canvas.addEventListener("mousedown", (e) => { if (e.button === 0) input.firing = true; });
  window.addEventListener("mouseup", () => { input.firing = false; });
  document.getElementById("btn-start").addEventListener("click", startGame);
  document.getElementById("btn-retry").addEventListener("click", startGame);
  document.getElementById("btn-resume").addEventListener("click", () => { game.state = "playing"; LHUI.hide("overlay-pause"); });
  document.getElementById("btn-close-help").addEventListener("click", () => LHUI.hide("overlay-help"));

  // ---- Boot ----
  if (shotMode) {
    game.orbsList = LHWorld.makeOrbs(LHWorld.mulberry32(777), W, H, 8);
    stage(shotMode);
    draw();
    document.getElementById("test-marker").dataset.ready = "true";
  } else {
    game.orbsList = LHWorld.makeOrbs(LHWorld.mulberry32(777), W, H, 8);
    let last = performance.now();
    let firstFrame = true;
    (function loop(now) {
      requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      step(dt);
      draw();
      if (firstFrame) { firstFrame = false; document.getElementById("test-marker").dataset.ready = "true"; }
    })(last);
  }
})();

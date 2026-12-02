// Core game: loop, states, scoring, feats, collisions. No rendering here
// except through render.js; no audio except through audio.js.
import {
  W, H, SHIP_R, GRAZE_DIST, INVULN_S, MAX_LIVES, EXTRA_LIFE_EVERY,
  RUNS, BOSSES, MODS,
} from './config.js';
import { createShip, updateShip, magnetPull, repulsorPush } from './player.js';
import { WaveDirector } from './waves.js';
import { makeMod, makeBoss, makeJunk, rand, clamp } from './entities.js';
import { drawBackground, drawShip, drawScrap, drawJunk, drawMod, drawBoss, drawBossBanner, drawHUD, drawTitle, drawRunClear, drawGameOver } from './render.js';

export class Game {
  constructor(canvas, input, audio) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = input;
    this.audio = audio;
    this.state = 'title'; // title | play | clear | over
    this.t = 0;
    this.clearT = 0;
    this.reset();
    this.director = new WaveDirector(this);
  }

  reset() {
    this.ship = createShip();
    this.score = 0;
    this.lives = 3;
    this.combo = 1;
    this.run = 1;
    this.runT = 0;
    this.scrap = [];
    this.junk = [];
    this.modsList = [];
    this.boss = null;
    this.mods = { wide: 0, overdrive: 0, repulsor: 0, slow: 0 };
    this.feats = new Set();
    this.totalScrap = 0;
    this.totalGraze = 0;
    this.runScrap = 0;
    this.runHits = 0;
    this.bossesDown = 0;
    this.bossesDownSet = new Set();
    this.streak = 0;
    this.magnetHoldScrap = 0;
    this.magnetHoldActive = false;
    this.modsCollected = new Set();
    this.nextExtraLife = EXTRA_LIFE_EVERY;
    this.overdriveStartScore = 0;
    this.bossFightHits = 0;
    this.lastClearBonus = 0;
    this.floaters = [];
    this.shake = 0;
  }

  start() {
    this.reset();
    this.state = 'play';
    this.director.resetForRun(1);
    this.audio.ensure();
    this.audio.startBass();
  }

  unlockFeat(id) {
    if (this.feats.has(id)) return;
    this.feats.add(id);
    this.floaters.push({ x: W / 2, y: 180, text: `FEAT: ${id.toUpperCase().replace(/_/g, ' ')}`, t: 0, life: 2.2 });
  }
  addFloater(x, y, text, color) {
    this.floaters.push({ x, y, text, color: color || '#fff', t: 0, life: 1.1 });
  }

  spawnMod() {
    const m = makeMod(rand(80, W - 80), -24);
    this.modsList.push(m);
  }
  spawnBoss(bossId) {
    const def = BOSSES[bossId];
    this.boss = makeBoss(bossId, W / 2, -90);
    this.boss.tx = W / 2; this.boss.ty = 300;
    this.bossFightHits = 0;
    this.audio.alarm();
    this.addFloater(W / 2, 300, `BOSS: ${def.title} ${def.name}`, '#ff8fa3');
  }
  bossSpawnSaws(b) {
    for (let i = 0; i < 3; i++) {
      const j = makeJunk({ id: 'saw', name: 'Cakram Gergaji', r: 13, speed: 110, color: '#ff2e63', shape: 'saw' },
        b.x + rand(-50, 50), b.y + rand(-20, 20), rand(-140, 140), rand(60, 160));
      this.junk.push(j);
    }
  }
  bossDropMine(b) {
    const j = makeJunk({ id: 'mine', name: 'Ranjau', r: 13, speed: 0, color: '#ff2e63', shape: 'mine' }, b.x, b.y + 30, 0, 0);
    j.mine = true;
    this.junk.push(j);
  }
  bossVent(b) {
    // VENT: the boss sheds a ring of scrap — grab it, it hurts the boss.
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const s = { kind: 'scrap', type: 'bolt', name: 'Baut', value: 10, r: 7, color: '#7dffd4', shape: 'bolt',
        x: b.x + Math.cos(a) * 90, y: b.y + Math.sin(a) * 90,
        vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, rot: 0, spin: 1, t: 0, dead: false };
      this.scrap.push(s);
    }
  }

  // --- scoring -------------------------------------------------------------
  addScore(base, x, y) {
    let pts = base * this.combo;
    if (this.mods.overdrive > 0) pts *= 2;
    this.score += pts;
    this.addFloater(x, y, `+${pts}`, '#7dffd4');
    if (this.score >= 10000) this.unlockFeat('score_10k');
    if (this.score >= 50000) this.unlockFeat('score_50k');
    if (this.score >= this.nextExtraLife) {
      this.nextExtraLife += EXTRA_LIFE_EVERY;
      if (this.lives < MAX_LIVES) {
        this.lives++;
        this.addFloater(this.ship.x, this.ship.y - 40, '+1 NYAWA!', '#ff5c8a');
        if (this.lives >= 5) this.unlockFeat('iron_will');
      }
    }
    if (this.mods.overdrive > 0 && this.score - this.overdriveStartScore >= 5000) {
      this.unlockFeat('overdrive_rush');
    }
    return pts;
  }

  collectScrap(s) {
    s.dead = true;
    this.totalScrap++;
    this.runScrap++;
    this.streak++;
    if (this.ship.magnetOn) {
      this.magnetHoldScrap++;
      if (this.magnetHoldScrap >= 50) this.unlockFeat('magnet_master');
    }
    if (this.totalScrap === 1) this.unlockFeat('first_scrap');
    if (this.totalScrap === 100) this.unlockFeat('scrap_100');
    if (this.totalScrap === 250) this.unlockFeat('scrap_250');
    if (this.streak === 25) this.unlockFeat('streak_25');
    this.audio.pickup(this.combo);
    this.addScore(s.value, s.x, s.y);
    if (this.boss) this.damageBoss(this.boss.venting ? 2 : 1, true);
  }

  damageBoss(n, fromScrap) {
    const b = this.boss;
    if (!b) return;
    const mult = b.state === 'VENT' ? 2 : 1;
    b.hp -= n * mult;
    b.hitFlash = 0.12;
    if (b.hp <= 0) {
      b.dead = true;
      this.bossesDown++;
      this.bossesDownSet.add(b.boss);
      this.unlockFeat('boss_down');
      if (this.bossesDownSet.size >= 3) this.unlockFeat('boss_slayer');
      if (this.bossFightHits === 0) this.unlockFeat('flawless_boss');
      const bonus = 2500 * this.run;
      this.score += bonus;
      this.addFloater(b.x, b.y, `BOSS DOWN! +${bonus}`, '#ffe14d');
      this.audio.bossDown();
      this.shake = 0.5;
      this.boss = null;
      this.clearRun(true);
    }
  }

  graze(j) {
    j.grazed = true;
    this.totalGraze++;
    if (this.combo < 8) this.combo++;
    this.audio.graze();
    this.addFloater(j.x, j.y - 16, `GRAZE x${this.combo}`, '#4de3ff');
    if (this.totalGraze === 1) this.unlockFeat('first_graze');
    if (this.combo >= 4) this.unlockFeat('combo_x4');
    if (this.combo >= 8) this.unlockFeat('combo_x8');
    if (this.totalGraze === 10) this.unlockFeat('graze_10');
    if (this.totalGraze === 25) this.unlockFeat('graze_25');
  }

  hit(j) {
    if (this.ship.invuln > 0 || this.state !== 'play') return;
    j.dead = true;
    this.lives--;
    this.runHits++;
    this.bossFightHits++;
    this.combo = 1;
    this.streak = 0;
    this.magnetHoldScrap = 0;
    this.ship.invuln = INVULN_S;
    this.shake = 0.45;
    this.audio.hit();
    this.addFloater(this.ship.x, this.ship.y - 40, 'KENA!', '#ff4d6d');
    if (this.lives <= 0) this.gameOver();
  }

  collectMod(m) {
    m.dead = true;
    this.audio.modPickup();
    this.modsCollected.add(m.mod);
    if (this.modsCollected.size >= 5) this.unlockFeat('mod_master');
    if (m.mod === 'heart') {
      if (this.lives < MAX_LIVES) {
        this.lives++;
        if (this.lives >= 5) this.unlockFeat('iron_will');
      }
      this.addFloater(m.x, m.y, 'IRON HEART +1 NYAWA', '#ff5c8a');
      return;
    }
    this.mods[m.mod] = m.secs;
    if (m.mod === 'overdrive') this.overdriveStartScore = this.score;
    this.addFloater(m.x, m.y, `${m.name}!`, m.color);
  }

  clearRun(bossBonus) {
    const run = RUNS[this.run - 1];
    this.lastClearBonus = 500 * this.run + 10 * this.runScrap + (bossBonus ? 1000 : 0);
    this.score += this.lastClearBonus;
    if (this.runHits === 0) this.unlockFeat('no_hit_run');
    if (this.run === 8) this.unlockFeat('survivor');
    this.audio.runClear();
    this.state = 'clear';
    this.clearT = 0;
    this.scrap = [];
    this.junk = [];
    this.modsList = [];
    this.boss = null;
  }

  nextRun() {
    this.run++;
    this.runT = 0;
    this.runScrap = 0;
    this.runHits = 0;
    this.state = 'play';
    this.ship.x = W / 2; this.ship.y = H - 130;
    this.ship.vx = 0; this.ship.vy = 0;
    this.director.resetForRun(this.run);
  }

  gameOver() {
    this.state = 'over';
    this.audio.gameOver();
    this.audio.stopBass();
  }

  // --- update ---------------------------------------------------------------
  update(dt) {
    this.t += dt;
    this.shake = Math.max(0, this.shake - dt);
    for (const f of this.floaters) f.t += dt;
    this.floaters = this.floaters.filter((f) => f.t < f.life);
    if (this.state === 'title') {
      if (this.input.wasPressed('Enter') || this.input.mouseDown) this.start();
      return;
    }
    if (this.state === 'over') {
      if (this.input.wasPressed('KeyR') || this.input.wasPressed('Enter')) this.start();
      return;
    }
    if (this.state === 'clear') {
      this.clearT += dt;
      if (this.clearT > 2.6) {
        if (this.run >= 8) { this.gameOver(); return; }
        this.nextRun();
      }
      return;
    }
    // play
    if (this.input.wasPressed('KeyM')) this.audio.muted = !this.audio.muted;
    this.runT += dt;
    for (const k of Object.keys(this.mods)) this.mods[k] = Math.max(0, this.mods[k] - dt);
    updateShip(this.ship, this.input, dt, this.mods);
    if (this.ship.magnetOn && !this.magnetHoldActive) { this.magnetHoldActive = true; this.magnetHoldScrap = 0; }
    if (!this.ship.magnetOn) this.magnetHoldActive = false;
    this.director.update(dt, this.runT);
    this.updateEntities(dt);
    this.collisions();
    const run = RUNS[this.run - 1];
    if (this.state === 'play') {
      if (!this.boss && this.runT >= run.secs) this.clearRun(false);
      else if (this.boss && this.runT >= run.secs + 30) { this.boss = null; this.clearRun(false); }
    }
  }

  updateEntities(dt) {
    const slow = this.mods.slow > 0 ? 0.45 : 1;
    for (const s of this.scrap) {
      s.t += dt;
      s.rot += s.spin * dt;
      if (s.vortex) {
        s.vortexA += dt * 0.9;
        const r = Math.max(60, Math.hypot(s.x - W / 2, s.y - H / 2) - 26 * dt);
        s.x = W / 2 + Math.cos(s.vortexA) * r;
        s.y = H / 2 + Math.sin(s.vortexA) * r * 0.7;
      }
      if (this.ship.magnetOn) magnetPull(this.ship, s, dt);
      s.vx *= Math.max(0, 1 - dt * 0.6);
      s.vy *= Math.max(0, 1 - dt * 0.6);
      s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.x < -40 || s.x > W + 40 || s.y < -40 || s.y > H + 40) s.dead = true;
    }
    for (const j of this.junk) {
      j.t += dt;
      j.rot += j.spin * dt;
      if (j.vortex) {
        j.vortexA += dt * 0.7;
        const r = Math.max(70, Math.hypot(j.x - W / 2, j.y - H / 2) - 30 * dt);
        j.x = W / 2 + Math.cos(j.vortexA) * r;
        j.y = H / 2 + Math.sin(j.vortexA) * r * 0.7;
      }
      if (this.ship.magnetOn && !j.mine) magnetPull(this.ship, j, dt);
      if (this.mods.repulsor > 0) repulsorPush(this.ship, j, dt);
      j.x += j.vx * slow * dt;
      j.y += j.vy * slow * dt;
      if (j.x < -60 || j.x > W + 60 || j.y < -60 || j.y > H + 60) j.dead = true;
    }
    for (const m of this.modsList) {
      m.t += dt;
      if (this.ship.magnetOn) magnetPull(this.ship, m, dt);
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.t > m.life || m.y > H + 40) m.dead = true;
    }
    if (this.boss && this.boss.state === 'VENT') this.boss.venting = true;
    else if (this.boss) this.boss.venting = false;
    this.scrap = this.scrap.filter((s) => !s.dead);
    this.junk = this.junk.filter((j) => !j.dead);
    this.modsList = this.modsList.filter((m) => !m.dead);
  }

  collisions() {
    const sh = this.ship;
    for (const s of this.scrap) {
      const d = Math.hypot(s.x - sh.x, s.y - sh.y);
      if (d < sh.r + s.r + 6) this.collectScrap(s);
    }
    for (const m of this.modsList) {
      const d = Math.hypot(m.x - sh.x, m.y - sh.y);
      if (d < sh.r + m.r + 4) this.collectMod(m);
    }
    for (const j of this.junk) {
      const d = Math.hypot(j.x - sh.x, j.y - sh.y);
      const hitR = sh.r + j.r * 0.8;
      if (d < hitR) { this.hit(j); continue; }
      if (!j.grazed && d < hitR + GRAZE_DIST) this.graze(j);
    }
    if (this.boss) {
      const b = this.boss;
      const d = Math.hypot(b.x - sh.x, b.y - sh.y);
      if (d < sh.r + b.r * 0.85) {
        // Ramming the boss hurts you AND the boss.
        if (sh.invuln <= 0) {
          this.hit({ dead: false });
          b.hp -= 5; b.hitFlash = 0.15;
          if (b.hp <= 0) this.damageBoss(0);
        }
      }
    }
  }

  // --- render ----------------------------------------------------------------
  render() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate(rand(-1, 1) * this.shake * 14, rand(-1, 1) * this.shake * 14);
    }
    if (this.state === 'title') { drawTitle(ctx, this.t); ctx.restore(); return; }
    drawBackground(ctx, this.t);
    for (const s of this.scrap) drawScrap(ctx, s, this.t);
    for (const m of this.modsList) drawMod(ctx, m, this.t);
    for (const j of this.junk) drawJunk(ctx, j, this.t);
    if (this.boss) drawBoss(ctx, this.boss, this.t);
    drawShip(ctx, this.ship, this.t);
    drawHUD(ctx, this);
    if (this.boss) drawBossBanner(ctx, this.boss, this.t);
    // Floaters.
    ctx.textAlign = 'center';
    for (const f of this.floaters) {
      ctx.globalAlpha = Math.max(0, 1 - f.t / f.life);
      ctx.font = 'bold 17px monospace';
      ctx.fillStyle = f.color || '#fff';
      ctx.fillText(f.text, f.x, f.y - f.t * 34);
    }
    ctx.globalAlpha = 1;
    if (this.state === 'clear') drawRunClear(ctx, this);
    if (this.state === 'over') drawGameOver(ctx, this);
    ctx.restore();
  }

  frame(now) {
    const dt = Math.min(0.05, (now - (this._last || now)) / 1000 || 0.016);
    this._last = now;
    this.update(dt);
    this.render();
    this.input.endFrame();
  }
}

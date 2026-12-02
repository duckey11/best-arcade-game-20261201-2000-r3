// Wave director: per-run spawn patterns + boss AI state machine.
// The game owns the entity arrays; this module only decides what spawns
// and how the boss moves. Boss states are always readable on screen.
import { W, H, RUNS, BOSSES } from './config.js';
import { rand, pick, edgePoint, weightedScrap, weightedJunk, makeBoss, makeScrap, makeJunk, clamp } from './entities.js';

export class WaveDirector {
  constructor(game) {
    this.game = game;
    this.scrapT = 0;
    this.junkT = 0;
    this.modT = 9;
    this.ringT = 0;
    this.spiralA = 0;
    this.bossSpawned = false;
    this.bossAt = 10;
  }
  resetForRun(runN) {
    this.scrapT = 0; this.junkT = 1.2; this.modT = 9; this.ringT = 0;
    this.spiralA = 0; this.bossSpawned = false;
    const def = RUNS[runN - 1];
    this.bossAt = def.boss ? (runN === 8 ? 8 : runN === 3 ? 10 : 12) : -1;
    if (def.pattern === 'mines') this.seedMines(runN);
  }
  seedMines(runN) {
    const g = this.game;
    const n = 6 + runN;
    for (let i = 0; i < n; i++) {
      const mine = makeJunk({ id: 'mine', name: 'Ranjau', r: 13, speed: 0, color: '#ff2e63', shape: 'mine' },
        rand(80, W - 80), rand(90, H - 90), 0, 0);
      mine.mine = true;
      g.junk.push(mine);
    }
  }
  update(dt, runT) {
    const g = this.game;
    const def = RUNS[g.run - 1];
    this.scrapT -= dt; this.junkT -= dt; this.modT -= dt;
    if (this.scrapT <= 0) { this.scrapT = def.scrapEvery; this.spawnScrap(def.pattern, runT); }
    if (this.junkT <= 0) { this.junkT = def.junkEvery; this.spawnJunk(def.pattern, runT); }
    if (this.modT <= 0) { this.modT = 13 + rand(0, 5); g.spawnMod(); }
    if (this.bossAt > 0 && !this.bossSpawned && runT >= this.bossAt) {
      this.bossSpawned = true;
      g.spawnBoss(def.boss);
    }
    if (g.boss) updateBoss(g, g.boss, dt);
  }
  spawnScrap(pattern, runT) {
    const g = this.game;
    if (pattern === 'stream') {
      const y = rand(70, H - 70);
      const dir = Math.random() < 0.5 ? 1 : -1;
      g.scrap.push(weightedScrap(dir > 0 ? -20 : W + 20, y, dir * rand(35, 70), rand(-8, 8)));
    } else if (pattern === 'rings') {
      const a = rand(0, Math.PI * 2);
      g.scrap.push(weightedScrap(g.ship.x + Math.cos(a) * 320, g.ship.y + Math.sin(a) * 320, rand(-20, 20), rand(-20, 20)));
    } else if (pattern === 'spiral') {
      this.spiralA += 0.9;
      const cx = W / 2, cy = H / 2;
      const r = 120 + (this.spiralA * 22) % 260;
      g.scrap.push(weightedScrap(cx + Math.cos(this.spiralA) * r, cy + Math.sin(this.spiralA) * r * 0.7, 0, 0));
    } else if (pattern === 'mines') {
      const p = edgePoint(24);
      g.scrap.push(weightedScrap(p.x, p.y, rand(-30, 30), rand(-10, 30)));
    } else if (pattern === 'cross') {
      const horiz = Math.random() < 0.5;
      if (horiz) g.scrap.push(weightedScrap(rand(0, W), Math.random() < 0.5 ? -20 : H + 20, rand(-15, 15), Math.random() < 0.5 ? 55 : -55));
      else g.scrap.push(weightedScrap(Math.random() < 0.5 ? -20 : W + 20, rand(0, H), Math.random() < 0.5 ? 60 : -60, rand(-15, 15)));
    } else if (pattern === 'storm') {
      g.scrap.push(weightedScrap(rand(0, W), -20, rand(-25, 25), rand(40, 90)));
    } else if (pattern === 'vortex') {
      const a = rand(0, Math.PI * 2);
      const s = weightedScrap(W / 2 + Math.cos(a) * 430, H / 2 + Math.sin(a) * 300, 0, 0);
      s.vortex = true; s.vortexA = a;
      g.scrap.push(s);
    } else { // final: mix of stream + rings
      if (Math.random() < 0.5) { const y = rand(70, H - 70); g.scrap.push(weightedScrap(-20, y, rand(40, 80), rand(-8, 8))); }
      else { const a = rand(0, Math.PI * 2); g.scrap.push(weightedScrap(g.ship.x + Math.cos(a) * 300, g.ship.y + Math.sin(a) * 300, 0, 0)); }
    }
  }
  spawnJunk(pattern, runT) {
    const g = this.game;
    const runN = g.run;
    if (pattern === 'rings') {
      // A readable ring of junk closing on the ship: dodge through the gap.
      const n = 7;
      const gap = rand(0, Math.PI * 2);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        if (Math.abs(((a - gap + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.45) continue;
        const j = weightedJunk(g.ship.x + Math.cos(a) * 380, g.ship.y + Math.sin(a) * 380, 0, 0, runN);
        const dx = g.ship.x - j.x, dy = g.ship.y - j.y, d = Math.hypot(dx, dy) || 1;
        j.vx = (dx / d) * 55; j.vy = (dy / d) * 55;
        g.junk.push(j);
      }
      return;
    }
    if (pattern === 'storm') {
      for (let k = 0; k < 3; k++) {
        const j = makeJunk({ id: 'boltstorm', name: 'Badai Baut', r: 8, speed: 150, color: '#ff4d6d', shape: 'boltstorm' },
          rand(0, W), -20, rand(-30, 30), rand(150, 230));
        g.junk.push(j);
      }
      return;
    }
    if (pattern === 'spiral') {
      const a = rand(0, Math.PI * 2);
      const j = weightedJunk(W / 2 + Math.cos(a) * 420, H / 2 + Math.sin(a) * 300, 0, 0, runN);
      j.vortex = true; j.vortexA = a;
      g.junk.push(j);
      return;
    }
    if (pattern === 'vortex') {
      const a = rand(0, Math.PI * 2);
      const j = weightedJunk(W / 2 + Math.cos(a) * 440, H / 2 + Math.sin(a) * 310, 0, 0, runN);
      j.vortex = true; j.vortexA = a;
      g.junk.push(j);
      return;
    }
    const p = edgePoint(24);
    const j = weightedJunk(p.x, p.y, 0, 0, runN);
    if (!j.mine) {
      // Drift across the arena, roughly toward the middle.
      const tx = W / 2 + rand(-200, 200), ty = H / 2 + rand(-150, 150);
      const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
      const sp = Math.max(35, j.baseSpeed);
      j.vx = (dx / d) * sp; j.vy = (dy / d) * sp;
    }
    g.junk.push(j);
  }
}

// --- Boss AI: APPROACH -> CHARGE -> SWEEP -> VENT -> repeat. -------------
export function updateBoss(g, b, dt) {
  b.stateT += dt;
  b.hitFlash = Math.max(0, b.hitFlash - dt);
  const ship = g.ship;
  if (b.state === 'APPROACH') {
    const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy) || 1;
    const sp = 130;
    b.vx = (dx / d) * sp; b.vy = (dy / d) * sp;
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.stateT > 2.6 || d < 24) { b.state = 'CHARGE'; b.stateT = 0; g.audio.alarm(); }
  } else if (b.state === 'CHARGE') {
    // Telegraph: boss tracks the ship slowly, glow builds. Then it fires.
    b.vx = 0; b.vy = 0;
    const dx = ship.x - b.x, dy = ship.y - b.y, d = Math.hypot(dx, dy) || 1;
    b.aimX = ship.x; b.aimY = ship.y;
    b.rot = Math.atan2(dy, dx);
    const dur = b.boss === 'grinder' ? 0.9 : 1.3;
    if (b.stateT > dur) {
      b.state = 'SWEEP'; b.stateT = 0;
      const sp = b.chargeSpeed;
      b.vx = (dx / d) * sp; b.vy = (dy / d) * sp;
      if (b.boss === 'grinder') g.bossSpawnSaws(b);
    }
  } else if (b.state === 'SWEEP') {
    b.x += b.vx * dt; b.y += b.vy * dt;
    b.rot = Math.atan2(b.vy, b.vx);
    if (b.boss === 'crusher' && Math.random() < dt * 2) g.bossDropMine(b);
    const out = b.x < -90 || b.x > W + 90 || b.y < -90 || b.y > H + 90 || b.stateT > 2.2;
    if (out) {
      // Re-enter from the opposite side, then vent.
      b.x = clamp(b.x, 90, W - 90); b.y = clamp(b.y, 90, H - 90);
      b.state = 'VENT'; b.stateT = 0;
      g.bossVent(b);
    }
  } else if (b.state === 'VENT') {
    b.vx = 0; b.vy = 0;
    b.rot += dt * 0.6;
    if (b.stateT > 3.0) {
      b.state = 'APPROACH'; b.stateT = 0;
      b.tx = rand(200, W - 200); b.ty = rand(240, 340);
    }
  }
  b.x = clamp(b.x, -120, W + 120);
  b.y = clamp(b.y, -120, H + 120);
}
export { BOSSES };

// Entity factories + spawn tables. Pure data + constructors, no rendering.
import { W, H, SCRAP_TYPES, JUNK_TYPES, MODS, BOSSES } from './config.js';

export function rand(a, b) { return a + Math.random() * (b - a); }
export function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

export function makeScrap(type, x, y, vx, vy) {
  return {
    kind: 'scrap', type: type.id, name: type.name, value: type.value, r: type.r,
    color: type.color, shape: type.shape,
    x, y, vx: vx ?? rand(-25, 25), vy: vy ?? rand(-15, 15),
    rot: rand(0, Math.PI * 2), spin: rand(-1.2, 1.2), t: 0, dead: false,
  };
}
export function makeJunk(type, x, y, vx, vy) {
  return {
    kind: 'junk', type: type.id, name: type.name, r: type.r,
    color: type.color, shape: type.shape, baseSpeed: type.speed,
    x, y, vx: vx ?? 0, vy: vy ?? 0,
    rot: rand(0, Math.PI * 2), spin: rand(-2, 2), t: 0, grazed: false, dead: false,
    mine: type.speed === 0,
  };
}
export function makeMod(x, y) {
  // IRON HEART is rare: 8% of mod drops.
  const def = Math.random() < 0.08 ? MODS[1] : pick(MODS.filter((m) => m.id !== 'heart'));
  return {
    kind: 'mod', mod: def.id, name: def.name, desc: def.desc, secs: def.secs,
    color: def.color, r: 16, x, y, vx: rand(-20, 20), vy: rand(25, 45),
    rot: 0, t: 0, dead: false, life: 14,
  };
}
export function makeBoss(bossId, x, y) {
  const def = BOSSES[bossId];
  return {
    kind: 'boss', boss: bossId, name: def.name, title: def.title,
    hp: def.hp, maxHp: def.hp, r: def.r, color: def.color,
    sweepSpeed: def.sweepSpeed, chargeSpeed: def.chargeSpeed,
    x, y, vx: 0, vy: 0, rot: 0, state: 'APPROACH', stateT: 0,
    tx: W / 2, ty: 220, hitFlash: 0, dead: false, spawnedAt: 0,
  };
}

// Spawn points -------------------------------------------------------------
export function edgePoint(margin) {
  const side = Math.floor(rand(0, 4));
  const m = margin || 30;
  if (side === 0) return { x: rand(0, W), y: -m };
  if (side === 1) return { x: W + m, y: rand(0, H) };
  if (side === 2) return { x: rand(0, W), y: H + m };
  return { x: -m, y: rand(0, H) };
}
export function randomScrap(x, y, vx, vy) { return makeScrap(pick(SCRAP_TYPES), x, y, vx, vy); }
export function randomJunk(x, y, vx, vy) { return makeJunk(pick(JUNK_TYPES), x, y, vx, vy); }

// Weighted scrap: cheap stuff is common, relics are rare.
export function weightedScrap(x, y, vx, vy) {
  const roll = Math.random();
  let pool;
  if (roll < 0.55) pool = SCRAP_TYPES.slice(0, 6);
  else if (roll < 0.85) pool = SCRAP_TYPES.slice(4, 10);
  else pool = SCRAP_TYPES.slice(8, 12);
  return makeScrap(pick(pool), x, y, vx, vy);
}
// Junk weighted toward the slow, readable threats early; fast ones later.
export function weightedJunk(x, y, vx, vy, runN) {
  const fast = JUNK_TYPES.filter((j) => j.speed >= 100);
  const slow = JUNK_TYPES.filter((j) => j.speed < 100);
  const pool = Math.random() < Math.min(0.15 + runN * 0.06, 0.55) ? fast : slow;
  return makeJunk(pick(pool), x, y, vx, vy);
}

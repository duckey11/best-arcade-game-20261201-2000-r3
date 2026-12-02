// The KESTREL tug: movement + magnet. The ship never fires; the magnet is the game.
import { W, H, SHIP_R, MAGNET_BASE_R, MAGNET_PULL } from './config.js';
import { clamp } from './entities.js';

export function createShip() {
  return {
    x: W / 2, y: H - 130, vx: 0, vy: 0, r: SHIP_R,
    angle: -Math.PI / 2, magnetOn: false, magnetWasOn: false,
    magnetRadius: MAGNET_BASE_R, invuln: 0, trail: [],
  };
}

// Move: keys accelerate; mouse steers toward the cursor. Returns nothing.
export function updateShip(ship, input, dt, mods) {
  const accel = 1500;
  const maxSpeed = 460;
  let ax = 0, ay = 0;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  if (ax || ay) {
    const d = Math.hypot(ax, ay);
    ship.vx += (ax / d) * accel * dt;
    ship.vy += (ay / d) * accel * dt;
  } else if (input.mouseSeen) {
    // Gentle mouse steering: accelerate toward the cursor, stop on arrival.
    const dx = input.mouseX - ship.x, dy = input.mouseY - ship.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 12) {
      const want = Math.min(maxSpeed, dist * 3.2);
      const tx = (dx / dist) * want, ty = (dy / dist) * want;
      ship.vx += (tx - ship.vx) * Math.min(1, dt * 6);
      ship.vy += (ty - ship.vy) * Math.min(1, dt * 6);
    } else {
      ship.vx *= Math.max(0, 1 - dt * 6);
      ship.vy *= Math.max(0, 1 - dt * 6);
    }
  }
  const sp = Math.hypot(ship.vx, ship.vy);
  if (sp > maxSpeed) { ship.vx = (ship.vx / sp) * maxSpeed; ship.vy = (ship.vy / sp) * maxSpeed; }
  ship.x = clamp(ship.x + ship.vx * dt, ship.r, W - ship.r);
  ship.y = clamp(ship.y + ship.vy * dt, ship.r, H - ship.r);
  if (sp > 30) ship.angle = Math.atan2(ship.vy, ship.vx);
  ship.magnetOn = input.magnetHeld;
  ship.magnetRadius = MAGNET_BASE_R * (mods.wide > 0 ? 1.7 : 1);
  ship.invuln = Math.max(0, ship.invuln - dt);
  ship.trail.push({ x: ship.x, y: ship.y });
  if (ship.trail.length > 14) ship.trail.shift();
}

// Pull one entity toward the ship while the magnet is on.
// Returns the acceleration applied (0 when out of range).
export function magnetPull(ship, e, dt) {
  const dx = ship.x - e.x, dy = ship.y - e.y;
  const d = Math.hypot(dx, dy) || 1;
  if (d > ship.magnetRadius) return 0;
  const strength = MAGNET_PULL * (1 - (d / ship.magnetRadius) * 0.55);
  e.vx += (dx / d) * strength * dt;
  e.vy += (dy / d) * strength * dt;
  return strength;
}

// Push junk away while REPULSOR is active.
export function repulsorPush(ship, e, dt) {
  const dx = e.x - ship.x, dy = e.y - ship.y;
  const d = Math.hypot(dx, dy) || 1;
  if (d > 230) return;
  const strength = 900 * (1 - d / 230);
  e.vx += (dx / d) * strength * dt;
  e.vy += (dy / d) * strength * dt;
}

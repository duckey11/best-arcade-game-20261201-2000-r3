// All drawing: procedural canvas only, no image files.
import { W, H, SCRAP_TYPES, JUNK_TYPES, MODS, FEATS, RUNS, BOSSES } from './config.js';

// --- background ------------------------------------------------------------
const STARS = [];
for (let i = 0; i < 190; i++) {
  STARS.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + 0.4, tw: Math.random() * Math.PI * 2, sp: 0.4 + Math.random() * 1.4 });
}
const NEBULAE = [
  { x: 240, y: 180, r: 300, c: 'rgba(40,40,120,0.20)' },
  { x: 1020, y: 620, r: 340, c: 'rgba(10,90,90,0.16)' },
  { x: 900, y: 130, r: 240, c: 'rgba(90,20,90,0.14)' },
  { x: 180, y: 660, r: 260, c: 'rgba(20,60,140,0.15)' },
];
export function drawBackground(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#05060f'); g.addColorStop(0.6, '#0a0d24'); g.addColorStop(1, '#04050c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (const n of NEBULAE) {
    const rg = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
    rg.addColorStop(0, n.c); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
  }
  for (const s of STARS) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * s.sp + s.tw));
    ctx.fillStyle = `rgba(220,230,255,${a.toFixed(2)})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  // Faint station wreck silhouette along the top edge.
  ctx.strokeStyle = 'rgba(120,140,190,0.25)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 46); ctx.lineTo(180, 46); ctx.lineTo(210, 30); ctx.lineTo(300, 30);
  ctx.lineTo(330, 46); ctx.lineTo(760, 46); ctx.lineTo(800, 22); ctx.lineTo(880, 22);
  ctx.lineTo(920, 46); ctx.lineTo(1280, 46); ctx.stroke();
  ctx.fillStyle = 'rgba(120,140,190,0.20)';
  ctx.fillRect(120, 46, 8, 26); ctx.fillRect(980, 46, 8, 30); ctx.fillRect(560, 46, 6, 20);
}

// --- helpers ----------------------------------------------------------------
function glowCircle(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}
function poly(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}
function star(ctx, x, y, r, points, inner) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rr = i % 2 === 0 ? r : r * inner;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

// --- ship -------------------------------------------------------------------
export function drawShip(ctx, ship, t) {
  // Engine trail.
  for (let i = 0; i < ship.trail.length; i++) {
    const p = ship.trail[i];
    ctx.fillStyle = `rgba(255,170,40,${(i / ship.trail.length * 0.35).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, 3 + i * 0.25, 0, Math.PI * 2); ctx.fill();
  }
  // Magnet field ring when ON.
  if (ship.magnetOn) {
    const pulse = 1 + Math.sin(t * 9) * 0.05;
    ctx.strokeStyle = 'rgba(77,227,255,0.55)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([14, 10]);
    ctx.beginPath(); ctx.arc(ship.x, ship.y, ship.magnetRadius * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    glowCircle(ctx, ship.x, ship.y, ship.magnetRadius * 0.55, 'rgba(77,227,255,0.10)', 0.5);
  }
  const blink = ship.invuln > 0 && Math.floor(t * 14) % 2 === 0;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle + Math.PI / 2);
  ctx.globalAlpha = blink ? 0.35 : 1;
  // Tug hull: high-contrast yellow-orange.
  ctx.fillStyle = '#ffb703';
  poly(ctx, [[0, -26], [15, -6], [18, 12], [10, 22], [-10, 22], [-18, 12], [-15, -6]]);
  ctx.fill();
  ctx.fillStyle = '#fb8500';
  poly(ctx, [[-18, 12], [18, 12], [10, 22], [-10, 22]]);
  ctx.fill();
  // Cabin + window.
  ctx.fillStyle = '#14213d';
  ctx.fillRect(-9, -14, 18, 14);
  ctx.fillStyle = '#8ecae6';
  ctx.fillRect(-6, -11, 12, 6);
  // Magnet claw at the nose.
  ctx.strokeStyle = '#4de3ff'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, -28, 7, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
  ctx.fillStyle = ship.magnetOn ? '#4de3ff' : '#5a6b8a';
  ctx.beginPath(); ctx.arc(0, -28, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

// --- scrap / junk / mods -----------------------------------------------------
function drawShape(ctx, e, t) {
  const s = e.shape;
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(e.rot || 0);
  ctx.fillStyle = e.color;
  ctx.strokeStyle = e.color;
  ctx.lineWidth = 2;
  const r = e.r;
  if (s === 'bolt') {
    ctx.fillRect(-2, -r, 4, r * 2);
    ctx.beginPath(); ctx.arc(0, -r, 4, 0, Math.PI * 2); ctx.arc(0, r, 4, 0, Math.PI * 2); ctx.fill();
  } else if (s === 'cable') {
    ctx.beginPath(); ctx.arc(0, 0, r, 0.4, Math.PI * 1.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0.4, Math.PI * 1.7); ctx.stroke();
  } else if (s === 'plate') {
    ctx.fillRect(-r, -r * 0.6, r * 2, r * 1.2);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-r, -r * 0.6, r * 2, 3);
  } else if (s === 'gear') {
    star(ctx, 0, 0, r, 8, 0.72); ctx.fill();
    ctx.fillStyle = '#0a0d24'; ctx.beginPath(); ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2); ctx.fill();
  } else if (s === 'coil') {
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(0, i * 3.4, r * 0.55, 0, Math.PI * 2); ctx.stroke(); }
  } else if (s === 'tube') {
    ctx.fillRect(-r * 0.5, -r, r, r * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-r * 0.5, -r, r * 0.3, r * 2);
  } else if (s === 'gyro') {
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
  } else if (s === 'tank') {
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.7, r, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-2, -r * 0.8, 4, r * 1.6);
  } else if (s === 'solar') {
    ctx.fillStyle = '#1d6fb8'; ctx.fillRect(-r, -r * 0.7, r * 2, r * 1.4);
    ctx.strokeStyle = '#8ecae6'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, -r * 0.7); ctx.lineTo(0, r * 0.7); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
  } else if (s === 'crystal') {
    poly(ctx, [[0, -r], [r * 0.7, 0], [0, r], [-r * 0.7, 0]]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; poly(ctx, [[0, -r], [r * 0.35, 0], [0, r * 0.4], [-r * 0.35, 0]]); ctx.fill();
  } else if (s === 'core') {
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0a0d24'; ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2); ctx.fill();
  } else if (s === 'relic') {
    star(ctx, 0, 0, r, 5, 0.45); ctx.fill();
    ctx.fillStyle = '#0a0d24'; ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fill();
  } else if (s === 'spikeball' || s === 'boltstorm') {
    ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2); ctx.fill();
    star(ctx, 0, 0, r * 1.25, 8, 0.35); ctx.fill();
  } else if (s === 'mine' || s === 'magmine') {
    ctx.beginPath(); ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
      ctx.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); ctx.stroke();
    }
    const bl = 0.6 + 0.4 * Math.sin(t * 6);
    ctx.fillStyle = `rgba(255,255,255,${bl.toFixed(2)})`;
    ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
  } else if (s === 'shard') {
    poly(ctx, [[-r, -r * 0.4], [r, -r * 0.7], [r * 0.6, r * 0.8], [-r * 0.5, r * 0.5]]); ctx.fill();
  } else if (s === 'rivets') {
    for (const [ox, oy] of [[-5, -4], [5, -4], [0, 4], [-6, 5], [6, 5]]) {
      ctx.beginPath(); ctx.arc(ox, oy, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (s === 'blade') {
    poly(ctx, [[-r, -r * 0.3], [r, 0], [-r, r * 0.3]]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; poly(ctx, [[-r, -r * 0.3], [r, 0], [-r, 0]]); ctx.fill();
  } else if (s === 'plasma' || s === 'emp') {
    ctx.beginPath(); ctx.arc(0, 0, r * (0.8 + 0.2 * Math.sin(t * 8)), 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2); ctx.fill();
  } else if (s === 'chain') {
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(i * 6, 0, 5, 0, Math.PI * 2); ctx.stroke(); }
  } else if (s === 'saw') {
    star(ctx, 0, 0, r, 10, 0.8); ctx.fill();
    ctx.fillStyle = '#0a0d24'; ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fill();
  } else if (s === 'crab') {
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = e.color; ctx.lineWidth = 2.5;
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sx * r * 0.7, -4); ctx.lineTo(sx * (r + 8), -12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx * r * 0.7, 4); ctx.lineTo(sx * (r + 8), 12); ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-4, -3, 2, 0, Math.PI * 2); ctx.arc(4, -3, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
export function drawScrap(ctx, e, t) {
  glowCircle(ctx, e.x, e.y, e.r * 2.6, 'rgba(77,227,255,0.20)', 0.8);
  drawShape(ctx, e, t);
}
export function drawJunk(ctx, e, t) {
  // Nearest threat is the most conspicuous: pulsing red halo.
  const pulse = 0.55 + 0.35 * Math.sin(t * 6 + e.x);
  glowCircle(ctx, e.x, e.y, e.r * 3.1, `rgba(255,46,99,${(0.35 * pulse).toFixed(2)})`, 1);
  ctx.strokeStyle = 'rgba(255,46,99,0.8)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 5 + Math.sin(t * 5) * 1.5, 0, Math.PI * 2); ctx.stroke();
  drawShape(ctx, e, t);
}
export function drawMod(ctx, e, t) {
  const pulse = 1 + Math.sin(t * 7) * 0.12;
  glowCircle(ctx, e.x, e.y, 34 * pulse, e.color, 0.5);
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.fillStyle = '#0a0d24';
  ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = e.color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = e.color;
  ctx.font = 'bold 15px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const letter = { wide: 'W', heart: '+', overdrive: 'x2', repulsor: 'R', slow: 'S' }[e.mod] || '?';
  ctx.fillText(letter, 0, 1);
  ctx.restore();
  ctx.fillStyle = e.color;
  ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
  ctx.fillText(e.name, e.x, e.y + 30);
}

// --- boss ---------------------------------------------------------------------
export function drawBoss(ctx, b, t) {
  const charging = b.state === 'CHARGE';
  const venting = b.state === 'VENT';
  const flash = b.hitFlash > 0;
  // Charge telegraph line toward the aim point.
  if (charging && b.aimX !== undefined) {
    ctx.strokeStyle = `rgba(255,46,99,${(0.4 + 0.4 * Math.sin(t * 18)).toFixed(2)})`;
    ctx.lineWidth = 5;
    ctx.setLineDash([18, 12]);
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.aimX, b.aimY); ctx.stroke();
    ctx.setLineDash([]);
  }
  glowCircle(ctx, b.x, b.y, b.r * 2.2, charging ? 'rgba(255,46,99,0.5)' : 'rgba(196,77,255,0.3)', 0.9);
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.rot || 0);
  ctx.fillStyle = flash ? '#ffffff' : b.color;
  // Big crusher hull: hexagon with teeth.
  poly(ctx, [[-b.r, -b.r * 0.55], [-b.r * 0.4, -b.r], [b.r * 0.5, -b.r], [b.r, -b.r * 0.4], [b.r, b.r * 0.4], [b.r * 0.4, b.r], [-b.r * 0.5, b.r], [-b.r, b.r * 0.5]]);
  ctx.fill();
  ctx.fillStyle = '#0a0d24';
  for (let i = -2; i <= 2; i++) {
    poly(ctx, [[i * 18 - 7, b.r * 0.55], [i * 18 + 7, b.r * 0.55], [i * 18, b.r * 0.95]]);
    ctx.fill();
  }
  // Eye.
  ctx.fillStyle = venting ? '#7dffd4' : '#ffe14d';
  ctx.beginPath(); ctx.arc(0, -6, venting ? 13 : 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a0d24';
  ctx.beginPath(); ctx.arc(0, -6, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Boss identity lives in a FIXED banner under the HUD (drawBossBanner),
  // so the label never sweeps through the HUD while the boss moves.
}

// Fixed boss status banner: name + readable state + HP bar, always in the
// same place under the combo meter.
export function drawBossBanner(ctx, b, t) {
  const charging = b.state === 'CHARGE';
  const venting = b.state === 'VENT';
  const cx = W / 2, y = 138;
  ctx.fillStyle = 'rgba(4,6,16,0.72)';
  ctx.fillRect(cx - 190, y - 18, 380, 46);
  ctx.textAlign = 'center';
  ctx.font = 'bold 17px monospace';
  ctx.fillStyle = '#fff';
  ctx.fillText(`${b.title} ${b.name}`, cx, y);
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = charging ? '#ff2e63' : venting ? '#7dffd4' : '#ffe14d';
  ctx.fillText(`[${b.state}]${venting ? ' — RENTAN! SERANG!' : ''}`, cx, y + 20);
  const bw = 260;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(cx - bw / 2, y + 28, bw, 6);
  ctx.fillStyle = '#ff2e63';
  ctx.fillRect(cx - bw / 2, y + 28, bw * Math.max(0, b.hp / b.maxHp), 6);
}

// --- HUD -----------------------------------------------------------------------
function heart(ctx, x, y, filled) {
  ctx.fillStyle = filled ? '#ff4d6d' : 'rgba(255,255,255,0.2)';
  ctx.beginPath();
  ctx.moveTo(x, y + 7);
  ctx.bezierCurveTo(x - 9, y - 1, x - 6, y - 9, x, y - 3);
  ctx.bezierCurveTo(x + 6, y - 9, x + 9, y - 1, x, y + 7);
  ctx.fill();
}
export function drawHUD(ctx, g) {
  ctx.textBaseline = 'alphabetic';
  // Score, big, top centre.
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px monospace';
  ctx.fillStyle = '#fff';
  ctx.fillText(String(g.score).padStart(6, '0'), W / 2, 52);
  ctx.font = 'bold 13px monospace';
  ctx.fillStyle = '#8ecae6';
  ctx.fillText('SKOR', W / 2, 70);
  // Combo meter under the score.
  const cw = 180;
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(W / 2 - cw / 2, 80, cw, 10);
  ctx.fillStyle = g.combo >= 8 ? '#ffe14d' : g.combo >= 4 ? '#7dffd4' : '#4de3ff';
  ctx.fillRect(W / 2 - cw / 2, 80, cw * (g.combo - 1) / 7, 10);
  ctx.font = 'bold 16px monospace';
  ctx.fillStyle = '#fff';
  ctx.fillText(`COMBO x${g.combo}`, W / 2, 110);
  // Lives top-left.
  ctx.textAlign = 'left';
  ctx.font = 'bold 14px monospace';
  ctx.fillStyle = '#8ecae6';
  ctx.fillText('NYAWA', 24, 34);
  for (let i = 0; i < g.lives; i++) heart(ctx, 36 + i * 26, 48, true);
  for (let i = g.lives; i < 5; i++) heart(ctx, 36 + i * 26, 48, false);
  // Run top-right.
  const run = RUNS[g.run - 1];
  ctx.textAlign = 'right';
  ctx.font = 'bold 22px monospace';
  ctx.fillStyle = '#fff';
  ctx.fillText(`RUN ${g.run}/8`, W - 24, 40);
  ctx.font = 'bold 13px monospace';
  ctx.fillStyle = '#8ecae6';
  ctx.fillText(run.name, W - 24, 60);
  // Run timer bar under the run label.
  const frac = Math.max(0, 1 - g.runT / run.secs);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(W - 184, 70, 160, 8);
  ctx.fillStyle = '#4de3ff';
  ctx.fillRect(W - 184, 70, 160 * frac, 8);
  // Magnet status + active mods, bottom-left.
  ctx.textAlign = 'left';
  ctx.font = 'bold 18px monospace';
  ctx.fillStyle = g.ship.magnetOn ? '#4de3ff' : '#8a93a8';
  ctx.fillText(g.ship.magnetOn ? 'MAGNET: ON' : 'MAGNET: OFF', 24, H - 56);
  ctx.font = 'bold 13px monospace';
  let my = H - 34;
  for (const [id, left] of Object.entries(g.mods)) {
    if (left <= 0) continue;
    const def = MODS.find((m) => m.id === id);
    ctx.fillStyle = def.color;
    ctx.fillText(`${def.name} ${left.toFixed(0)}d`, 24, my);
    my -= 18;
  }
  if (g.mods.overdrive > 0) {
    ctx.fillStyle = '#ffe14d';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('SKOR x2 AKTIF', 24, my);
  }
}

// --- screens ---------------------------------------------------------------------
export function drawTitle(ctx, t) {
  drawBackground(ctx, t);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb703';
  ctx.font = 'bold 64px monospace';
  ctx.fillText('SCRAPYARD', W / 2, 150);
  ctx.fillStyle = '#4de3ff';
  ctx.font = 'bold 64px monospace';
  ctx.fillText('ORBIT', W / 2, 216);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('Kamu ROOK, pilot kapal tunda KESTREL. MAGNET ON menarik harta DAN bahaya.', W / 2, 258);
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 20px monospace';
  const blink = Math.floor(t * 2) % 2 === 0;
  if (blink) ctx.fillText('KLIK / TEKAN ENTER UNTUK MULAI', W / 2, 300);
  ctx.fillStyle = '#cdd6e4';
  ctx.font = '16px monospace';
  const lines = [
    'GERAK: mouse atau WASD / panah',
    'MAGNET: tahan SPASI atau tombol mouse — ON tarik scrap + junk dari jauh, OFF cuma yang disentuh',
    'GRAZE: junk lewat dekat tanpa kena = combo naik sampai x8. Kena hit = combo reset.',
    'MOD: WIDE COIL · IRON HEART · OVERDRIVE · REPULSOR · SLOW FIELD',
    'BOSS: COMPACTOR (run 3) · GRINDER (run 6) · THE CRUSHER (run 8) — kalahkan saat VENT!',
    '3 nyawa · +1 nyawa tiap 25.000 poin (maks 5) · 8 run · 20 feat',
  ];
  lines.forEach((l, i) => ctx.fillText(l, W / 2, 350 + i * 26));
  ctx.fillStyle = '#8ecae6';
  ctx.font = '14px monospace';
  ctx.fillText('Suara: M untuk mute · R restart saat game over', W / 2, 530);
}
export function drawRunClear(ctx, g) {
  ctx.fillStyle = 'rgba(4,6,16,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7dffd4';
  ctx.font = 'bold 52px monospace';
  ctx.fillText(`RUN ${g.run} CLEAR!`, W / 2, 330);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px monospace';
  ctx.fillText(`Bonus run: +${g.lastClearBonus}`, W / 2, 380);
  ctx.font = '18px monospace';
  ctx.fillStyle = '#cdd6e4';
  ctx.fillText(`Scrap run ini: ${g.runScrap} · Skor: ${g.score}`, W / 2, 414);
  if (g.run === 8) ctx.fillText('SELESA! Kamu selamat dari Scrapyard.', W / 2, 448);
  else ctx.fillText(`Run ${g.run + 1}: ${RUNS[g.run].name} — bersiap!`, W / 2, 448);
}
export function drawGameOver(ctx, g) {
  ctx.fillStyle = 'rgba(4,6,16,0.93)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff4d6d';
  ctx.font = 'bold 56px monospace';
  ctx.fillText('GAME OVER', W / 2, 130);
  ctx.fillStyle = '#8ecae6';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('FINAL SCORE', W / 2, 168);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 64px monospace';
  ctx.fillText(String(g.score), W / 2, 232);
  ctx.fillStyle = '#cdd6e4';
  ctx.font = '18px monospace';
  ctx.fillText(`Run tercapai: ${g.run}/8 · Scrap: ${g.totalScrap} · Graze: ${g.totalGraze} · Boss kalah: ${g.bossesDown}`, W / 2, 268);
  ctx.fillStyle = '#ffe14d';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`FEAT DIRAIH: ${g.feats.size}/20`, W / 2, 310);
  ctx.font = '16px monospace';
  const earned = FEATS.filter((f) => g.feats.has(f.id));
  const cols = 2;
  earned.forEach((f, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    ctx.textAlign = col === 0 ? 'right' : 'left';
    ctx.fillStyle = '#7dffd4';
    ctx.fillText(`★ ${f.name}`, W / 2 + (col === 0 ? -14 : 14), 342 + row * 24);
  });
  if (earned.length === 0) {
    ctx.textAlign = 'center'; ctx.fillStyle = '#8a93a8';
    ctx.fillText('(belum ada feat — coba lagi, Rook)', W / 2, 342);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px monospace';
  const blink = Math.floor(performance.now() / 500) % 2 === 0;
  if (blink) ctx.fillText('TEKAN R UNTUK MAIN LAGI', W / 2, 342 + Math.ceil(earned.length / 2) * 24 + 30);
}
export { SCRAP_TYPES, JUNK_TYPES, MODS, BOSSES };

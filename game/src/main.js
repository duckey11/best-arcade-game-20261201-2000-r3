// Boot: wire canvas + input + audio + game loop, expose a debug handle for tests.
import { Game } from './game.js';
import { Input } from './input.js';
import { AudioSys } from './audio.js';

const canvas = document.getElementById('game');
const input = new Input(canvas);
const audio = new AudioSys();
const game = new Game(canvas, input, audio);

function loop(now) {
  game.frame(now);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Test/automation handle (read-only state + a few debug verbs). Harmless in play.
window.__scrapyard = {
  game,
  state() {
    return {
      state: game.state, score: game.score, lives: game.lives, run: game.run,
      combo: game.combo, runT: game.runT, scrap: game.totalScrap,
      graze: game.totalGraze, feats: [...game.feats],
      boss: game.boss ? { name: game.boss.name, state: game.boss.state, hp: game.boss.hp } : null,
      scrapOnScreen: game.scrap.length, junkOnScreen: game.junk.length,
      magnet: game.ship.magnetOn, ship: { x: game.ship.x, y: game.ship.y },
    };
  },
  debug: {
    start() { game.start(); },
    warpToRun(n) {
      game.reset();
      game.run = Math.max(1, Math.min(8, n));
      game.state = 'play';
      game.director.resetForRun(game.run);
      audio.ensure();
    },
    spawnBossNow() {
      const def = { 3: 'compactor', 6: 'grinder', 8: 'crusher' }[game.run] || 'compactor';
      game.spawnBoss(def);
    },
    spawnScrapNear() {
      game.scrap.push({
        kind: 'scrap', type: 'bolt', name: 'Baut', value: 10, r: 7, color: '#7dffd4', shape: 'bolt',
        x: game.ship.x + 30, y: game.ship.y, vx: 0, vy: 0, rot: 0, spin: 0, t: 0, dead: false,
      });
    },
    spawnJunkNear() {
      game.junk.push({
        kind: 'junk', type: 'spikeball', name: 'Bola Paku', r: 12, color: '#ff4d6d', shape: 'spikeball',
        baseSpeed: 55, x: game.ship.x + 26, y: game.ship.y, vx: 0, vy: 0,
        rot: 0, spin: 0, t: 0, grazed: false, dead: false, mine: false,
      });
    },
    spawnJunkGraze() {
      // Junk just inside the graze ring, drifting away so it never hits.
      game.junk.push({
        kind: 'junk', type: 'spikeball', name: 'Bola Paku', r: 12, color: '#ff4d6d', shape: 'spikeball',
        baseSpeed: 55, x: game.ship.x + game.ship.r + 12 + 18, y: game.ship.y, vx: 120, vy: 0,
        rot: 0, spin: 0, t: 0, grazed: false, dead: false, mine: false,
      });
    },
    setLives(n) { game.lives = n; },
    setScore(n) { game.score = n; },
    endRun() { game.runT = 9999; },
    killBoss() { if (game.boss) { game.boss.hp = 1; game.damageBoss(5); } },
    gameOverNow() { game.lives = 1; game.ship.invuln = 0; game.hit({ dead: false }); },
  },
};

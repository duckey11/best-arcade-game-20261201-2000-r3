// SCRAPYARD ORBIT — tuning tables. All balance numbers live here.
export const W = 1280;
export const H = 800;
export const SHIP_R = 22;
export const MAGNET_BASE_R = 150;
export const MAGNET_PULL = 1100;
export const MAX_LIVES = 5;
export const EXTRA_LIFE_EVERY = 25000;
export const GRAZE_DIST = 30; // extra ring beyond ship+junk radii that counts as a graze
export const INVULN_S = 1.6;

// 12 scrap kinds: id, name, value, radius, colour, draw shape.
export const SCRAP_TYPES = [
  { id: 'bolt',     name: 'Baut',         value: 10,  r: 7,  color: '#7dffd4', shape: 'bolt' },
  { id: 'cable',    name: 'Kabel',        value: 15,  r: 8,  color: '#5ef2b8', shape: 'cable' },
  { id: 'plate',    name: 'Pelat',        value: 20,  r: 9,  color: '#8affc1', shape: 'plate' },
  { id: 'gear',     name: 'Roda Gigi',    value: 25,  r: 10, color: '#ffd166', shape: 'gear' },
  { id: 'coil',     name: 'Kumparan',     value: 30,  r: 10, color: '#4de3ff', shape: 'coil' },
  { id: 'tube',     name: 'Tabung',       value: 35,  r: 9,  color: '#7dffd4', shape: 'tube' },
  { id: 'gyro',     name: 'Giroskop',     value: 40,  r: 11, color: '#4de3ff', shape: 'gyro' },
  { id: 'tank',     name: 'Tangki',       value: 50,  r: 13, color: '#9dff57', shape: 'tank' },
  { id: 'solar',    name: 'Panel Surya',  value: 60,  r: 13, color: '#2fb7ff', shape: 'solar' },
  { id: 'crystal',  name: 'Kristal',      value: 80,  r: 11, color: '#7df9ff', shape: 'crystal' },
  { id: 'core',     name: 'Inti Reaktor', value: 120, r: 14, color: '#a5ff6e', shape: 'core' },
  { id: 'relic',    name: 'Relik',        value: 200, r: 15, color: '#ffe14d', shape: 'relic' },
];

// 12 junk kinds: id, name, radius, drift speed, colour, draw shape.
export const JUNK_TYPES = [
  { id: 'spikeball', name: 'Bola Paku',            r: 12, speed: 55,  color: '#ff4d6d', shape: 'spikeball' },
  { id: 'mine',      name: 'Ranjau',              r: 13, speed: 0,   color: '#ff2e63', shape: 'mine' },
  { id: 'shard',     name: 'Pecahan Lambung',     r: 11, speed: 70,  color: '#ff5c8a', shape: 'shard' },
  { id: 'rivets',    name: 'Gerombolan Paku Keling', r: 10, speed: 80, color: '#ff7b9c', shape: 'rivets' },
  { id: 'blade',     name: 'Pelat Tajam',         r: 12, speed: 90,  color: '#ff4d6d', shape: 'blade' },
  { id: 'plasma',    name: 'Busur Plasma',        r: 14, speed: 65,  color: '#c44dff', shape: 'plasma' },
  { id: 'magmine',   name: 'Ranjau Magnet',       r: 13, speed: 30,  color: '#ff2e63', shape: 'magmine' },
  { id: 'chain',     name: 'Rantai',              r: 11, speed: 60,  color: '#ff8fa3', shape: 'chain' },
  { id: 'boltstorm', name: 'Badai Baut',          r: 8,  speed: 150, color: '#ff4d6d', shape: 'boltstorm' },
  { id: 'saw',       name: 'Cakram Gergaji',      r: 13, speed: 110, color: '#ff2e63', shape: 'saw' },
  { id: 'crab',      name: 'Kepiting Scrap',      r: 15, speed: 75,  color: '#ff5c8a', shape: 'crab' },
  { id: 'emp',       name: 'Bola EMP',            r: 14, speed: 50,  color: '#c44dff', shape: 'emp' },
];

// 5 magnet mods: id, name, seconds, colour, description.
export const MODS = [
  { id: 'wide',      name: 'WIDE COIL',  secs: 12, color: '#4de3ff', desc: 'Radius tarik membesar' },
  { id: 'heart',     name: 'IRON HEART', secs: 0,  color: '#ff5c8a', desc: '+1 nyawa (langka)' },
  { id: 'overdrive', name: 'OVERDRIVE',  secs: 10, color: '#ffe14d', desc: 'Skor ganda' },
  { id: 'repulsor',  name: 'REPULSOR',   secs: 8,  color: '#9dff57', desc: 'Junk terdorong menjauh' },
  { id: 'slow',      name: 'SLOW FIELD', secs: 6,  color: '#c44dff', desc: 'Junk melambat' },
];

// 20 feats: id, name, description. Every one is checked by real play.
export const FEATS = [
  { id: 'first_scrap',    name: 'FIRST SCRAP',     desc: 'Kumpulkan scrap pertamamu' },
  { id: 'first_graze',    name: 'FIRST GRAZE',     desc: 'Graze junk pertama (lewat dekat tanpa kena)' },
  { id: 'combo_x4',       name: 'COMBO x4',        desc: 'Capai combo x4' },
  { id: 'combo_x8',       name: 'COMBO x8',        desc: 'Capai combo x8' },
  { id: 'boss_down',      name: 'BOSS DOWN',       desc: 'Kalahkan satu boss' },
  { id: 'no_hit_run',     name: 'NO-HIT RUN',      desc: 'Selesaikan satu run tanpa kena hit' },
  { id: 'scrap_100',      name: '100 SCRAP',       desc: 'Kumpulkan 100 scrap' },
  { id: 'magnet_master',  name: 'MAGNET MASTER',   desc: '50 scrap dalam satu tarikan magnet' },
  { id: 'survivor',       name: 'SURVIVOR',        desc: 'Selesaikan run 8' },
  { id: 'score_10k',      name: 'SCORE 10K',       desc: 'Capai 10.000 poin' },
  { id: 'score_50k',      name: 'SCORE 50K',       desc: 'Capai 50.000 poin' },
  { id: 'mod_master',     name: 'MOD MASTER',      desc: 'Kumpulkan kelima mod dalam satu game' },
  { id: 'graze_10',       name: 'GRAZE x10',       desc: '10 graze' },
  { id: 'graze_25',       name: 'GRAZE x25',       desc: '25 graze' },
  { id: 'scrap_250',      name: '250 SCRAP',       desc: 'Kumpulkan 250 scrap' },
  { id: 'boss_slayer',    name: 'BOSS SLAYER',     desc: 'Kalahkan ketiga boss' },
  { id: 'flawless_boss',  name: 'FLAWLESS BOSS',   desc: 'Kalahkan boss tanpa kena hit selama duel' },
  { id: 'iron_will',      name: 'IRON WILL',       desc: 'Capai 5 nyawa' },
  { id: 'overdrive_rush', name: 'OVERDRIVE RUSH',  desc: 'Raih 5.000 poin selama satu OVERDRIVE' },
  { id: 'streak_25',      name: 'STREAK 25',       desc: '25 scrap beruntun tanpa kena hit' },
];

// 8 runs: name, seconds, scrap spawn interval, junk spawn interval, pattern, boss.
export const RUNS = [
  { n: 1, name: 'ARUS SCRAP',   secs: 26, scrapEvery: 0.55, junkEvery: 2.6, pattern: 'stream',  boss: null },
  { n: 2, name: 'CINCIN JUNK',  secs: 28, scrapEvery: 0.6,  junkEvery: 2.2, pattern: 'rings',   boss: null },
  { n: 3, name: 'SPIRAL',       secs: 30, scrapEvery: 0.6,  junkEvery: 2.0, pattern: 'spiral',  boss: 'compactor' },
  { n: 4, name: 'LADANG RANJAU',secs: 30, scrapEvery: 0.55, junkEvery: 1.8, pattern: 'mines',   boss: null },
  { n: 5, name: 'ARUS SILANG',  secs: 32, scrapEvery: 0.5,  junkEvery: 1.7, pattern: 'cross',   boss: null },
  { n: 6, name: 'BADAI BAUT',   secs: 32, scrapEvery: 0.55, junkEvery: 1.2, pattern: 'storm',   boss: 'grinder' },
  { n: 7, name: 'PUSARAN',      secs: 34, scrapEvery: 0.5,  junkEvery: 1.6, pattern: 'vortex',  boss: null },
  { n: 8, name: 'FINAL',        secs: 36, scrapEvery: 0.45, junkEvery: 1.4, pattern: 'final',   boss: 'crusher' },
];

// 3 bosses: name, hp (scrap-hits), radius, colour, behaviour flavour.
export const BOSSES = {
  compactor: { id: 'compactor', name: 'COMPACTOR',    title: 'DREADNOUGHT', hp: 34, r: 64, color: '#ff2e63', sweepSpeed: 260, chargeSpeed: 320 },
  grinder:   { id: 'grinder',   name: 'GRINDER',      title: 'DREADNOUGHT', hp: 46, r: 58, color: '#ff7b00', sweepSpeed: 340, chargeSpeed: 460 },
  crusher:   { id: 'crusher',   name: 'THE CRUSHER',  title: 'DREADNOUGHT', hp: 60, r: 72, color: '#c44dff', sweepSpeed: 300, chargeSpeed: 420 },
};
export const BOSS_STATES = ['APPROACH', 'CHARGE', 'SWEEP', 'VENT'];

# SCRAPYARD ORBIT

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/duckey11/best-arcade-game-20261201-2000-r3/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/duckey11/best-arcade-game-20261201-2000-r3/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Kamu **ROOK**, pilot kapal tunda salvager **KESTREL**, di lapangan puing orbit stasiun rusak. Satu aturan yang dipelajari dalam 10 detik: **MAGNET ON menarik harta DAN bahaya; MAGNET OFF aman tapi tanpa skor.**

## Cara main

- **Gerak:** mouse atau WASD / panah, bebas 2D di arena 1280x800.
- **Magnet:** tahan **SPASI** atau tombol mouse = MAGNET ON: scrap (poin) dan junk (bahaya) tertarik ke kapal. Lepas = OFF.
- **Scrap:** sentuh = poin (nilai x combo). Ada 12 jenis: baut, kabel, pelat, roda gigi, kumparan, tabung, giroskop, tangki, panel surya, kristal, inti reaktor, relik.
- **Junk:** sentuh = hilang 1 nyawa. Ada 12 jenis: bola paku, ranjau, pecahan lambung, gerombolan paku keling, pelat tajam, busur plasma, ranjau magnet, rantai, badai baut, cakram gergaji, kepiting scrap, bola EMP.
- **Near-miss / graze:** junk lewat dalam radius graze tanpa kena = combo naik x2 sampai x8. Kena hit = combo reset ke x1.
- **Nyawa:** 3 nyawa, +1 nyawa tiap 25.000 poin (maks 5).

## Isi game

- **8 run (wave)** dengan pola terbaca: 1 arus scrap pelan, 2 cincin junk, 3 spiral, 4 ladang ranjau, 5 arus silang, 6 badai baut, 7 pusaran, 8 final.
- **3 boss DREADNOUGHT:** COMPACTOR (run 3), GRINDER (run 6), THE CRUSHER (run 8). State boss terbaca di layar: APPROACH / CHARGE / SWEEP / VENT. Serang saat VENT (rentan, damage ganda); tiap scrap yang dikumpulkan juga melukai boss.
- **5 magnet mod** (pickup jatuh berkala): WIDE COIL (radius tarik membesar 12 dtk), IRON HEART (+1 nyawa, langka), OVERDRIVE (skor ganda 10 dtk), REPULSOR (junk terdorong menjauh 8 dtk), SLOW FIELD (junk melambat 6 dtk).
- **20 feat** (prestasi) yang dilacak dan ditampilkan di layar game over: FIRST GRAZE, COMBO x8, BOSS DOWN, NO-HIT RUN, 100 SCRAP, MAGNET MASTER (50 scrap sekali tarikan), SURVIVOR (run 8 selesai), dan 13 lainnya.

## Kontrol

| Input | Fungsi |
| --- | --- |
| Mouse / WASD / panah | Gerak kapal |
| SPASI (tahan) / klik mouse (tahan) | Magnet ON |
| ENTER | Mulai |
| R | Main lagi (di game over) |
| M | Mute |

## Layar

TITLE (nama, kontrol, 5 mod, 3 boss) → PLAY → RUN CLEAR antar run → GAME OVER (FINAL SCORE besar, run tercapai, feat yang diraih, tekan R untuk main lagi).

## Teknologi

- Game statis tanpa build step: `game/index.html` dibuka di desktop Chrome dan jalan **tanpa satu pun request jaringan**. Semua script/gambar/font adalah file di bawah `game/` atau data URI. Tanpa library eksternal, tanpa file audio (suara WebAudio prosedural), semua visual digambar prosedural di canvas.
- Build: `node main.ts` menyalin `game/` + `screenshots/` ke output dan menulis `dossier.json` via `vendor/makefun-game.ts`.
- Play-test lokal: `node serve.ts` lalu buka `http://127.0.0.1:8123/game/index.html`.

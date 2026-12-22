# Skill.up — Quiz & Ulangan (v2.0 Single-HTML)

Paket **Skill.up — Quiz & Ulangan** dengan arsitektur **1 file HTML utama** (`index.html`). Seluruh modul game lainnya disimpan dalam format `.js`.

## Struktur Folder
- `index.html` — Satu-satunya file HTML aplikasi utama (100% mandiri: Beranda, Quiz 4 Mode, Studio Karakter Player animasi, Ulangan, Mode Pelajar, Story Quest Kelas 1–4, Riwayat Nilai, Export CSV, Cetak/PDF, Tema Gelap, Efek Suara, dan Command Palette `Ctrl+K`).
- `games/` — Modul JavaScript 4 mode kuis arcade (dikonversi dari HTML ke JS):
  - `higher-prototype.js` (`HIGHER!`, mendaftar di `window.SKILLUP_GAMES.higher`)
  - `my-chicken-prototype.js` (`MY CHICKEN!`, mendaftar di `window.SKILLUP_GAMES.chicken`)
  - `sail-prototype.js` (`SAIL!`, mendaftar di `window.SKILLUP_GAMES.sail`)
  - `diamond-prototype.js` (`DIAMOND!`, mendaftar di `window.SKILLUP_GAMES.diamond`)
- `assets/grades_1/` s.d. `assets/grades_4/` — Sumber asli 4 game **Story Quest** (Kelas 1–4 SD/MI).

## Fitur Utama v2.0
- **Studio Karakter Player** bulat dengan tangan & kaki, **12 skin warna**, **10 ekspresi + animasi gerak** (melompat, senang, sedih, kaget, berpikir, fokus, keren, ngantuk, semangat, lucu), **10 topi**, **4 aksesori wajah**, dan **4 corak tubuh** yang tampil di semua game Quiz dan **Leaderboard Podium 1-2-3**.
- **Riwayat Nilai & Analitik**: pencarian langsung, urutan skor, sebaran predikat (A/B/C/D), unduh CSV, dan cetak/PDF.
- **Utilitas**: tema terang/gelap Neo-Brutalist, efek suara sintetis (Web Audio API), dan pintasan cepat `Ctrl+K`.

## Multiplayer Quiz Realtime (Supabase)

Integrasi multiplayer lintas perangkat tersedia melalui `js/supabase-realtime.js` dan migration SQL di `supabase/migrations/`. Ikuti panduan lengkap pada [`SUPABASE-SETUP.md`](SUPABASE-SETUP.md) sebelum mengaktifkan room Supabase. Jika URL dan anon key belum diisi, aplikasi tetap memakai simulasi lokal.

# Petualangan Negeri Ceria — `grades 2`

Game edukasi **2D Retro Pixel Art Platformer** untuk siswa **Kelas 2 SD/MI** dengan karakter utama original **RIKO**.

## Struktur Folder

- `index.html` — Halaman utama game
- `css/style.css` — Gaya retro 8-bit, layout responsif landscape, font `Press Start 2P` & `Poppins`
- `js/core/` — Modul inti (`pixel.js`, `audio.js`, `physics.js`, `camera.js`, `controls.js`)
- `js/data/` — Data dunia, bank soal, dan generator 20 stage (`worlds.js`, `questions.js`, `stages.js`)
- `js/entities/` — Karakter utama **RIKO** & Boss (`player.js`, `boss.js`)
- `js/ui/` — Animasi UI GSAP & penyimpanan progres LocalStorage (`animation.js`, `progression.js`)
- `js/game/` — Loop mesin permainan & pengatur layar (`engine.js`, `main.js`)

## Cara Menjalankan

1. Ekstrak file ZIP.
2. Buka folder `grades 2`.
3. Jalankan `index.html` di browser modern (PC maupun Android, orientasi landscape).

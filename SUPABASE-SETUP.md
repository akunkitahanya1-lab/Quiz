# Skill.up — Setup Multiplayer Quiz Realtime

Dokumen ini untuk paket Skill.up yang memakai satu halaman HTML utama (`index.html`). Tidak ada halaman HTML baru yang ditambahkan. Empat modul game tetap berada di `games/*.js`; integrasi realtime berada di `js/supabase-realtime.js`.

## 1. Proyek Supabase yang sudah dikonfigurasi

Paket ini sudah diarahkan ke proyek QUARTER:
- Project URL: `https://pmzgxjobovhwuqzmusbb.supabase.co`
- Project ID: `pmzgxjobovhwuqzmusbb`
- Browser key: publishable key (`sb_publishable_...`), bukan `service_role` atau secret key.

Jangan membuat proyek Supabase baru untuk paket ini. Jangan pernah menaruh `service_role` atau secret key di browser.

## 2. Jalankan SQL migration

1. Buka proyek Supabase → **SQL Editor** → **New query**.
2. Buka file `supabase/migrations/20261222080000_skillup_quiz_realtime.sql` dari paket ini.
3. Salin seluruh isi file SQL, tempel ke SQL Editor, lalu klik **Run**.
4. Pastikan query selesai tanpa error. Migration membuat tabel `quiz_rooms`, `quiz_players`, `quiz_answers`, tabel internal pembatas percobaan PIN, indeks, RLS, fungsi RPC tervalidasi, trigger Realtime, dan kebijakan channel privat.
5. Jika query terhenti karena extension atau permission, cek pesan error Supabase sebelum mencoba menjalankan ulang. Script memakai `IF NOT EXISTS` dan pemeriksaan publikasi agar aman dijalankan ulang untuk objek yang dikelola migration ini.

## 3. Aktifkan channel privat Realtime

1. Buka **Supabase → Realtime → Settings**.
2. Matikan **Allow public access** agar channel privat yang menggunakan RLS diwajibkan.
3. Simpan pengaturan.

Aplikasi menggunakan Realtime Broadcast privat untuk menyebarkan perubahan room, daftar pemain, dan jawaban ke Host. Presence digunakan untuk koneksi/kehadiran channel. Migration juga menambahkan `quiz_rooms`, `quiz_players`, dan `quiz_answers` ke publikasi `supabase_realtime` sesuai kebutuhan kompatibilitas/inspeksi, tetapi klien tidak membaca tabel tersebut langsung.

**Mengapa bukan `postgres_changes` langsung?** Tabel jawaban dan kunci benar tidak boleh dapat dibaca langsung oleh semua siswa. Karena itu browser hanya memanggil RPC dengan token sesi, sedangkan trigger database menerbitkan Broadcast yang dibatasi oleh channel privat. Ini juga menghindari pemberian hak `SELECT` tabel jawaban kepada role `anon`.

## 4. Kredensial browser

`js/supabase-realtime.js` sudah berisi Project URL QUARTER dan publishable public key. Key tersebut memang ditujukan untuk aplikasi browser; keamanan tetap bergantung pada RLS dan validasi RPC. Jangan menggantinya dengan `service_role`, secret key, password database, atau token admin.

Alternatifnya, sebelum `js/supabase-realtime.js` dimuat, aplikasi dapat mendefinisikan `window.SKILLUP_SUPABASE_CONFIG` dengan properti `SUPABASE_URL` dan `SUPABASE_ANON_KEY`. Untuk pengaturan sederhana, mengisi dua konstanta di atas sudah cukup.

## 5. Jalankan / deploy aplikasi

Pastikan struktur file tetap seperti berikut dan jangan memindahkan file tanpa memperbarui path script:

```text
index.html
js/
  supabase-realtime.js
games/
  higher-prototype.js
  my-chicken-prototype.js
  sail-prototype.js
  diamond-prototype.js
supabase/
  migrations/
    20261222080000_skillup_quiz_realtime.sql
assets/
  grades_1/
  grades_2/
  grades_3/
  grades_4/
```

Situs harus dibuka melalui server web/hosting (misalnya HTTPS), bukan melalui preview file lokal yang memblokir pemuatan JavaScript eksternal. `@supabase/supabase-js@2` dimuat dari jsDelivr. Perangkat Host dan siswa harus dapat mengakses alamat situs yang sama dan memiliki koneksi internet.

Jika URL atau key belum diisi, Skill.up tetap menggunakan simulasi lokal. Jika kredensial sudah diisi tetapi SDK/CDN, jaringan, SQL, atau konfigurasi channel gagal, aplikasi menampilkan status Offline dan pesan kesalahan; aplikasi tidak diam-diam menggabungkan sesi Supabase dengan simulasi lokal.

## 6. Cara menguji Host + dua HP siswa

1. Buka situs di laptop yang akan menjadi Host. Masuk ke menu Quiz dan selesaikan Wizard.
2. Pilih salah satu mode: HIGHER!, SAIL!, MY CHICKEN!, atau DIAMOND!.
3. Atur jumlah opsi dan maksimal pemain (1–30). Untuk multiplayer, durasi jawab realtime ditetapkan 15 detik.
4. Pastikan **Player Bot = Tidak** untuk pengujian awal. Ini adalah nilai default. Host hanya menjadi pengendali/monitor dan tidak dihitung sebagai pemain.
5. Klik buat room. PIN akan ditampilkan. Awalan PIN menunjukkan mode: `HI` = HIGHER!, `SA` = SAIL!, `CK` = MY CHICKEN!, `DM` = DIAMOND!.
6. Di HP pertama dan HP kedua, buka situs yang sama. Masuk ke Mode Pelajar → Quiz, masukkan PIN, nama, lalu gabung.
7. Periksa daftar pemain di laptop. Nama dan avatar dari `localStorage` dengan key `skillup_player_avatar_v1` seharusnya tampil setelah kedua HP bergabung.
8. Klik **Mulai** pada Host. Host dan kedua HP menerima status `reading` selama 5 detik. Host menampilkan soal dan opsi besar; HP siswa menunggu fase jawab.
9. Setelah itu room berpindah ke `answering` selama 15 detik. Timer HP diselaraskan dengan timestamp server dan kartu jawaban aktif.
10. Pilih jawaban dari HP pertama dan kedua. Setiap pemain hanya dapat mengirim satu jawaban per soal. Jawaban berikutnya ditolak oleh constraint unik di database.
11. Setelah semua pemain menjawab atau 15 detik habis, room masuk ke fase `reveal`. Siswa melihat benar/salah dan poin yang diperoleh. Host menekan **Lanjut Soal** untuk melanjutkan.
12. Setelah semua soal selesai (atau target finish HIGHER! tercapai), status menjadi `finished` dan podium 1–2–3 ditampilkan dengan avatar masing-masing.

Untuk uji reconnect, matikan Wi-Fi salah satu HP beberapa detik lalu aktifkan kembali. Badge harus berubah menjadi Offline/Menghubungkan lalu Online ketika channel pulih. Sesi pemain yang sama dapat bergabung kembali dengan PIN dari perangkat/browser yang sama karena token sesi disimpan di localStorage.

## 7. Aturan room dan perhitungan skor

- Batas 30 peserta merupakan total kursi di room, termasuk bot yang diaktifkan guru. Host tidak mengambil kursi pemain.
- Bot default tidak aktif. Jika guru mengaktifkannya, bot dibuat server-side dan mengirim jawaban simulasi pada fase reveal.
- Batas timer realtime adalah 5 detik baca soal dan 15 detik menjawab. Pilihan timer lokal yang lain tidak digunakan pada room Supabase.
- HIGHER! dan SAIL!: jawaban benar memberi progres 3 untuk respons sampai 5 detik, 2 untuk sampai 10 detik, atau 1 setelahnya; skor masing-masing 300, 200, atau 100.
- MY CHICKEN! dan DIAMOND!: maksimal 1 progres dan 100 poin untuk jawaban benar per soal.
- Jawaban salah atau tidak menjawab menghasilkan 0 poin; streak direset pada jawaban salah.
- Target finish yang ada di Wizard berlaku untuk HIGHER!. Mode lain berakhir setelah semua soal selesai.

## 8. Verifikasi database

Jalankan query berikut di SQL Editor setelah migration:

```sql
-- RLS harus aktif untuk ketiga tabel publik.
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('quiz_rooms', 'quiz_players', 'quiz_answers');

-- Ketiga tabel harus masuk publikasi Realtime.
select tablename
from pg_publication_tables
where pubname = 'supabase_realtime'
  and schemaname = 'public'
  and tablename in ('quiz_rooms', 'quiz_players', 'quiz_answers')
order by tablename;

-- Fungsi RPC utama harus terdaftar.
select routine_name
from information_schema.routines
where routine_schema = 'public'
  and routine_name like 'skillup_%'
order by routine_name;
```

Jangan menguji dengan memberi `SELECT` langsung ke tabel `quiz_answers` dari browser. Browser memang tidak diberi izin tersebut. Data jawaban dibuka melalui RPC Host atau RPC hasil milik pemain yang sudah terautentikasi menggunakan token sesi aplikasi.

## 9. Catatan keamanan dan batas verifikasi

- `anon` key adalah public client key; RLS tetap wajib. Jangan pernah memasukkan service-role key ke browser.
- Tabel `quiz_rooms`, `quiz_players`, `quiz_answers`, dan tabel internal rate limiter mengaktifkan RLS. Akses tabel langsung dicabut; alur klien berjalan lewat fungsi RPC yang memvalidasi token room/pemain.
- Kunci jawaban tidak dikirim ke state pemain sebelum fase `reveal` atau `finished`.
- `quiz_answers` mempunyai unique constraint `(room_id, player_id, q_idx)` untuk mencegah double-submit.
- Proses join mengunci baris room dalam transaksi sebelum memeriksa kapasitas sehingga dua permintaan serentak tidak melewati batas pemain.
- Realtime memakai private channel dan RLS pada `realtime.messages`; jangan aktifkan kembali public access untuk channel.
- SQL migration ini belum diterapkan ke proyek Supabase milik Anda karena URL proyek dan akses database belum diberikan. Pengujian lintas laptop/HP juga perlu dilakukan pada proyek yang sudah Anda konfigurasi. Paket telah diperiksa secara statis; hasil itu bukan pengganti eksekusi SQL dan pengujian browser terhadap proyek Supabase nyata.


## 10. Status setup yang diverifikasi

Pada 22 Desember 2026, pemeriksaan langsung terhadap database QUARTER menunjukkan:
- RLS aktif pada `quiz_rooms`, `quiz_players`, dan `quiz_answers`.
- Ketiga tabel tercantum pada publikasi `supabase_realtime`.
- RPC utama `skillup_%` terdaftar dan hak `EXECUTE` diberikan ke `anon` saja; tidak ada hak `PUBLIC` atau `authenticated` pada daftar privilege yang diperiksa.
- Uji SQL transaksional berhasil membuat room, menggabungkan satu siswa, memastikan Host tidak masuk daftar pemain, memastikan bot default nonaktif, menahan kunci jawaban dari state siswa sebelum reveal, mengunci fase baca 5 detik, menerima jawaban berdasarkan waktu server, menolak jawaban duplikat, lalu membuka reveal. Data uji di-rollback sehingga tidak meninggalkan room tes.

**Masih perlu tindakan manual:** buka Supabase → Realtime → Settings, pastikan **Allow public access = OFF**, lalu simpan jika belum OFF. Status toggle ini tidak dapat dibaca atau diubah melalui akses proyek yang tersedia pada sesi setup ini.

Pengujian di atas adalah pengujian SQL/RPC di database, bukan pengujian perangkat browser sungguhan. Tes Laptop + dua HP tetap harus dilakukan setelah situs dipasang di HTTPS.

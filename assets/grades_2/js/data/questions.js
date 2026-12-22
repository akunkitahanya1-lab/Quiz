/* Bank Soal Kelas 2 SD/MI — Unik & Progresif (Mudah -> Sedang -> Sulit) di Setiap Stage */
(function () {
  const qMC = (id, level, q, options, answer, explain) => ({ id, level, type: 'multiple_choice', q, options, answer, explain });
  const qTF = (id, level, q, answer, explain) => ({ id, level, type: 'true_false', q, options: ['Benar', 'Salah'], answer, explain });
  const qFB = (id, level, q, answer, placeholder, explain) => ({ id, level, type: 'fill_blank', q, answer, placeholder, explain });

  // Helper deterministik untuk membuat pilihan pengecoh unik
  function makeOpts(ans, deltas) {
    const set = new Set([String(ans)]);
    for (const d of deltas) {
      const v = Number(ans) + d;
      if (v >= 0 && set.size < 4) set.add(String(v));
    }
    let extra = 1;
    while (set.size < 4) { set.add(String(Number(ans) + extra * 3)); extra++; }
    return Array.from(set).sort((a, b) => Number(a) - Number(b));
  }

  function genMathG2(stageNum, count) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const id = `g2_m_s${stageNum}_${i}`;
      const idx = (stageNum - 1) * 5 + i;
      if (stageNum <= 5) {
        // MUDAH: Penjumlahan & pengurangan 1–2 digit
        if (i % 2 === 0) {
          const a = 10 + ((idx * 3) % 25);
          const b = 4 + ((idx * 2) % 15);
          const ans = a + b;
          out.push(qMC(id, 1, `[Stage ${stageNum}] Hasil dari ${a} + ${b} adalah ...`, makeOpts(ans, [-2, 1, 3, -1]), String(ans), `${a} + ${b} = ${ans}.`));
        } else {
          const a = 22 + ((idx * 3) % 30);
          const b = 5 + ((idx * 2) % 12);
          const ans = a - b;
          out.push(qMC(id, 1, `[Stage ${stageNum}] Hasil dari ${a} - ${b} adalah ...`, makeOpts(ans, [-2, 2, 4, -3]), String(ans), `${a} - ${b} = ${ans}.`));
        }
      } else if (stageNum <= 10) {
        // MUDAH-SEDANG: Nilai tempat, bilangan ratusan, & tambah/kurang lebih besar
        if (i === 0) {
          const h = 1 + ((stageNum + i) % 8);
          const t = (stageNum * 2) % 10;
          const o = (stageNum * 3) % 10;
          const num = h * 100 + t * 10 + o;
          out.push(qMC(id, 2, `[Stage ${stageNum}] Nilai tempat angka ${h} pada bilangan ${num} adalah ...`, ['Satuan', 'Puluhan', 'Ratusan', 'Ribuan'], 'Ratusan', `Angka ${h} menempati posisi ratusan (${h * 100}).`));
        } else if (i % 2 === 1) {
          const a = 2 + (idx % 4);
          const b = 2 + ((stageNum + i) % 5);
          const ans = a * b;
          out.push(qMC(id, 2, `[Stage ${stageNum}] Hasil perkalian ${a} × ${b} adalah ...`, makeOpts(ans, [-2, 2, a, -1]), String(ans), `${a} kelompok berisi ${b} = ${ans}.`));
        } else {
          const a = 40 + ((idx * 4) % 40);
          const b = 15 + ((idx * 3) % 25);
          const ans = a + b;
          out.push(qFB(id, 2, `[Stage ${stageNum}] Hitunglah: ${a} + ${b} = ...`, String(ans), 'Tulis angka', `${a} + ${b} = ${ans}.`));
        }
      } else if (stageNum <= 15) {
        // SEDANG: Perkalian 2–5, pembagian dasar, & waktu/panjang
        if (i === 0) {
          const b = 2 + ((stageNum + i) % 4);
          const qv = 3 + ((stageNum + i * 2) % 6);
          const a = b * qv;
          out.push(qMC(id, 2, `[Stage ${stageNum}] Hasil pembagian ${a} ÷ ${b} adalah ...`, makeOpts(qv, [-1, 1, 2, -2]), String(qv), `Karena ${b} × ${qv} = ${a}.`));
        } else if (i === 1) {
          const jam = 1 + ((stageNum + i) % 4);
          const ans = jam * 60;
          out.push(qMC(id, 2, `[Stage ${stageNum}] ${jam} jam sama dengan ... menit.`, makeOpts(ans, [-30, 30, 60, -10]), String(ans), `1 jam = 60 menit, jadi ${jam} × 60 = ${ans}.`));
        } else {
          const a = 3 + ((stageNum + i) % 5);
          const b = 4 + ((idx) % 6);
          const ans = a * b;
          out.push(qMC(id, 2, `[Stage ${stageNum}] Berapa hasil dari ${a} × ${b}?`, makeOpts(ans, [-3, 3, 5, -2]), String(ans), `${a} × ${b} = ${ans}.`));
        }
      } else {
        // SULIT (Stage 16–19): Soal cerita & operasi campuran kelas 2
        if (i % 2 === 0) {
          const awal = 35 + stageNum * 2 + i * 3;
          const tambah = 12 + i * 4;
          const kurang = 8 + i * 2;
          const ans = awal + tambah - kurang;
          out.push(qMC(id, 3, `[Stage ${stageNum}] Riko punya ${awal} kelereng, diberi ${tambah}, lalu dibagikan ${kurang}. Sisa kelereng adalah ...`, makeOpts(ans, [-4, 2, 5, -2]), String(ans), `${awal} + ${tambah} - ${kurang} = ${ans}.`));
        } else {
          const kotak = 3 + (i % 4);
          const isi = 4 + ((stageNum + i) % 5);
          const ans = kotak * isi;
          out.push(qFB(id, 3, `[Stage ${stageNum}] Ada ${kotak} kotak kue, tiap kotak berisi ${isi} kue. Total kue = ...`, String(ans), 'Tulis angka', `${kotak} × ${isi} = ${ans} kue.`));
        }
      }
    }
    return out;
  }

  // Bank terstruktur per level (Mudah / Sedang / Sulit) untuk 5 mapel lainnya
  function buildFromBank(worldId, stageNum, count, bank) {
    const level = stageNum <= 6 ? 1 : stageNum <= 13 ? 2 : 3;
    const pool = bank[worldId] || [];
    // Ambil index unik tanpa tumpang tindih dengan offset stage yang berbeda
    const offset = [0, 0, 3, 6, 9, 12, 15, 19, 23, 27, 31, 35, 39, 43, 47, 51, 56, 61, 66, 71][stageNum] || 0;
    const out = [];
    for (let i = 0; i < count; i++) {
      const idx = offset + i;
      if (idx < pool.length) {
        const b = pool[idx];
        out.push(Object.assign({}, b, { id: `g2_${worldId}_s${stageNum}_${i}`, level }));
      } else {
        // Fallback unik jika bank habis: beri variasi konteks stage yang jelas berbeda
        const base = pool[idx % pool.length];
        out.push(Object.assign({}, base, {
          id: `g2_${worldId}_s${stageNum}_${i}`,
          level,
          q: `[Tantangan S${stageNum}.${i + 1}] ${base.q}`
        }));
      }
    }
    return out;
  }

  const SUBJECT_POOLS = {
    bahasa_indonesia: [
      // Level 1 (Mudah)
      qMC('bi1', 1, 'Kalimat berita diakhiri dengan tanda ...', ['Titik (.)', 'Tanya (?)', 'Seru (!)', 'Koma (,)'], 'Titik (.)', 'Kalimat berita diakhiri tanda titik.'),
      qMC('bi2', 1, 'Lawan kata "besar" adalah ...', ['Tinggi', 'Kecil', 'Panjang', 'Luas'], 'Kecil', 'Besar berlawanan dengan kecil.'),
      qMC('bi3', 1, 'Lawan kata "siang" adalah ...', ['Pagi', 'Sore', 'Malam', 'Subuh'], 'Malam', 'Siang berlawanan dengan malam.'),
      qMC('bi4', 1, 'Huruf kapital dipakai di awal ...', ['Kata sambung', 'Kalimat', 'Akhir kata', 'Tanda baca'], 'Kalimat', 'Awal kalimat selalu memakai huruf kapital.'),
      qMC('bi5', 1, 'Kata sapaan ketika bertemu guru di pagi hari adalah ...', ['Selamat tidur', 'Selamat pagi, Bu/Pak', 'Pergi sana', 'Diam saja'], 'Selamat pagi, Bu/Pak', 'Sapaan sopan di pagi hari.'),
      qMC('bi6', 1, 'Lawan kata "cepat" adalah ...', ['Laju', 'Lambat', 'Ringan', 'Dekat'], 'Lambat', 'Cepat >< Lambat.'),
      qMC('bi7', 1, 'Sinonim kata "pintar" adalah ...', ['Pandai', 'Malas', 'Pendek', 'Kecil'], 'Pandai', 'Pintar sama artinya dengan pandai.'),
      qMC('bi8', 1, 'Kata tanya untuk menanyakan nama orang adalah ...', ['Siapa', 'Di mana', 'Kapan', 'Berapa'], 'Siapa', 'Siapa dipakai untuk menanyakan orang.'),
      qMC('bi9', 1, 'Tanda tanya (?) digunakan di akhir kalimat ...', ['Berita', 'Perintah', 'Tanya', 'Ajakan'], 'Tanya', 'Kalimat tanya diakhiri tanda tanya.'),
      qMC('bi10', 1, 'Lawan kata "bersih" adalah ...', ['Rapi', 'Kotor', 'Wangi', 'Terang'], 'Kotor', 'Bersih >< Kotor.'),
      qMC('bi11', 1, 'Lawan kata "dingin" adalah ...', ['Sejuk', 'Panas', 'Basah', 'Gelap'], 'Panas', 'Dingin >< Panas.'),
      qMC('bi12', 1, 'Kata sapaan untuk meminta tolong yang sopan diawali kata ...', ['Cepat!', 'Tolong', 'Harus', 'Jangan'], 'Tolong', 'Gunakan kata tolong saat meminta bantuan.'),
      qTF('bi13', 1, 'Nama kota seperti Jakarta diawali huruf kapital.', 'Benar', 'Nama tempat/kota memakai huruf kapital.'),
      qTF('bi14', 1, 'Sinonim adalah lawan kata.', 'Salah', 'Sinonim adalah persamaan makna, lawan kata adalah antonim.'),
      qMC('bi15', 1, 'Hewan yang mengeong adalah ...', ['Anjing', 'Kucing', 'Bebek', 'Sapi'], 'Kucing', 'Kucing berbunyi meong.'),
      // Level 2 (Sedang)
      qMC('bi16', 2, 'Penulisan kalimat yang benar adalah ...', ['rina membaca buku.', 'Rina membaca buku.', 'Rina Membaca Buku', 'rina Membaca buku.'], 'Rina membaca buku.', 'Awal kalimat & nama orang kapital, diakhiri titik.'),
      qMC('bi17', 2, 'Kata tanya untuk menanyakan jumlah adalah ...', ['Siapa', 'Berapa', 'Kapan', 'Di mana'], 'Berapa', 'Berapa menanyakan banyak/jumlah.'),
      qMC('bi18', 2, 'Kalimat "Ayo kita bermain!" termasuk kalimat ...', ['Ajakan', 'Berita', 'Tanya', 'Larangan'], 'Ajakan', 'Kata "Ayo" menandai kalimat ajakan.'),
      qMC('bi19', 2, 'Kalimat "Jangan buang sampah sembarangan!" adalah kalimat ...', ['Ajakan', 'Larangan', 'Tanya', 'Berita'], 'Larangan', 'Kata "Jangan" menandai larangan.'),
      qFB('bi20', 2, 'Lawan kata "senang" adalah ...', 'sedih', 'Tulis 1 kata', 'Senang >< Sedih.'),
      qMC('bi21', 2, 'Sinonim kata "rajin" adalah ...', ['Tekun', 'Malas', 'Lelah', 'Takut'], 'Tekun', 'Rajin bersinonim dengan tekun.'),
      qMC('bi22', 2, 'Kata dasar dari "membaca" adalah ...', ['Baca', 'Maca', 'Aca', 'Bacan'], 'Baca', 'mem- + baca = membaca.'),
      qMC('bi23', 2, 'Kata dasar dari "menulis" adalah ...', ['Nulis', 'Tulis', 'Ulis', 'Tulus'], 'Tulis', 'me- + tulis = menulis.'),
      qMC('bi24', 2, 'Dongeng yang menceritakan hewan disebut ...', ['Fabel', 'Puisi', 'Berita', 'Surat'], 'Fabel', 'Fabel bertokoh hewan.'),
      qMC('bi25', 2, 'Ketika berbuat salah kita mengucapkan ...', ['Terima kasih', 'Maaf', 'Selamat', 'Ayo'], 'Maaf', 'Ucapkan maaf dengan tulus saat salah.'),
      // Level 3 (Sulit)
      qMC('bi26', 3, 'Pesan kebaikan yang ingin disampaikan cerita disebut ...', ['Amanat', 'Judul', 'Sampul', 'Halaman'], 'Amanat', 'Amanat adalah pesan moral.'),
      qMC('bi27', 3, 'Tanda koma (,) digunakan untuk ...', ['Mengakhiri kalimat', 'Memisahkan daftar benda', 'Bertanya', 'Melarang'], 'Memisahkan daftar benda', 'Contoh: buku, pensil, dan penghapus.'),
      qMC('bi28', 3, 'Kalimat tanya yang menanyakan sebab diawali kata ...', ['Mengapa', 'Siapa', 'Di mana', 'Berapa'], 'Mengapa', 'Mengapa menanyakan alasan/sebab.'),
      qMC('bi29', 3, 'Tempat dan waktu dalam sebuah cerita disebut ...', ['Tokoh', 'Latar', 'Amanat', 'Judul'], 'Latar', 'Latar menjelaskan tempat dan waktu.'),
      qFB('bi30', 3, 'Lawan kata "terang" adalah ...', 'gelap', 'Tulis 1 kata', 'Terang >< Gelap.')
    ],
    pancasila: [
      qMC('pk1', 1, 'Lambang sila pertama Pancasila adalah ...', ['Bintang', 'Rantai', 'Pohon beringin', 'Kepala banteng'], 'Bintang', 'Sila ke-1: Ketuhanan Yang Maha Esa.'),
      qMC('pk2', 1, 'Lambang sila kedua Pancasila adalah ...', ['Rantai', 'Bintang', 'Padi dan kapas', 'Pohon beringin'], 'Rantai', 'Sila ke-2: Kemanusiaan yang adil dan beradab.'),
      qMC('pk3', 1, 'Lambang sila ketiga Pancasila adalah ...', ['Pohon beringin', 'Rantai', 'Bintang', 'Kepala banteng'], 'Pohon beringin', 'Sila ke-3: Persatuan Indonesia.'),
      qMC('pk4', 1, 'Lambang sila keempat Pancasila adalah ...', ['Kepala banteng', 'Rantai', 'Pohon beringin', 'Padi dan kapas'], 'Kepala banteng', 'Sila ke-4: Kerakyatan.'),
      qMC('pk5', 1, 'Lambang sila kelima Pancasila adalah ...', ['Padi dan kapas', 'Bintang', 'Rantai', 'Kepala banteng'], 'Padi dan kapas', 'Sila ke-5: Keadilan sosial.'),
      qMC('pk6', 1, 'Jumlah sila dalam Pancasila adalah ...', ['3', '4', '5', '6'], '5', 'Panca berarti lima.'),
      qMC('pk7', 1, 'Contoh aturan di rumah adalah ...', ['Tidur tepat waktu', 'Berteriak di kelas', 'Merusak tanaman', 'Menyontek'], 'Tidur tepat waktu', 'Istirahat teratur menjaga kesehatan.'),
      qMC('pk8', 1, 'Warna bendera Indonesia adalah ...', ['Merah putih', 'Biru putih', 'Kuning merah', 'Hijau putih'], 'Merah putih', 'Sang Saka Merah Putih.'),
      qTF('pk9', 2, 'Menghormati teman yang berbeda agama sesuai Pancasila.', 'Benar', 'Sikap toleransi menjaga kerukunan.'),
      qMC('pk10', 2, 'Bekerja bersama membersihkan kelas disebut ...', ['Gotong royong', 'Egois', 'Bertengkar', 'Malas'], 'Gotong royong', 'Gotong royong membuat pekerjaan ringan.'),
      qMC('pk11', 2, 'Berdiskusi bersama untuk mengambil keputusan disebut ...', ['Musyawarah', 'Memaksa', 'Marah', 'Diam'], 'Musyawarah', 'Musyawarah sesuai sila keempat.'),
      qMC('pk12', 2, 'Contoh kewajiban di sekolah adalah ...', ['Mendengarkan guru', 'Bermain saat ujian', 'Membuang sampah sembarangan', 'Datang terlambat'], 'Mendengarkan guru', 'Siswa wajib memperhatikan pelajaran.'),
      qMC('pk13', 2, 'Mendapat pelajaran di sekolah adalah contoh ... siswa.', ['Hak', 'Hukuman', 'Larangan', 'Beban'], 'Hak', 'Hak adalah sesuatu yang pantas diterima.'),
      qMC('pk14', 3, 'Semboyan "Bhinneka Tunggal Ika" berarti ...', ['Berbeda-beda tetapi tetap satu', 'Sama semua', 'Menang sendiri', 'Berpisah-pisah'], 'Berbeda-beda tetapi tetap satu', 'Keberagaman Indonesia tetap bersatu.'),
      qMC('pk15', 3, 'Sikap adil kepada semua teman sesuai sila ke- ...', ['Satu', 'Dua', 'Tiga', 'Lima'], 'Lima', 'Sila kelima menjunjung keadilan sosial.')
    ],
    ipas: [
      qMC('ip1', 1, 'Bagian tumbuhan yang menyerap air dari tanah adalah ...', ['Akar', 'Daun', 'Bunga', 'Buah'], 'Akar', 'Akar menyerap air & mineral.'),
      qMC('ip2', 1, 'Sumber cahaya utama pada siang hari adalah ...', ['Bulan', 'Matahari', 'Lampu', 'Lilin'], 'Matahari', 'Matahari menerangi bumi di siang hari.'),
      qMC('ip3', 1, 'Alat indra untuk melihat adalah ...', ['Telinga', 'Mata', 'Hidung', 'Lidah'], 'Mata', 'Mata digunakan untuk melihat.'),
      qMC('ip4', 1, 'Alat indra untuk mendengar adalah ...', ['Telinga', 'Mata', 'Kulit', 'Lidah'], 'Telinga', 'Telinga menangkap bunyi.'),
      qMC('ip5', 1, 'Contoh benda cair adalah ...', ['Batu', 'Air', 'Kayu', 'Pensil'], 'Air', 'Air mengikuti bentuk wadahnya.'),
      qMC('ip6', 1, 'Contoh benda padat adalah ...', ['Susu', 'Minyak', 'Meja', 'Sirup'], 'Meja', 'Benda padat bentuknya tetap.'),
      qMC('ip7', 2, 'Hewan pemakan tumbuhan disebut ...', ['Herbivora', 'Karnivora', 'Omnivora', 'Predator'], 'Herbivora', 'Contoh: kambing, sapi, kelinci.'),
      qMC('ip8', 2, 'Air jika didinginkan di freezer akan berubah menjadi ...', ['Uap', 'Es', 'Minyak', 'Pasir'], 'Es', 'Membeku: cair menjadi padat.'),
      qMC('ip9', 2, 'Tanaman membutuhkan air dan ... untuk tumbuh subur.', ['Cahaya matahari', 'Batu besar', 'Plastik', 'Asap'], 'Cahaya matahari', 'Matahari membantu fotosintesis.'),
      qTF('ip10', 2, 'Menjaga kebersihan lingkungan mencegah penyakit.', 'Benar', 'Lingkungan bersih membuat tubuh sehat.'),
      qMC('ip11', 3, 'Uap air di langit yang berkumpul membentuk ...', ['Awan', 'Batu', 'Akar', 'Garam'], 'Awan', 'Awan mendung akan turun sebagai hujan.'),
      qMC('ip12', 3, 'Magnet dapat menarik benda berbahan ...', ['Kayu', 'Plastik', 'Besi', 'Kertas'], 'Besi', 'Besi bersifat magnetis.'),
      qMC('ip13', 3, 'Hewan pemakan daging disebut ...', ['Herbivora', 'Karnivora', 'Omnivora', 'Tumbuhan'], 'Karnivora', 'Contoh: singa dan elang.'),
      qMC('ip14', 3, 'Udara di dalam balon adalah contoh benda ...', ['Padat', 'Cair', 'Gas', 'Keras'], 'Gas', 'Gas mengisi ruang wadahnya.')
    ],
    agama: [
      qMC('ag1', 1, 'Sebelum makan sebaiknya kita membaca ...', ['Doa', 'Komik', 'Berita', 'Iklan'], 'Doa', 'Berdoa sebagai ungkapan rasa syukur.'),
      qMC('ag2', 1, 'Berkata apa adanya dan tidak berbohong disebut ...', ['Jujur', 'Sombong', 'Malas', 'Marah'], 'Jujur', 'Kejujuran adalah akhlak mulia.'),
      qMC('ag3', 1, 'Kepada orang tua kita harus bersikap ...', ['Hormat dan patuh', 'Kasar', 'Membentak', 'Acuh'], 'Hormat dan patuh', 'Berbakti kepada orang tua sangat terpuji.'),
      qTF('ag4', 1, 'Membuang sampah pada tempatnya menjaga kebersihan.', 'Benar', 'Kebersihan adalah perbuatan terpuji.'),
      qMC('ag5', 2, 'Menolong teman yang terjatuh termasuk perbuatan ...', ['Baik/mulia', 'Buruk', 'Sombong', 'Egois'], 'Baik/mulia', 'Membantu sesama mendatangkan kebaikan.'),
      qMC('ag6', 2, 'Saat menerima hadiah, kita mengucapkan ...', ['Terima kasih', 'Pergi sana', 'Biarin', 'Lupa'], 'Terima kasih', 'Ungkapan syukur dan sopan.'),
      qMC('ag7', 2, 'Sikap tidak membanggakan diri disebut ...', ['Rendah hati', 'Sombong', 'Iri', 'Pelit'], 'Rendah hati', 'Rendah hati disukai banyak orang.'),
      qMC('ag8', 3, 'Menjaga titipan teman dengan baik disebut ...', ['Amanah', 'Curang', 'Bohong', 'Malas'], 'Amanah', 'Amanah artinya dapat dipercaya.'),
      qMC('ag9', 3, 'Memaafkan kesalahan teman berarti memiliki hati yang ...', ['Pemaaf', 'Dendam', 'Keras', 'Marah'], 'Pemaaf', 'Pemaaf membawa kedamaian.'),
      qMC('ag10', 3, 'Tidak mudah marah saat kesulitan disebut ...', ['Sabar', 'Gelisah', 'Pelit', 'Sombong'], 'Sabar', 'Kesabaran adalah akhlak terpuji.')
    ],
    bahasa_inggris: [
      qMC('en1', 1, 'What color is the sky?', ['Red', 'Blue', 'Green', 'Black'], 'Blue', 'Blue = biru.'),
      qMC('en2', 1, '"Apple" in Indonesian is ...', ['Jeruk', 'Apel', 'Pisang', 'Mangga'], 'Apel', 'Apple = apel.'),
      qMC('en3', 1, '"Good morning" means ...', ['Selamat pagi', 'Selamat malam', 'Selamat tidur', 'Terima kasih'], 'Selamat pagi', 'Morning = pagi.'),
      qMC('en4', 1, '"Cat" in Indonesian is ...', ['Anjing', 'Kucing', 'Burung', 'Ikan'], 'Kucing', 'Cat = kucing.'),
      qMC('en5', 1, 'How do you say "lima" in English?', ['Four', 'Five', 'Six', 'Seven'], 'Five', 'Five = 5.'),
      qMC('en6', 1, '"Red" in Indonesian is ...', ['Merah', 'Kuning', 'Putih', 'Hijau'], 'Merah', 'Red = merah.'),
      qMC('en7', 2, '"Book" means ...', ['Pensil', 'Buku', 'Tas', 'Meja'], 'Buku', 'Book = buku.'),
      qMC('en8', 2, '"Thank you" means ...', ['Maaf', 'Terima kasih', 'Permisi', 'Halo'], 'Terima kasih', 'Thank you = terima kasih.'),
      qMC('en9', 2, 'Ten + five = ...', ['Fourteen', 'Fifteen', 'Sixteen', 'Twelve'], 'Fifteen', '10 + 5 = 15 (Fifteen).'),
      qMC('en10', 2, '"Fish" lives in the ...', ['Sky', 'Water', 'Tree', 'House'], 'Water', 'Ikan hidup di air (water).'),
      qMC('en11', 3, '"Mother" means ...', ['Ayah', 'Ibu', 'Kakak', 'Adik'], 'Ibu', 'Mother = ibu.'),
      qMC('en12', 3, '"Teacher" works at ...', ['School', 'Kitchen', 'Garden', 'Bedroom'], 'School', 'Guru bekerja di sekolah (school).'),
      qMC('en13', 3, 'Opposite of "happy" is ...', ['Sad', 'Big', 'Fast', 'Tall'], 'Sad', 'Happy (senang) >< Sad (sedih).'),
      qMC('en14', 3, '"I drink water" means ...', ['Saya makan roti', 'Saya minum air', 'Saya tidur', 'Saya belajar'], 'Saya minum air', 'Drink = minum, water = air.')
    ]
  };

  function getStage20(worldId) {
    if (worldId === 'matematika') return genMathG2(19, 15).map((x, i) => Object.assign({}, x, { id: `g2_m_s20_${i}`, q: x.q.replace('[Stage 19]', '[Ujian]') }));
    const pool = SUBJECT_POOLS[worldId] || SUBJECT_POOLS.bahasa_indonesia;
    const out = [];
    for (let i = 0; i < 15; i++) {
      const b = pool[pool.length - 1 - (i % pool.length)];
      out.push(Object.assign({}, b, { id: `g2_${worldId}_s20_${i}`, level: 3, q: `[Ujian ${i + 1}] ${b.q}` }));
    }
    return out;
  }

  function getQuestionsForStage(worldId, stageNum) {
    if (stageNum === 20) return getStage20(worldId);
    const count = stageNum <= 5 ? 3 : stageNum <= 15 ? 4 : 5;
    if (worldId === 'matematika') return genMathG2(stageNum, count);
    return buildFromBank(worldId, stageNum, count, SUBJECT_POOLS);
  }

  window.NegeriQuestions = { BANK: SUBJECT_POOLS, getQuestionsForStage };
})();

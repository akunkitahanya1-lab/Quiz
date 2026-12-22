/* Bank Soal Kelas 4 SD/MI (Kurikulum Merdeka Fase B) — Unik & Progresif (Mudah -> Sedang -> Sulit) di Setiap Stage */
(function () {
  const qMC = (id, level, q, options, answer, explain) => ({ id, level, type: 'multiple_choice', q, options, answer, explain });
  const qTF = (id, level, q, answer, explain) => ({ id, level, type: 'true_false', q, options: ['Benar', 'Salah'], answer, explain });
  const qFB = (id, level, q, answer, placeholder, explain) => ({ id, level, type: 'fill_blank', q, answer, placeholder, explain });

  function makeOpts(ans, deltas) {
    const set = new Set([String(ans)]);
    for (const d of deltas) {
      const v = Number(ans) + d;
      if (v >= 0 && set.size < 4) set.add(String(v));
    }
    let extra = 1;
    while (set.size < 4) {
      set.add(String(Number(ans) + extra * 4));
      extra++;
    }
    return Array.from(set).sort((a, b) => Number(a) - Number(b));
  }

  function gcd(a, b) {
    let x = Math.abs(a), y = Math.abs(b);
    while (y) { const t = y; y = x % y; x = t; }
    return x;
  }

  function lcm(a, b) {
    return (a * b) / gcd(a, b);
  }

  function genMathG4(stageNum, count) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const id = `g4_m_s${stageNum}_${i}`;
      const idx = (stageNum - 1) * 5 + i;
      if (stageNum <= 6) {
        // LEVEL 1 (MUDAH): Bilangan cacah hingga 10.000 & penjumlahan/pengurangan ribuan
        if (i % 3 === 0) {
          const a = 1250 + idx * 115;
          const b = 640 + idx * 45;
          const ans = a + b;
          out.push(qMC(id, 1, `[Stage ${stageNum}] Hasil dari ${a} + ${b} adalah ...`, makeOpts(ans, [-100, 100, 200, -10]), String(ans), `${a} + ${b} = ${ans}.`));
        } else if (i % 3 === 1) {
          const a = 4800 + idx * 130;
          const b = 1250 + idx * 60;
          const ans = a - b;
          out.push(qMC(id, 1, `[Stage ${stageNum}] Hasil dari ${a} - ${b} adalah ...`, makeOpts(ans, [-100, 100, 50, -50]), String(ans), `${a} - ${b} = ${ans}.`));
        } else {
          const ribu = 2 + (idx % 7);
          const ratus = 1 + ((idx * 3) % 8);
          const puluh = (idx * 2) % 9;
          const sat = 1 + (idx % 8);
          const num = ribu * 1000 + ratus * 100 + puluh * 10 + sat;
          out.push(qMC(id, 1, `[Stage ${stageNum}] Nilai tempat angka ${ratus} pada bilangan ${num} adalah ...`, ['Ribuan', 'Ratusan', 'Puluhan', 'Satuan'], 'Ratusan', `Pada bilangan ${num}, angka ${ratus} menempati nilai ratusan.`));
        }
      } else if (stageNum <= 13) {
        // LEVEL 2 (SEDANG): Perkalian, pembagian, kelipatan, faktor, KPK/FPB sederhana
        if (i % 4 === 0) {
          const a = 14 + (idx % 16);
          const b = 6 + (idx % 7);
          const ans = a * b;
          out.push(qMC(id, 2, `[Stage ${stageNum}] Hasil dari ${a} × ${b} adalah ...`, makeOpts(ans, [-b, b, 10, -10]), String(ans), `${a} × ${b} = ${ans}.`));
        } else if (i % 4 === 1) {
          const b = 4 + (idx % 8);
          const q = 12 + (idx % 15);
          const a = b * q;
          out.push(qMC(id, 2, `[Stage ${stageNum}] Hasil dari ${a} ÷ ${b} adalah ...`, makeOpts(q, [-2, 2, 4, -1]), String(q), `${a} ÷ ${b} = ${q}.`));
        } else if (i % 4 === 2) {
          const a = 4 + (idx % 5) * 2;
          const b = 6 + (idx % 4) * 3;
          const ans = lcm(a, b);
          out.push(qMC(id, 2, `[Stage ${stageNum}] KPK dari ${a} dan ${b} adalah ...`, makeOpts(ans, [-a, b, a, -2]), String(ans), `Kelipatan persekutuan terkecil dari ${a} dan ${b} adalah ${ans}.`));
        } else {
          const p = 10 + (idx % 9);
          const l = 5 + (idx % 6);
          const ans = 2 * (p + l);
          out.push(qMC(id, 2, `[Stage ${stageNum}] Keliling persegi panjang dengan panjang ${p} cm dan lebar ${l} cm adalah ... cm`, makeOpts(ans, [-4, 4, -2, 6]), String(ans), `K = 2 × (${p} + ${l}) = ${ans} cm.`));
        }
      } else {
        // LEVEL 3 (SULIT): Operasi campuran, FPB, luas, pecahan senilai & sudut
        if (i % 4 === 0) {
          const a = 12 + (idx % 11);
          const b = 5 + (idx % 6);
          const c = 15 + (idx % 20);
          const ans = a * b + c;
          out.push(qMC(id, 3, `[Stage ${stageNum}] Hasil dari (${a} × ${b}) + ${c} adalah ...`, makeOpts(ans, [-5, 5, 10, -10]), String(ans), `(${a} × ${b}) + ${c} = ${a * b} + ${c} = ${ans}.`));
        } else if (i % 4 === 1) {
          const s = 7 + (idx % 12);
          const ans = s * s;
          out.push(qMC(id, 3, `[Stage ${stageNum}] Luas persegi dengan sisi ${s} cm adalah ... cm²`, makeOpts(ans, [-s, s, 8, -4]), String(ans), `L = sisi × sisi = ${s} × ${s} = ${ans} cm².`));
        } else if (i % 4 === 2) {
          const k = 2 + (idx % 4);
          const base = 1 + (idx % 3);
          const denom = base + 2 + (idx % 2);
          const num2 = base * k;
          const den2 = denom * k;
          out.push(qMC(id, 3, `[Stage ${stageNum}] Pecahan yang senilai dengan ${base}/${denom} adalah ...`, [`${num2}/${den2}`, `${num2 + 1}/${den2}`, `${base + 1}/${denom + 1}`, `${num2}/${den2 + 1}`], `${num2}/${den2}`, `Kalikan pembilang dan penyebut dengan ${k}: ${base}×${k}/${denom}×${k} = ${num2}/${den2}.`));
        } else {
          const deg = [25, 35, 45, 55, 65, 75, 90, 100, 110, 120, 130, 140, 150, 160, 30, 60, 80, 135][idx % 18];
          const kind = deg < 90 ? 'Lancip' : deg === 90 ? 'Siku-siku' : 'Tumpul';
          out.push(qMC(id, 3, `[Stage ${stageNum}] Sudut sebesar ${deg}° termasuk jenis sudut ...`, ['Lancip', 'Siku-siku', 'Tumpul', 'Lurus'], kind, `Sudut ${deg}° adalah sudut ${kind.toLowerCase()}.`));
        }
      }
    }
    return out;
  }

  const BASE_BANKS = {
    bahasa_indonesia: [
      qMC('bi1', 1, 'Gagasan utama yang menjadi inti sebuah paragraf disebut ...', ['Gagasan pokok', 'Kalimat tanya', 'Tanda baca', 'Judul buku'], 'Gagasan pokok', 'Gagasan pokok adalah ide utama sebuah paragraf.'),
      qMC('bi2', 1, 'Kalimat yang membutuhkan objek disebut kalimat ...', ['Transitif', 'Intransitif', 'Perintah', 'Seru'], 'Transitif', 'Kalimat transitif selalu memiliki objek (S-P-O).'),
      qMC('bi3', 1, 'Kalimat "Adik tertidur pulas" termasuk kalimat ...', ['Intransitif', 'Transitif', 'Tanya', 'Larangan'], 'Intransitif', 'Kata kerja "tertidur" tidak membutuhkan objek.'),
      qMC('bi4', 1, 'Manakah penulisan kata baku yang benar?', ['Apotek', 'Apotik', 'Resiko', 'Kwalitas'], 'Apotek', 'Bentuk baku sesuai KBBI adalah "apotek".'),
      qMC('bi5', 1, 'Tanda baca yang tepat di akhir kalimat tanya adalah ...', ['Tanda tanya (?)', 'Tanda seru (!)', 'Titik (.)', 'Koma (,)'], 'Tanda tanya (?)', 'Kalimat tanya diakhiri tanda tanya (?).'),
      qMC('bi6', 1, 'Kata "berjalan" mendapat awalan ...', ['ber-', 'me-', 'di-', 'pe-'], 'ber-', 'Imbuhan pada "berjalan" adalah awalan ber-.'),
      qMC('bi7', 2, 'Kalimat "Angin berbisik lembut di telingaku" menggunakan majas ...', ['Personifikasi', 'Hiperbola', 'Metafora', 'Ironi'], 'Personifikasi', 'Personifikasi memberi sifat manusia pada benda mati.'),
      qMC('bi8', 2, 'Lawan kata (antonim) dari "hemat" adalah ...', ['Boros', 'Irit', 'Rajin', 'Cermat'], 'Boros', 'Antonim hemat adalah boros.'),
      qMC('bi9', 2, 'Teks yang berisi langkah-langkah membuat sesuatu disebut teks ...', ['Prosedur', 'Dongeng', 'Puisi', 'Berita'], 'Prosedur', 'Teks prosedur menjelaskan urutan langkah secara runtut.'),
      qMC('bi10', 2, 'Kata baku dari "aktifitas" adalah ...', ['Aktivitas', 'Aktiviti', 'Aktifis', 'Aktip'], 'Aktivitas', 'Penulisan baku sesuai KBBI adalah "aktivitas".'),
      qMC('bi11', 2, 'Imbuhan "me-" pada kata "sapu" yang benar adalah ...', ['Menyapu', 'Mensapu', 'Mesapu', 'Mempapu'], 'Menyapu', 'Huruf awal s luluh saat mendapat awalan me- menjadi menyapu.'),
      qMC('bi12', 2, 'Persamaan kata (sinonim) dari "pandai" adalah ...', ['Cerdas', 'Malas', 'Lambat', 'Lemah'], 'Cerdas', 'Pandai memiliki makna sama dengan cerdas.'),
      qMC('bi13', 3, 'Paragraf yang kalimat utamanya terletak di awal paragraf disebut paragraf ...', ['Deduktif', 'Induktif', 'Campuran', 'Naratif'], 'Deduktif', 'Paragraf deduktif memiliki ide pokok di awal.'),
      qMC('bi14', 3, 'Tanda baca untuk mengapit kalimat langsung dalam dialog adalah ...', ['Tanda petik ("...")', 'Tanda kurung (...)', 'Tanda hubung (-)', 'Titik dua (:)'], 'Tanda petik ("...")', 'Kalimat langsung ditulis di dalam tanda petik.'),
      qMC('bi15', 3, 'Kata berimbuhan "di-" yang berfungsi sebagai kata depan (dipisah) adalah ...', ['di sekolah', 'dimakan', 'dibaca', 'ditulis'], 'di sekolah', '"di" penunjuk tempat ditulis terpisah dari kata berikutnya.'),
      qMC('bi16', 3, 'Manakah yang termasuk kalimat efektif?', ['Miya pergi ke perpustakaan.', 'Miya pergi ke menuju perpustakaan.', 'Para siswa-siswa berbaris rapi.', 'Banyak orang-orang datang.'], 'Miya pergi ke perpustakaan.', 'Kalimat efektif tidak boros kata dan mudah dipahami.'),
      qTF('bi17', 2, 'Kata "nasihat" merupakan penulisan baku dalam bahasa Indonesia.', 'Benar', 'Bentuk bakunya adalah nasihat, bukan nasehat.'),
      qTF('bi18', 3, 'Kalimat "Ibu membeli sayur di pasar" termasuk kalimat intransitif.', 'Salah', 'Kalimat tersebut memiliki objek "sayur", jadi termasuk transitif.')
    ],
    pancasila: [
      qMC('pc1', 1, 'Lambang sila pertama Pancasila adalah ...', ['Bintang', 'Rantai', 'Pohon beringin', 'Kepala banteng'], 'Bintang', 'Sila pertama dilambangkan oleh bintang emas.'),
      qMC('pc2', 1, 'Sikap saling menghormati teman yang berbeda agama mencerminkan sila ...', ['Pertama', 'Kedua', 'Ketiga', 'Kelima'], 'Pertama', 'Toleransi beragama sesuai Ketuhanan Yang Maha Esa.'),
      qMC('pc3', 1, 'Semboyan negara Indonesia adalah ...', ['Bhinneka Tunggal Ika', 'Tut Wuri Handayani', 'Bersatu Kita Teguh', 'Garuda Jaya'], 'Bhinneka Tunggal Ika', 'Artinya berbeda-beda tetapi tetap satu jua.'),
      qMC('pc4', 1, 'Segala sesuatu yang wajib kita lakukan disebut ...', ['Kewajiban', 'Hak', 'Hadiah', 'Aturan'], 'Kewajiban', 'Kewajiban harus dilaksanakan dengan tanggung jawab.'),
      qMC('pc5', 1, 'Mendapat pelajaran di sekolah adalah contoh ... siswa.', ['Hak', 'Kewajiban', 'Hukuman', 'Tugas'], 'Hak', 'Siswa berhak memperoleh pendidikan di sekolah.'),
      qMC('pc6', 1, 'Membersihkan kelas bersama-sama disebut ...', ['Gotong royong', 'Persaingan', 'Pertengkaran', 'Pemisahan'], 'Gotong royong', 'Gotong royong meringankan pekerjaan bersama.'),
      qMC('pc7', 2, 'Lambang sila keempat Pancasila adalah ...', ['Kepala banteng', 'Padi dan kapas', 'Rantai', 'Bintang'], 'Kepala banteng', 'Kepala banteng melambangkan musyawarah.'),
      qMC('pc8', 2, 'Keputusan bersama dalam rapat kelas sebaiknya diambil melalui ...', ['Musyawarah mufakat', 'Kehendak sendiri', 'Pertengkaran', 'Undian bebas'], 'Musyawarah mufakat', 'Musyawarah mengutamakan kesepakatan bersama.'),
      qMC('pc9', 2, 'Aturan tidak tertulis yang berlaku di masyarakat karena sopan santun disebut norma ...', ['Kesopanan', 'Hukum', 'Lalu lintas', 'Tertulis'], 'Kesopanan', 'Norma kesopanan mengatur tata krama bergaul.'),
      qMC('pc10', 2, 'Lambang sila kelima Pancasila adalah ...', ['Padi dan kapas', 'Pohon beringin', 'Bintang', 'Rantai'], 'Padi dan kapas', 'Padi dan kapas melambangkan keadilan sosial.'),
      qMC('pc11', 2, 'Tari Saman berasal dari provinsi ...', ['Aceh', 'Bali', 'Papua', 'Jawa Barat'], 'Aceh', 'Tari Saman adalah tarian tradisional khas Aceh.'),
      qMC('pc12', 2, 'Rumah adat Tongkonan berasal dari suku Toraja di provinsi ...', ['Sulawesi Selatan', 'Sumatera Utara', 'Kalimantan Timur', 'Maluku'], 'Sulawesi Selatan', 'Tongkonan berada di Toraja, Sulawesi Selatan.'),
      qMC('pc13', 3, 'Peraturan yang dibuat oleh pemerintah dan memiliki sanksi tegas disebut norma ...', ['Hukum', 'Kesopanan', 'Adat', 'Kebiasaan'], 'Hukum', 'Norma hukum bersifat mengikat dengan sanksi tegas.'),
      qMC('pc14', 3, 'Menghargai pendapat teman saat diskusi kelompok merupakan pengamalan sila ke-...', ['4', '1', '2', '3'], '4', 'Musyawarah dan menghargai pendapat sesuai sila keempat.'),
      qMC('pc15', 3, 'Hak dan kewajiban harus dijalankan secara ...', ['Seimbang', 'Terpisah', 'Bergantian setahun sekali', 'Sesuka hati'], 'Seimbang', 'Keseimbangan hak dan kewajiban menjaga ketertiban.'),
      qMC('pc16', 3, 'Sikap adil kepada semua teman tanpa membeda-bedakan sesuai dengan sila ...', ['Keadilan Sosial', 'Persatuan Indonesia', 'Ketuhanan', 'Kerakyatan'], 'Keadilan Sosial', 'Sila kelima menuntut sikap adil bagi semua.'),
      qTF('pc17', 2, 'Melaksanakan kewajiban terlebih dahulu sebelum menuntut hak adalah sikap terpuji.', 'Benar', 'Kewajiban dan hak berjalan seimbang.'),
      qTF('pc18', 3, 'Mengejek logat bahasa daerah teman sesuai dengan semangat Bhinneka Tunggal Ika.', 'Salah', 'Mengejek perbedaan bertentangan dengan persatuan.')
    ],
    ipas: [
      qMC('ip1', 1, 'Proses tumbuhan membuat makanan sendiri dengan bantuan cahaya matahari disebut ...', ['Fotosintesis', 'Respirasi', 'Penguapan', 'Peleburan'], 'Fotosintesis', 'Fotosintesis terjadi terutama pada daun hijau.'),
      qMC('ip2', 1, 'Bagian tumbuhan yang berfungsi menyerap air dan mineral dari tanah adalah ...', ['Akar', 'Daun', 'Bunga', 'Buah'], 'Akar', 'Akar menyerap air dan mengokohkan tumbuhan.'),
      qMC('ip3', 1, 'Perubahan wujud benda dari cair menjadi padat disebut ...', ['Membeku', 'Mencair', 'Menguap', 'Menyublim'], 'Membeku', 'Air menjadi es adalah contoh membeku.'),
      qMC('ip4', 1, 'Gaya yang menyebabkan benda jatuh selalu menuju permukaan bumi adalah gaya ...', ['Gravitasi', 'Gesek', 'Magnet', 'Otot'], 'Gravitasi', 'Gravitasi bumi menarik benda ke pusat bumi.'),
      qMC('ip5', 1, 'Hewan yang hanya memakan tumbuhan disebut ...', ['Herbivora', 'Karnivora', 'Omnivora', 'Insektivora'], 'Herbivora', 'Sapi dan kelinci termasuk herbivora.'),
      qMC('ip6', 1, 'Alat yang dapat menarik benda berbahan besi adalah ...', ['Magnet', 'Kaca', 'Plastik', 'Kayu'], 'Magnet', 'Magnet memiliki kutub utara dan selatan.'),
      qMC('ip7', 2, 'Perubahan wujud dari gas menjadi cair disebut ...', ['Mengembun', 'Menguap', 'Membeku', 'Mengkristal'], 'Mengembun', 'Titik air di luar gelas es adalah hasil pengembunan.'),
      qMC('ip8', 2, 'Setrika listrik mengubah energi listrik menjadi energi ...', ['Panas', 'Gerak', 'Bunyi', 'Cahaya'], 'Panas', 'Setrika menghasilkan panas untuk merapikan pakaian.'),
      qMC('ip9', 2, 'Gaya yang timbul ketika dua permukaan benda saling bersentuhan disebut gaya ...', ['Gesek', 'Pegas', 'Gravitasi', 'Listrik'], 'Gesek', 'Gaya gesek membantu kita berjalan tanpa terpeleset.'),
      qMC('ip10', 2, 'Pada kipas angin, energi listrik berubah menjadi energi ...', ['Gerak', 'Panas', 'Kimia', 'Cahaya'], 'Gerak', 'Motor kipas memutar baling-baling.'),
      qMC('ip11', 2, 'Kapur barus yang lama-kelamaan mengecil mengalami peristiwa ...', ['Menyublim', 'Mencair', 'Membeku', 'Mengembun'], 'Menyublim', 'Padat menjadi gas disebut menyublim.'),
      qMC('ip12', 2, 'Zat hijau daun yang membantu fotosintesis disebut ...', ['Klorofil', 'Stomata', 'Xilem', 'Floem'], 'Klorofil', 'Klorofil menyerap cahaya matahari.'),
      qMC('ip13', 3, 'Dalam rantai makanan "Padi → Tikus → Ular → Elang", peran ular adalah ...', ['Konsumen II', 'Produsen', 'Konsumen I', 'Pengurai'], 'Konsumen II', 'Ular memakan tikus (konsumen I).'),
      qMC('ip14', 3, 'Bagian tumbuhan tempat terjadinya pertukaran gas (CO2 dan O2) pada daun adalah ...', ['Stomata', 'Akar serabut', 'Batang', 'Kelopak'], 'Stomata', 'Stomata adalah pori kecil di permukaan daun.'),
      qMC('ip15', 3, 'Dua kutub magnet yang senama (Utara dengan Utara) jika didekatkan akan ...', ['Tolak-menolak', 'Tarik-menarik', 'Menyatu', 'Hilang'], 'Tolak-menolak', 'Kutub senama tolak-menolak, berbeda nama tarik-menarik.'),
      qMC('ip16', 3, 'Kipas angin, blender, dan mesin cuci memanfaatkan perubahan energi listrik menjadi ...', ['Energi gerak', 'Energi panas', 'Energi bunyi', 'Energi cahaya'], 'Energi gerak', 'Ketiganya menggunakan motor listrik untuk bergerak.'),
      qTF('ip17', 2, 'Fotosintesis menghasilkan oksigen yang dibutuhkan makhluk hidup.', 'Benar', 'Tumbuhan melepaskan oksigen saat berfotosintesis.'),
      qTF('ip18', 3, 'Air mendidih berubah menjadi uap disebut peristiwa mencair.', 'Salah', 'Perubahan cair menjadi gas disebut menguap.')
    ],
    agama: [
      qMC('ag1', 1, 'Berkata jujur berarti menyampaikan sesuatu sesuai dengan ...', ['Kenyataan', 'Keinginan', 'Khayalan', 'Tebakan'], 'Kenyataan', 'Jujur berarti berkata dan bertindak benar.'),
      qMC('ag2', 1, 'Menjaga titipan teman dengan baik disebut sikap ...', ['Amanah', 'Sombong', 'Iri', 'Malas'], 'Amanah', 'Amanah artinya dapat dipercaya.'),
      qMC('ag3', 1, 'Menghormati orang tua dan guru adalah akhlak ...', ['Terpuji', 'Tercela', 'Biasa saja', 'Tidak perlu'], 'Terpuji', 'Berbakti kepada orang tua dan guru wajib dibiasakan.'),
      qMC('ag4', 1, 'Rasa terima kasih atas segala nikmat Tuhan disebut ...', ['Syukur', 'Kikir', 'Riya', 'Marah'], 'Syukur', 'Bersyukur membuat hati tenang dan bahagia.'),
      qMC('ag5', 1, 'Saling menghargai perbedaan keyakinan disebut ...', ['Toleransi', 'Egois', 'Acuh', 'Sombong'], 'Toleransi', 'Toleransi menciptakan kerukunan.'),
      qMC('ag6', 1, 'Ketika melihat teman terjatuh di halaman, sikap kita adalah ...', ['Menolongnya', 'Menertawakan', 'Meninggalkan', 'Memarahi'], 'Menolongnya', 'Tolong-menolong dalam kebaikan adalah perbuatan mulia.'),
      qMC('ag7', 2, 'Meminta maaf saat berbuat salah menunjukkan sikap ...', ['Rendah hati', 'Sombong', 'Penakut', 'Pemarah'], 'Rendah hati', 'Mengakui kesalahan dan meminta maaf adalah sifat mulia.'),
      qMC('ag8', 2, 'Mengerjakan PR tanpa mencontek melatih sifat ...', ['Mandiri dan jujur', 'Malas', 'Curang', 'Ragu'], 'Mandiri dan jujur', 'Usaha sendiri membuat ilmu berkah.'),
      qMC('ag9', 2, 'Menjaga kebersihan sekolah merupakan bentuk rasa syukur dan ...', ['Tanggung jawab', 'Paksaan', 'Kebetulan', 'Kesombongan'], 'Tanggung jawab', 'Setiap warga sekolah wajib menjaga kebersihan.'),
      qMC('ag10', 2, 'Tidak membeda-bedakan teman saat bermain menjaga ...', ['Persaudaraan', 'Permusuhan', 'Jarak', 'Pertengkaran'], 'Persaudaraan', 'Kerukunan membuat lingkungan nyaman.'),
      qMC('ag11', 2, 'Menyisihkan sebagian uang jajan untuk membantu korban bencana adalah contoh ...', ['Peduli sosial', 'Kikir', 'Boros', 'Egois'], 'Peduli sosial', 'Berbagi meringankan beban sesama.'),
      qMC('ag12', 2, 'Menepati janji yang sudah dibuat kepada teman adalah tanda orang yang ...', ['Dapat dipercaya', 'Pembohong', 'Egois', 'Ceroboh'], 'Dapat dipercaya', 'Orang amanah selalu menepati janji.'),
      qMC('ag13', 3, 'Memaafkan kesalahan teman sebelum ia meminta maaf menunjukkan kelapangan ...', ['Hati', 'Tangan', 'Langkah', 'Suara'], 'Hati', 'Sifat pemaaf mempererat persahabatan.'),
      qMC('ag14', 3, 'Membantu orang tua tanpa diminta adalah bentuk ...', ['Inisiatif berbakti', 'Pamer', 'Terpaksa', 'Kelalaian'], 'Inisiatif berbakti', 'Berbakti bisa dimulai dari hal kecil di rumah.'),
      qMC('ag15', 3, 'Jika terjadi perbedaan pendapat, sikap yang mencerminkan akhlak mulia adalah ...', ['Mendengarkan dengan sabar', 'Memotong pembicaraan', 'Marah-marah', 'Memaksakan kehendak'], 'Mendengarkan dengan sabar', 'Sabar dan menghargai menjaga kerukunan.'),
      qMC('ag16', 3, 'Menjaga kelestarian pohon dan air merupakan wujud syukur kepada ...', ['Tuhan Yang Maha Esa', 'Diri sendiri', 'Mesin', 'Waktu'], 'Tuhan Yang Maha Esa', 'Alam semesta adalah titipan yang harus dijaga.'),
      qTF('ag17', 2, 'Bersyukur dapat dilakukan dengan ucapan sekaligus perbuatan baik.', 'Benar', 'Syukur diwujudkan dengan hati, lisan, dan tindakan.'),
      qTF('ag18', 3, 'Mengingkari janji tidak merugikan kepercayaan orang lain.', 'Salah', 'Ingkar janji merusak kepercayaan.')
    ],
    bahasa_inggris: [
      qMC('en1', 1, 'She ... to school every morning.', ['goes', 'go', 'going', 'gone'], 'goes', 'Subjek She pada Present Simple memakai goes.'),
      qMC('en2', 1, 'It is 07:30. In English, it is ...', ['half past seven', 'seven o’clock', 'half past eight', 'quarter to seven'], 'half past seven', '07:30 dibaca half past seven.'),
      qMC('en3', 1, 'The book is ... the table (di atas meja).', ['on', 'under', 'behind', 'in'], 'on', '"on" berarti di atas permukaan.'),
      qMC('en4', 1, 'Two hundred and fifty in numbers is ...', ['250', '205', '215', '520'], '250', 'Two hundred (200) + fifty (50) = 250.'),
      qMC('en5', 1, 'We cook food in the ...', ['kitchen', 'bedroom', 'bathroom', 'garage'], 'kitchen', 'Kitchen adalah dapur.'),
      qMC('en6', 1, 'A bird ... fly in the sky.', ['can', 'cannot', 'is', 'does'], 'can', 'Burung bisa terbang: A bird can fly.'),
      qMC('en7', 2, 'The cat is hiding ... the sofa (di belakang sofa).', ['behind', 'on', 'between', 'under'], 'behind', '"behind" berarti di belakang.'),
      qMC('en8', 2, 'My brother and I ... football every Sunday.', ['play', 'plays', 'playing', 'played'], 'play', 'Subjek jamak (My brother and I) memakai verb dasar play.'),
      qMC('en9', 2, 'It is raining outside. You should bring an ...', ['umbrella', 'ice cream', 'pillow', 'eraser'], 'umbrella', 'Saat hujan kita membawa payung (umbrella).'),
      qMC('en10', 2, '08:15 in English is ...', ['a quarter past eight', 'a quarter to eight', 'half past eight', 'eight thirty'], 'a quarter past eight', 'Lewat 15 menit adalah a quarter past.'),
      qMC('en11', 2, 'Five hundred plus three hundred equals ...', ['eight hundred', 'seven hundred', 'nine hundred', 'six hundred'], 'eight hundred', '500 + 300 = 800 (eight hundred).'),
      qMC('en12', 2, 'The bank is ... the school and the library (di antara).', ['between', 'under', 'above', 'inside'], 'between', '"between" berarti di antara dua benda.'),
      qMC('en13', 3, 'Does Miya ... his homework after dinner?', ['do', 'does', 'did', 'doing'], 'do', 'Setelah kata bantu "Does", kata kerja kembali ke bentuk dasar "do".'),
      qMC('en14', 3, 'Fish ... live without water.', ["can't", 'can', 'are', 'do'], "can't", 'Ikan tidak dapat hidup tanpa air.'),
      qMC('en15', 3, '09:45 in English is ...', ['a quarter to ten', 'a quarter past nine', 'half past nine', 'ten o’clock'], 'a quarter to ten', 'Kurang 15 menit menuju jam 10 = a quarter to ten.'),
      qMC('en16', 3, 'She usually ... breakfast at 6:30 a.m.', ['has', 'have', 'having', 'had'], 'has', 'Subjek She memakai has breakfast.'),
      qTF('en17', 2, '"Nine hundred" means 900.', 'Benar', 'Nine hundred = 900.'),
      qTF('en18', 3, '"He go to the library every day" is grammatically correct.', 'Salah', 'Untuk He, kata kerja harus ditambah -es menjadi "goes".')
    ]
  };

  function getQuestionsForStage(worldId, stageNum) {
    if (stageNum === 20) {
      if (worldId === 'matematika') {
        return genMathG4(19, 15).map((x, i) => Object.assign({}, x, {
          id: `g4_m_s20_${i}`,
          q: x.q.replace('[Stage 19]', `[Ujian #${i + 1}]`)
        }));
      }
      const pool = BASE_BANKS[worldId] || BASE_BANKS.bahasa_indonesia;
      const out = [];
      for (let i = 0; i < 15; i++) {
        const b = pool[i % pool.length];
        out.push(Object.assign({}, b, {
          id: `g4_${worldId}_s20_${i}`,
          level: 3,
          q: `[Ujian Akhir #${i + 1}] ${b.q}`
        }));
      }
      return out;
    }
    const count = stageNum <= 5 ? 3 : stageNum <= 15 ? 4 : 5;
    if (worldId === 'matematika') return genMathG4(stageNum, count);
    const pool = BASE_BANKS[worldId] || BASE_BANKS.bahasa_indonesia;
    const level = stageNum <= 6 ? 1 : stageNum <= 13 ? 2 : 3;
    const offset = (stageNum - 1) * 4;
    const out = [];
    for (let i = 0; i < count; i++) {
      const idx = offset + i;
      const b = pool[idx % pool.length];
      out.push(Object.assign({}, b, {
        id: `g4_${worldId}_s${stageNum}_${i}`,
        level,
        q: idx < pool.length ? `[Stage ${stageNum}] ${b.q}` : `[Stage ${stageNum} • Lv${level}] ${b.q}`
      }));
    }
    return out;
  }

  window.NegeriQuestions = { BANK: BASE_BANKS, getQuestionsForStage };
})();


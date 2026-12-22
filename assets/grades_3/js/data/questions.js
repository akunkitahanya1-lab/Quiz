/* Bank Soal Kelas 3 SD/MI — Unik & Progresif (Mudah -> Sedang -> Sulit) di Setiap Stage */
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
    while (set.size < 4) { set.add(String(Number(ans) + extra * 5)); extra++; }
    return Array.from(set).sort((a, b) => Number(a) - Number(b));
  }

  function genMathG3(stageNum, count) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const id = `g3_m_s${stageNum}_${i}`;
      const idx = (stageNum - 1) * 5 + i;
      if (stageNum <= 5) {
        // MUDAH: Penjumlahan & pengurangan 3 digit
        if (i % 2 === 0) {
          const a = 120 + idx * 17;
          const b = 85 + idx * 11;
          const ans = a + b;
          out.push(qMC(id, 1, `[Stage ${stageNum}] Hasil dari ${a} + ${b} adalah ...`, makeOpts(ans, [-10, 10, 20, -20]), String(ans), `${a} + ${b} = ${ans}.`));
        } else {
          const a = 350 + idx * 15;
          const b = 110 + idx * 9;
          const ans = a - b;
          out.push(qMC(id, 1, `[Stage ${stageNum}] Hasil dari ${a} - ${b} adalah ...`, makeOpts(ans, [-10, 10, 5, -5]), String(ans), `${a} - ${b} = ${ans}.`));
        }
      } else if (stageNum <= 10) {
        // SEDANG: Perkalian 3–9 & pembagian tepat
        if (i % 2 === 0) {
          const a = 3 + ((stageNum + i) % 7);
          const b = 4 + ((idx * 3) % 7);
          const ans = a * b;
          out.push(qMC(id, 2, `[Stage ${stageNum}] Hasil perkalian ${a} × ${b} adalah ...`, makeOpts(ans, [-a, a, 2, -2]), String(ans), `${a} × ${b} = ${ans}.`));
        } else {
          const b = 3 + ((stageNum + i) % 7);
          const qv = 4 + ((stageNum + i * 2) % 6);
          const a = b * qv;
          out.push(qFB(id, 2, `[Stage ${stageNum}] Hitunglah: ${a} ÷ ${b} = ...`, String(qv), 'Tulis angka', `${b} × ${qv} = ${a}, jadi jawabannya ${qv}.`));
        }
      } else if (stageNum <= 15) {
        // SEDANG-SULIT: Keliling, luas, & satuan panjang/berat/waktu
        if (i === 0) {
          const s = 4 + stageNum + i;
          const ans = s * 4;
          out.push(qMC(id, 2, `[Stage ${stageNum}] Keliling persegi bersisi ${s} cm adalah ... cm.`, makeOpts(ans, [-4, 4, 8, -2]), String(ans), `Keliling = 4 × ${s} = ${ans} cm.`));
        } else if (i === 1) {
          const p = 5 + (stageNum % 8);
          const l = 3 + (i + (stageNum % 5));
          const ans = p * l;
          out.push(qMC(id, 2, `[Stage ${stageNum}] Luas persegi panjang ${p} cm × ${l} cm adalah ... cm².`, makeOpts(ans, [-p, p, 4, -4]), String(ans), `Luas = ${p} × ${l} = ${ans} cm².`));
        } else {
          const m = 2 + ((stageNum + i) % 7);
          const ans = m * 100;
          out.push(qMC(id, 2, `[Stage ${stageNum}] ${m} meter sama dengan ... sentimeter.`, makeOpts(ans, [-100, 100, 50, -50]), String(ans), `1 m = 100 cm, jadi ${m} m = ${ans} cm.`));
        }
      } else {
        // SULIT (Stage 16–19): Bilangan ribuan & soal cerita
        if (i % 2 === 0) {
          const a = 1050 + idx * 45;
          const b = 425 + idx * 25;
          const ans = a + b;
          out.push(qMC(id, 3, `[Stage ${stageNum}] Hasil dari ${a} + ${b} adalah ...`, makeOpts(ans, [-100, 100, 50, -50]), String(ans), `${a} + ${b} = ${ans}.`));
        } else {
          const dus = 5 + (i % 5);
          const isi = 6 + ((stageNum + i) % 6);
          const terjual = 8 + i * 2;
          const ans = dus * isi - terjual;
          out.push(qFB(id, 3, `[Stage ${stageNum}] Bima membawa ${dus} dus berisi ${isi} pensil, lalu ${terjual} diberikan. Sisa pensil = ...`, String(ans), 'Tulis angka', `${dus} × ${isi} - ${terjual} = ${ans}.`));
        }
      }
    }
    return out;
  }

  // Inherit rich bank from existing G3 pools and guarantee stage-unique wording/slices
  const BASE_BANKS = {
    bahasa_indonesia: [
      qMC('bi1', 1, 'Ide utama dalam sebuah paragraf disebut ...', ['Ide pokok', 'Tanda baca', 'Sampiran', 'Judul'], 'Ide pokok', 'Ide pokok adalah gagasan utama.'),
      qMC('bi2', 1, 'Sinonim kata "cerdas" adalah ...', ['Pandai', 'Malas', 'Lambat', 'Pendek'], 'Pandai', 'Sinonim = persamaan makna.'),
      qMC('bi3', 1, 'Antonim kata "tinggi" adalah ...', ['Rendah', 'Besar', 'Jauh', 'Panjang'], 'Rendah', 'Antonim = lawan kata.'),
      qMC('bi4', 1, 'Tanda akhir kalimat tanya adalah ...', ['?', '.', '!', ','], '?', 'Kalimat tanya diakhiri tanda tanya.'),
      qTF('bi5', 1, 'Fabel adalah cerita yang tokohnya hewan.', 'Benar', 'Fabel bertokoh hewan.'),
      qMC('bi6', 1, 'Kata tanya tempat adalah ...', ['Di mana', 'Kapan', 'Siapa', 'Berapa'], 'Di mana', 'Di mana menanyakan lokasi.'),
      qMC('bi7', 2, 'Imbuhan "me-" + "tulis" menjadi ...', ['Menulis', 'Metulis', 'Mentulis', 'Mengtulis'], 'Menulis', 'Huruf t luluh menjadi menulis.'),
      qMC('bi8', 2, 'Tokoh baik dalam cerita disebut ...', ['Protagonis', 'Antagonis', 'Latar', 'Amanat'], 'Protagonis', 'Protagonis tokoh baik.'),
      qMC('bi9', 2, 'Dongeng asal-usul tempat disebut ...', ['Legenda', 'Puisi', 'Berita', 'Iklan'], 'Legenda', 'Legenda tentang asal-usul.'),
      qMC('bi10', 2, 'Kata tanya waktu adalah ...', ['Kapan', 'Siapa', 'Mengapa', 'Di mana'], 'Kapan', 'Kapan menanyakan waktu.'),
      qMC('bi11', 3, 'Pesan moral dalam cerita disebut ...', ['Amanat', 'Alur', 'Latar', 'Tokoh'], 'Amanat', 'Amanat adalah pesan kebaikan.'),
      qMC('bi12', 3, 'Kalimat efektif adalah kalimat yang ...', ['Jelas & tepat', 'Bertele-tele', 'Tanpa subjek', 'Sangat rumit'], 'Jelas & tepat', 'Kalimat efektif mudah dipahami.')
    ],
    pancasila: [
      qMC('pk1', 1, 'Lambang sila kedua Pancasila adalah ...', ['Rantai', 'Bintang', 'Pohon beringin', 'Padi & kapas'], 'Rantai', 'Sila ke-2 berlambang rantai.'),
      qMC('pk2', 1, 'Lambang sila ketiga Pancasila adalah ...', ['Pohon beringin', 'Rantai', 'Kepala banteng', 'Bintang'], 'Pohon beringin', 'Persatuan Indonesia.'),
      qMC('pk3', 1, 'Lambang sila keempat Pancasila adalah ...', ['Kepala banteng', 'Bintang', 'Rantai', 'Padi & kapas'], 'Kepala banteng', 'Musyawarah & kerakyatan.'),
      qMC('pk4', 1, 'Lambang sila kelima Pancasila adalah ...', ['Padi dan kapas', 'Rantai', 'Bintang', 'Pohon beringin'], 'Padi dan kapas', 'Keadilan sosial.'),
      qMC('pk5', 2, 'Bekerja bersama untuk tujuan bersama disebut ...', ['Gotong royong', 'Egois', 'Acuh', 'Bersaing'], 'Gotong royong', 'Gotong royong mempererat persatuan.'),
      qMC('pk6', 2, 'Menghargai perbedaan suku disebut ...', ['Toleransi', 'Sombong', 'Iri', 'Dendam'], 'Toleransi', 'Toleransi menjaga kerukunan.'),
      qMC('pk7', 3, 'Hak dan kewajiban harus dilaksanakan secara ...', ['Seimbang', 'Terpisah', 'Berlebihan', 'Sepihak'], 'Seimbang', 'Keseimbangan menciptakan ketertiban.'),
      qMC('pk8', 3, 'Keputusan musyawarah harus ...', ['Dilaksanakan bersama', 'Ditolak', 'Dilupakan', 'Diprotes'], 'Dilaksanakan bersama', 'Tanggung jawab bersama.')
    ],
    ipas: [
      qMC('ip1', 1, 'Sumber energi panas terbesar di bumi adalah ...', ['Matahari', 'Lampu', 'Baterai', 'Kompor'], 'Matahari', 'Matahari sumber utama.'),
      qMC('ip2', 1, 'Benda cair bentuknya mengikuti ...', ['Wadahnya', 'Warnanya', 'Suhunya', 'Berat'], 'Wadahnya', 'Air mengikuti bentuk wadah.'),
      qMC('ip3', 1, 'Perubahan air menjadi es disebut ...', ['Membeku', 'Mencair', 'Menguap', 'Mengembun'], 'Membeku', 'Cair ke padat = membeku.'),
      qMC('ip4', 2, 'Perubahan padat menjadi cair disebut ...', ['Mencair', 'Membeku', 'Menguap', 'Menyublim'], 'Mencair', 'Contoh: es meleleh.'),
      qMC('ip5', 2, 'Belalang mengalami metamorfosis ...', ['Tidak sempurna', 'Sempurna', 'Cair', 'Gas'], 'Tidak sempurna', 'Tanpa tahap kepompong.'),
      qMC('ip6', 2, 'Energi listrik pada setrika berubah menjadi ...', ['Panas', 'Bunyi', 'Gerak', 'Cahaya'], 'Panas', 'Listrik -> panas.'),
      qMC('ip7', 3, 'Proses tumbuhan membuat makanan sendiri disebut ...', ['Fotosintesis', 'Respirasi', 'Erosi', 'Reboisasi'], 'Fotosintesis', 'Terjadi di daun.'),
      qMC('ip8', 3, 'Penanaman kembali hutan gundul disebut ...', ['Reboisasi', 'Erosi', 'Polusi', 'Abrasi'], 'Reboisasi', 'Mencegah banjir & longsor.')
    ],
    agama: [
      qMC('ag1', 1, 'Berkata apa adanya tanpa bohong disebut ...', ['Jujur', 'Sombong', 'Malas', 'Iri'], 'Jujur', 'Kejujuran akhlak mulia.'),
      qMC('ag2', 1, 'Menjaga titipan dengan baik disebut ...', ['Amanah', 'Curang', 'Lalainya', 'Pelit'], 'Amanah', 'Dapat dipercaya.'),
      qMC('ag3', 2, 'Rendah hati & tidak membanggakan diri disebut ...', ['Tawaduk', 'Sombong', 'Ria', 'Iri'], 'Tawaduk', 'Rendah hati disukai sesama.'),
      qMC('ag4', 2, 'Berbuat baik tanpa mengharap pujian disebut ...', ['Ikhlas', 'Pamer', 'Sombong', 'Malas'], 'Ikhlas', 'Niat tulus untuk kebaikan.'),
      qMC('ag5', 3, 'Tidak mudah marah saat kesulitan disebut ...', ['Sabar', 'Pemarah', 'Gelisah', 'Takut'], 'Sabar', 'Membantu berpikir jernih.'),
      qMC('ag6', 3, 'Menepati janji merupakan bukti sifat ...', ['Jujur & amanah', 'Curang', 'Egois', 'Lalainya'], 'Jujur & amanah', 'Janji wajib ditepati.')
    ],
    bahasa_inggris: [
      qMC('en1', 1, '"Thirty-five" is ...', ['35', '25', '45', '53'], '35', 'Thirty=30, five=5.'),
      qMC('en2', 1, 'English word for "dokter" is ...', ['Doctor', 'Teacher', 'Farmer', 'Pilot'], 'Doctor', 'Doctor = dokter.'),
      qMC('en3', 1, '"Sunny" means cuaca ...', ['Cerah', 'Hujan', 'Dingin', 'Badai'], 'Cerah', 'Sunny = cerah.'),
      qMC('en4', 2, 'The book is ... the table. (di atas)', ['on', 'in', 'under', 'behind'], 'on', 'on = di atas.'),
      qMC('en5', 2, 'Sixty + twenty = ...', ['Eighty', 'Seventy', 'Ninety', 'Fifty'], 'Eighty', '60+20=80.'),
      qMC('en6', 2, 'She ... to school every day.', ['goes', 'go', 'going', 'went'], 'goes', 'He/She/It memakai -es.'),
      qMC('en7', 3, 'How many months in a year?', ['Twelve', 'Ten', 'Eleven', 'Seven'], 'Twelve', '12 bulan.'),
      qMC('en8', 3, 'They ... playing in the park.', ['are', 'is', 'am', 'be'], 'are', 'They memakai are.')
    ]
  };

  function getQuestionsForStage(worldId, stageNum) {
    if (stageNum === 20) {
      if (worldId === 'matematika') return genMathG3(19, 15).map((x, i) => Object.assign({}, x, { id: `g3_m_s20_${i}`, q: x.q.replace('[Stage 19]', '[Ujian]') }));
      const pool = BASE_BANKS[worldId] || BASE_BANKS.bahasa_indonesia;
      const out = [];
      for (let i = 0; i < 15; i++) {
        const b = pool[i % pool.length];
        out.push(Object.assign({}, b, { id: `g3_${worldId}_s20_${i}`, level: 3, q: `[Ujian Akhir #${i + 1}] ${b.q}` }));
      }
      return out;
    }
    const count = stageNum <= 5 ? 3 : stageNum <= 15 ? 4 : 5;
    if (worldId === 'matematika') return genMathG3(stageNum, count);
    const pool = BASE_BANKS[worldId] || BASE_BANKS.bahasa_indonesia;
    const level = stageNum <= 6 ? 1 : stageNum <= 13 ? 2 : 3;
    const offset = (stageNum - 1) * 4;
    const out = [];
    for (let i = 0; i < count; i++) {
      const idx = offset + i;
      const b = pool[idx % pool.length];
      out.push(Object.assign({}, b, {
        id: `g3_${worldId}_s${stageNum}_${i}`,
        level,
        q: idx < pool.length ? `[Stage ${stageNum}] ${b.q}` : `[Stage ${stageNum} • Lv${level}] ${b.q}`
      }));
    }
    return out;
  }

  window.NegeriQuestions = { BANK: BASE_BANKS, getQuestionsForStage };
})();

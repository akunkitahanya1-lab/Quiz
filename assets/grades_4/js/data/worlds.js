/* Definisi 6 Wilayah Benua Kristal — Materi Kelas 4 SD/MI (Kurikulum Merdeka Fase B) */
(function () {
  const WORLDS = [
    {
      id: 'matematika',
      name: 'Matematika',
      worldTitle: 'Kastil Pecahan & Sudut',
      description: 'Bilangan hingga 10.000, faktor & kelipatan, pecahan senilai, desimal, luas & keliling, serta jenis sudut.',
      color: '#4f46e5',
      accent: '#818cf8',
      dark: '#1e1b4b',
      bgTop: '#312e81',
      bgMid: '#6366f1',
      bgBottom: '#e0e7ff',
      hillFar: '#4338ca',
      hillNear: '#0ea5e9',
      groundTop: '#38bdf8',
      groundBody: '#334155',
      groundDark: '#0f172a',
      platformTop: '#a5b4fc',
      platformBody: '#312e81',
      decorType: 'math',
      bossName: 'Golem Prisma Kristal',
      bossColor: '#3730a3',
      bossAccent: '#fde047',
      crystalName: 'Kristal Bilangan',
      crystalColor: '#818cf8',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#e0e7ff" stroke="#1e1b4b" stroke-width="3"/>
        <path d="M18 18h28v28H18z" fill="#6366f1" fill-opacity="0.2" stroke="#4f46e5" stroke-width="3"/>
        <path d="M18 46L46 18" stroke="#0ea5e9" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M24 38a10 10 0 0 1 8 8" stroke="#f59e0b" stroke-width="3" fill="none"/>
      </svg>`
    },
    {
      id: 'bahasa_indonesia',
      name: 'Bahasa Indonesia',
      worldTitle: 'Perpustakaan Awan Kata',
      description: 'Gagasan pokok, kalimat transitif/intransitif, kata baku, majas personifikasi, imbuhan, dan teks prosedur.',
      color: '#be123c',
      accent: '#fb7185',
      dark: '#4c0519',
      bgTop: '#881337',
      bgMid: '#e11d48',
      bgBottom: '#ffe4e6',
      hillFar: '#9f1239',
      hillNear: '#f59e0b',
      groundTop: '#fbbf24',
      groundBody: '#7c2d12',
      groundDark: '#431407',
      platformTop: '#fda4af',
      platformBody: '#881337',
      decorType: 'book',
      bossName: 'Naga Manuskrip',
      bossColor: '#9f1239',
      bossAccent: '#fef08a',
      crystalName: 'Kristal Literasi',
      crystalColor: '#fb7185',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#ffe4e6" stroke="#4c0519" stroke-width="3"/>
        <path d="M14 18h16a4 4 0 0 1 4 4v24a4 4 0 0 0-4-4H14V18z" fill="#fb7185" stroke="#881337" stroke-width="3"/>
        <path d="M50 18H34a4 4 0 0 0-4 4v24a4 4 0 0 1 4-4h16V18z" fill="#fff1f2" stroke="#881337" stroke-width="3"/>
        <path d="M36 27h9M36 33h7" stroke="#be123c" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'pancasila',
      name: 'Pendidikan Pancasila',
      worldTitle: 'Alun-Alun Bhinneka',
      description: 'Pengamalan sila Pancasila, norma & aturan, hak dan kewajiban, musyawarah, dan keragaman budaya Nusantara.',
      color: '#b45309',
      accent: '#fbbf24',
      dark: '#451a03',
      bgTop: '#78350f',
      bgMid: '#d97706',
      bgBottom: '#fef3c7',
      hillFar: '#92400e',
      hillNear: '#dc2626',
      groundTop: '#ef4444',
      groundBody: '#44403c',
      groundDark: '#1c1917',
      platformTop: '#fde047',
      platformBody: '#78350f',
      decorType: 'shield',
      bossName: 'Raksasa Perisai',
      bossColor: '#92400e',
      bossAccent: '#fde047',
      crystalName: 'Kristal Bhinneka',
      crystalColor: '#fbbf24',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#fef3c7" stroke="#451a03" stroke-width="3"/>
        <path d="M32 13l17 6v14c0 11-7 17-17 21-10-4-17-10-17-21V19l17-6z" fill="#d97706" stroke="#451a03" stroke-width="3"/>
        <polygon points="32,22 35,29 43,29 36,34 39,42 32,37 25,42 28,34 21,29 29,29" fill="#fef08a"/>
      </svg>`
    },
    {
      id: 'ipas',
      name: 'IPAS',
      worldTitle: 'Laboratorium Rimbun',
      description: 'Fotosintesis, perubahan wujud zat, gaya & gerak, transformasi energi, rantai makanan, dan bentang alam.',
      color: '#047857',
      accent: '#34d399',
      dark: '#022c22',
      bgTop: '#064e3b',
      bgMid: '#059669',
      bgBottom: '#d1fae5',
      hillFar: '#065f46',
      hillNear: '#10b981',
      groundTop: '#22c55e',
      groundBody: '#5c4033',
      groundDark: '#2e1d15',
      platformTop: '#6ee7b7',
      platformBody: '#064e3b',
      decorType: 'nature',
      bossName: 'Tuan Akar Raksasa',
      bossColor: '#065f46',
      bossAccent: '#a7f3d0',
      crystalName: 'Kristal Ekologi',
      crystalColor: '#34d399',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#d1fae5" stroke="#022c22" stroke-width="3"/>
        <path d="M24 14h16v12l8 18a4 4 0 0 1-3.6 5.6H19.6A4 4 0 0 1 16 44l8-18V14z" fill="#34d399" stroke="#064e3b" stroke-width="3"/>
        <path d="M22 14h20" stroke="#064e3b" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="29" cy="36" r="3" fill="#ecfdf5"/><circle cx="37" cy="40" r="2.5" fill="#ecfdf5"/>
      </svg>`
    },
    {
      id: 'agama',
      name: 'Pendidikan Agama',
      worldTitle: 'Taman Pelita Akhlak',
      description: 'Toleransi, jujur & amanah, tanggung jawab, hormat kepada orang tua & guru, serta syukur dan tolong-menolong.',
      color: '#6d28d9',
      accent: '#c084fc',
      dark: '#2e1065',
      bgTop: '#3b0764',
      bgMid: '#7e22ce',
      bgBottom: '#f3e8ff',
      hillFar: '#581c87',
      hillNear: '#0d9488',
      groundTop: '#5eead4',
      groundBody: '#3b0764',
      groundDark: '#1e0538',
      platformTop: '#fde047',
      platformBody: '#581c87',
      decorType: 'star',
      bossName: 'Bayangan Ragu',
      bossColor: '#581c87',
      bossAccent: '#fde047',
      crystalName: 'Kristal Pelita',
      crystalColor: '#fde047',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#f3e8ff" stroke="#2e1065" stroke-width="3"/>
        <polygon points="32,12 37,25 51,25 40,34 44,48 32,39 20,48 24,34 13,25 27,25" fill="#fde047" stroke="#581c87" stroke-width="3"/>
      </svg>`
    },
    {
      id: 'bahasa_inggris',
      name: 'Bahasa Inggris',
      worldTitle: 'Menara Kompas Global',
      description: 'Present simple routines, telling time, prepositions of place, numbers 100–1000, weather, and can/can’t.',
      color: '#0369a1',
      accent: '#38bdf8',
      dark: '#082f49',
      bgTop: '#0c4a6e',
      bgMid: '#0284c7',
      bgBottom: '#e0f2fe',
      hillFar: '#075985',
      hillNear: '#06b6d4',
      groundTop: '#22d3ee',
      groundBody: '#1e293b',
      groundDark: '#020617',
      platformTop: '#7dd3fc',
      platformBody: '#0c4a6e',
      decorType: 'abc',
      bossName: 'Burung Kronos',
      bossColor: '#075985',
      bossAccent: '#fde047',
      crystalName: 'Kristal Global',
      crystalColor: '#38bdf8',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#e0f2fe" stroke="#082f49" stroke-width="3"/>
        <circle cx="32" cy="32" r="18" fill="#ffffff" stroke="#0284c7" stroke-width="3"/>
        <polygon points="32,18 37,32 32,46 27,32" fill="#0ea5e9"/>
        <polygon points="32,18 35,32 29,32" fill="#f59e0b"/>
      </svg>`
    }
  ];

  const HERO_RAFA = {
    id: 'rafa',
    name: 'MIYA',
    role: 'Penjelajah Benua Kristal',
    desc: 'Karakter RPG retro pixel art berambut merah panjang dengan poni dan dua helaian depan, mata merah ekspresif, seragam putih panjang beraksen abu-abu gelap, ikat pinggang hitam, celana ketat gelap, dan sepatu putih berdetail hitam.'
  };

  function getWorldById(id) {
    return WORLDS.find(w => w.id === id) || WORLDS[0];
  }

  window.NegeriWorlds = {
    WORLDS,
    HERO_RAFA,
    HERO_BIMA: HERO_RAFA,
    HERO_RIKO: HERO_RAFA,
    getWorldById
  };
})();


/* Definisi 6 Wilayah Pulau Langit — Materi Kelas 3 SD/MI (Kurikulum Merdeka Fase B) */
(function () {
  const WORLDS = [
    {
      id: 'matematika',
      name: 'Matematika',
      worldTitle: 'Pulau Bilangan Awan',
      description: 'Bilangan ribuan, perkalian & pembagian, pecahan sederhana, keliling, luas, dan satuan waktu/berat.',
      color: '#0284c7',
      accent: '#38bdf8',
      dark: '#0c4a6e',
      bgTop: '#0369a1',
      bgMid: '#38bdf8',
      bgBottom: '#e0f2fe',
      hillFar: '#0284c7',
      hillNear: '#0d9488',
      groundTop: '#14b8a6',
      groundBody: '#475569',
      groundDark: '#1e293b',
      platformTop: '#38bdf8',
      platformBody: '#0c4a6e',
      decorType: 'math',
      bossName: 'Raja Prisma Awan',
      bossColor: '#0369a1',
      bossAccent: '#fde047',
      crystalName: 'Kompas Bilangan',
      crystalColor: '#38bdf8',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#e0f2fe" stroke="#0c4a6e" stroke-width="3"/>
        <path d="M16 24l12 12M28 24L16 36" stroke="#0284c7" stroke-width="4" stroke-linecap="round"/>
        <circle cx="43" cy="22" r="3" fill="#0d9488"/><path d="M36 30h14" stroke="#0d9488" stroke-width="4" stroke-linecap="round"/><circle cx="43" cy="38" r="3" fill="#0d9488"/>
        <path d="M16 48h32" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'bahasa_indonesia',
      name: 'Bahasa Indonesia',
      worldTitle: 'Lembah Aksara Senja',
      description: 'Ide pokok paragraf, kalimat efektif, tanda baca, sinonim-antonim, dongeng, dan puisi anak.',
      color: '#ea580c',
      accent: '#fb923c',
      dark: '#7c2d12',
      bgTop: '#9a3412',
      bgMid: '#f97316',
      bgBottom: '#ffedd5',
      hillFar: '#c2410c',
      hillNear: '#d97706',
      groundTop: '#eab308',
      groundBody: '#78350f',
      groundDark: '#451a03',
      platformTop: '#fb923c',
      platformBody: '#7c2d12',
      decorType: 'book',
      bossName: 'Naga Tinta Senja',
      bossColor: '#c2410c',
      bossAccent: '#fef08a',
      crystalName: 'Kompas Aksara',
      crystalColor: '#fb923c',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#ffedd5" stroke="#7c2d12" stroke-width="3"/>
        <path d="M14 20h16a4 4 0 0 1 4 4v24a4 4 0 0 0-4-4H14V20z" fill="#fb923c" stroke="#7c2d12" stroke-width="3"/>
        <path d="M50 20H34a4 4 0 0 0-4 4v24a4 4 0 0 1 4-4h16V20z" fill="#fff7ed" stroke="#7c2d12" stroke-width="3"/>
      </svg>`
    },
    {
      id: 'pancasila',
      name: 'Pendidikan Pancasila',
      worldTitle: 'Benteng Persatuan',
      description: 'Makna sila Pancasila, hak dan kewajiban, musyawarah, keragaman budaya, dan gotong royong.',
      color: '#dc2626',
      accent: '#f87171',
      dark: '#7f1d1d',
      bgTop: '#991b1b',
      bgMid: '#ef4444',
      bgBottom: '#fef3c7',
      hillFar: '#b91c1c',
      hillNear: '#ca8a04',
      groundTop: '#d97706',
      groundBody: '#57534e',
      groundDark: '#292524',
      platformTop: '#facc15',
      platformBody: '#7f1d1d',
      decorType: 'shield',
      bossName: 'Ksatria Kabut Pecah',
      bossColor: '#991b1b',
      bossAccent: '#facc15',
      crystalName: 'Kompas Persatuan',
      crystalColor: '#facc15',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#fee2e2" stroke="#7f1d1d" stroke-width="3"/>
        <path d="M32 14l16 6v14c0 10-7 16-16 20-9-4-16-10-16-20V20l16-6z" fill="#dc2626" stroke="#7f1d1d" stroke-width="3"/>
        <polygon points="32,23 35,30 42,30 36,35 38,42 32,38 26,42 28,35 22,30 29,30" fill="#fde047"/>
      </svg>`
    },
    {
      id: 'ipas',
      name: 'IPAS',
      worldTitle: 'Hutan Cakrawala',
      description: 'Daur hidup hewan, energi dan perubahannya, wujud benda, gaya & gerak, cuaca, dan ekosistem.',
      color: '#059669',
      accent: '#34d399',
      dark: '#064e3b',
      bgTop: '#065f46',
      bgMid: '#10b981',
      bgBottom: '#d1fae5',
      hillFar: '#047857',
      hillNear: '#22c55e',
      groundTop: '#16a34a',
      groundBody: '#713f12',
      groundDark: '#422006',
      platformTop: '#34d399',
      platformBody: '#065f46',
      decorType: 'nature',
      bossName: 'Guardian Rimba Awan',
      bossColor: '#065f46',
      bossAccent: '#a7f3d0',
      crystalName: 'Kompas Ekosistem',
      crystalColor: '#34d399',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#d1fae5" stroke="#064e3b" stroke-width="3"/>
        <path d="M32 14c12 8 16 20 8 30-4 5-12 5-16 0-8-10-4-22 8-30z" fill="#10b981" stroke="#064e3b" stroke-width="3"/>
        <path d="M32 22v26M32 34l8-6" stroke="#ecfdf5" stroke-width="3" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'agama',
      name: 'Pendidikan Agama',
      worldTitle: 'Taman Cahaya Iman',
      description: 'Akhlak mulia, jujur & amanah, menghormati sesama, doa harian, dan nilai kebaikan bersama.',
      color: '#7c3aed',
      accent: '#a78bfa',
      dark: '#3b0764',
      bgTop: '#4c1d95',
      bgMid: '#8b5cf6',
      bgBottom: '#ede9fe',
      hillFar: '#6d28d9',
      hillNear: '#0d9488',
      groundTop: '#2dd4bf',
      groundBody: '#4c1d95',
      groundDark: '#2e1065',
      platformTop: '#fde047',
      platformBody: '#5b21b6',
      decorType: 'star',
      bossName: 'Bayangan Malas',
      bossColor: '#5b21b6',
      bossAccent: '#fde047',
      crystalName: 'Kompas Cahaya',
      crystalColor: '#fde047',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#ede9fe" stroke="#4c1d95" stroke-width="3"/>
        <polygon points="32,14 37,26 50,26 40,34 44,46 32,38 20,46 24,34 14,26 27,26" fill="#fde047" stroke="#4c1d95" stroke-width="3"/>
      </svg>`
    },
    {
      id: 'bahasa_inggris',
      name: 'Bahasa Inggris',
      worldTitle: 'Menara Angin Global',
      description: 'Daily routines, numbers 20–100, weather, rooms in a house, professions, and simple sentences.',
      color: '#0891b2',
      accent: '#22d3ee',
      dark: '#164e63',
      bgTop: '#155e75',
      bgMid: '#06b6d4',
      bgBottom: '#cffafe',
      hillFar: '#0e7490',
      hillNear: '#0284c7',
      groundTop: '#38bdf8',
      groundBody: '#334155',
      groundDark: '#0f172a',
      platformTop: '#22d3ee',
      platformBody: '#164e63',
      decorType: 'abc',
      bossName: 'Robot Kamus Langit',
      bossColor: '#0e7490',
      bossAccent: '#fde047',
      crystalName: 'Kompas Global',
      crystalColor: '#22d3ee',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#cffafe" stroke="#164e63" stroke-width="3"/>
        <rect x="12" y="16" width="40" height="26" rx="8" fill="#ffffff" stroke="#0891b2" stroke-width="3"/>
        <path d="M22 42l-4 8 10-8" fill="#ffffff" stroke="#0891b2" stroke-width="3" stroke-linejoin="round"/>
        <text x="32" y="34" text-anchor="middle" fill="#0891b2" font-size="14" font-weight="900" font-family="sans-serif">ABC</text>
      </svg>`
    }
  ];

  const HERO_BIMA = {
    id: 'bima',
    name: 'BIMA',
    role: 'Penjelajah Pulau Langit',
    desc: 'Anak laki-laki lincah berambut cokelat messy-spiky dengan kacamata hitam tebal, hoodie hitam, sling bag oranye, celana cargo olive, dan sneakers merah yang siap menjelajah 6 pulau langit!'
  };

  function getWorldById(id) {
    return WORLDS.find(w => w.id === id) || WORLDS[0];
  }

  window.NegeriWorlds = {
    WORLDS,
    HERO_BIMA,
    HERO_RIKO: HERO_BIMA,
    getWorldById
  };
})();

/* Definisi 6 Dunia Materi Kelas 2 SD/MI */
(function () {
  const WORLDS = [
    {
      id: 'matematika',
      name: 'Matematika',
      worldTitle: 'Desa Angka & Geometri',
      description: 'Belajar berhitung, nilai tempat, perkalian dasar, dan bangun datar sambil menjelajah.',
      color: '#2563eb',
      accent: '#60a5fa',
      dark: '#1e3a8a',
      bgTop: '#60a5fa',
      bgMid: '#bae6fd',
      bgBottom: '#fef3c7',
      hillFar: '#3b82f6',
      hillNear: '#22c55e',
      groundTop: '#16a34a',
      groundBody: '#b45309',
      groundDark: '#78350f',
      platformTop: '#f59e0b',
      platformBody: '#92400e',
      decorType: 'math',
      bossName: 'Golem Kubus Angka',
      bossColor: '#1d4ed8',
      bossAccent: '#fbbf24',
      crystalName: 'Kristal Logika',
      crystalColor: '#38bdf8',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#dbeafe" stroke="#1e3a8a" stroke-width="3"/>
        <path d="M16 24h14M23 17v14" stroke="#2563eb" stroke-width="4" stroke-linecap="round"/>
        <path d="M36 24h12" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>
        <path d="M17 40l12 10M29 40L17 50" stroke="#16a34a" stroke-width="4" stroke-linecap="round"/>
        <path d="M36 42h12M36 48h12" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'bahasa_indonesia',
      name: 'Bahasa Indonesia',
      worldTitle: 'Hutan Buku & Kata',
      description: 'Menjelajahi hutan cerita, huruf kapital, tanda baca, kata sapaan, dan kosakata.',
      color: '#dc2626',
      accent: '#f87171',
      dark: '#7f1d1d',
      bgTop: '#fda4af',
      bgMid: '#ffedd5',
      bgBottom: '#fef9c3',
      hillFar: '#fb7185',
      hillNear: '#4ade80',
      groundTop: '#15803d',
      groundBody: '#9a3412',
      groundDark: '#7c2d12',
      platformTop: '#e11d48',
      platformBody: '#881337',
      decorType: 'books',
      bossName: 'Monster Tinta Kacau',
      bossColor: '#991b1b',
      bossAccent: '#fde047',
      crystalName: 'Kristal Bahasa',
      crystalColor: '#fb7185',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#fee2e2" stroke="#7f1d1d" stroke-width="3"/>
        <path d="M14 18c6-2 12-2 18 2v28c-6-4-12-4-18-2V18z" fill="#fca5a5" stroke="#991b1b" stroke-width="2.5"/>
        <path d="M50 18c-6-2-12-2-18 2v28c6-4 12-4 18-2V18z" fill="#fecaca" stroke="#991b1b" stroke-width="2.5"/>
        <path d="M19 26h8M19 32h8M37 26h8M37 32h8" stroke="#7f1d1d" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'pancasila',
      name: 'Pendidikan Pancasila',
      worldTitle: 'Desa Nusantara',
      description: 'Mengenal sila Pancasila, gotong royong, aturan di rumah, dan keberagaman.',
      color: '#d97706',
      accent: '#fbbf24',
      dark: '#78350f',
      bgTop: '#f59e0b',
      bgMid: '#fde68a',
      bgBottom: '#fef3c7',
      hillFar: '#ea580c',
      hillNear: '#65a30d',
      groundTop: '#4d7c0f',
      groundBody: '#854d0e',
      groundDark: '#713f12',
      platformTop: '#dc2626',
      platformBody: '#7f1d1d',
      decorType: 'nusantara',
      bossName: 'Bayangan Egois',
      bossColor: '#92400e',
      bossAccent: '#fef08a',
      crystalName: 'Kristal Persatuan',
      crystalColor: '#fbbf24',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#fef3c7" stroke="#78350f" stroke-width="3"/>
        <path d="M32 14l5.2 10.6L49 26.3l-8.5 8.2 2 11.7L32 40.7 21.5 46.2l2-11.7L15 26.3l11.8-1.7L32 14z" fill="#f59e0b" stroke="#78350f" stroke-width="2.5" stroke-linejoin="round"/>
      </svg>`
    },
    {
      id: 'ipas',
      name: 'IPAS',
      worldTitle: 'Lembah Alam Lestari',
      description: 'Mengenal tumbuhan, hewan, panca indera, cuaca, wujud benda, dan menjaga alam.',
      color: '#059669',
      accent: '#34d399',
      dark: '#064e3b',
      bgTop: '#34d399',
      bgMid: '#a7f3d0',
      bgBottom: '#ecfdf5',
      hillFar: '#0d9488',
      hillNear: '#10b981',
      groundTop: '#047857',
      groundBody: '#78350f',
      groundDark: '#451a03',
      platformTop: '#0ea5e9',
      platformBody: '#0369a1',
      decorType: 'nature',
      bossName: 'Golem Asap Polusi',
      bossColor: '#065f46',
      bossAccent: '#a7f3d0',
      crystalName: 'Kristal Alam',
      crystalColor: '#34d399',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#d1fae5" stroke="#064e3b" stroke-width="3"/>
        <path d="M32 50V26" stroke="#78350f" stroke-width="4" stroke-linecap="round"/>
        <path d="M32 32C20 32 14 23 18 14c10 0 18 7 14 18z" fill="#10b981" stroke="#064e3b" stroke-width="2.5"/>
        <path d="M32 28c10-1 16-7 15-15-9 1-16 6-15 15z" fill="#34d399" stroke="#064e3b" stroke-width="2.5"/>
        <circle cx="44" cy="44" r="6" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>
      </svg>`
    },
    {
      id: 'agama',
      name: 'Pendidikan Agama',
      worldTitle: 'Taman Akhlak Mulia',
      description: 'Belajar akhlak terpuji, kejujuran, rasa syukur, doa, dan toleransi bersama.',
      color: '#7c3aed',
      accent: '#a78bfa',
      dark: '#4c1d95',
      bgTop: '#8b5cf6',
      bgMid: '#ddd6fe',
      bgBottom: '#fef3c7',
      hillFar: '#6d28d9',
      hillNear: '#10b981',
      groundTop: '#059669',
      groundBody: '#a16207',
      groundDark: '#713f12',
      platformTop: '#a855f7',
      platformBody: '#581c87',
      decorType: 'harmony',
      bossName: 'Awan Amarah Gelap',
      bossColor: '#5b21b6',
      bossAccent: '#fde68a',
      crystalName: 'Kristal Kebaikan',
      crystalColor: '#c4b5fd',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#ede9fe" stroke="#4c1d95" stroke-width="3"/>
        <path d="M32 14c-8 10-14 14-14 23a14 14 0 0028 0c0-9-6-13-14-23z" fill="#c4b5fd" stroke="#4c1d95" stroke-width="2.5"/>
        <path d="M32 23v22M24 35h16" stroke="#fbbf24" stroke-width="3.5" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'bahasa_inggris',
      name: 'Bahasa Inggris',
      worldTitle: 'Vocabulary Village',
      description: 'Explore English words: greetings, colors, numbers, animals, and classroom items.',
      color: '#0284c7',
      accent: '#38bdf8',
      dark: '#0c4a6e',
      bgTop: '#38bdf8',
      bgMid: '#e0f2fe',
      bgBottom: '#dcfce7',
      hillFar: '#0ea5e9',
      hillNear: '#22c55e',
      groundTop: '#16a34a',
      groundBody: '#92400e',
      groundDark: '#78350f',
      platformTop: '#ec4899',
      platformBody: '#9d174d',
      decorType: 'english',
      bossName: 'Scramble Word Knight',
      bossColor: '#0369a1',
      bossAccent: '#f472b6',
      crystalName: 'Kristal Komunikasi',
      crystalColor: '#7dd3fc',
      svgIcon: `<svg viewBox="0 0 64 64" class="w-12 h-12" fill="none">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#e0f2fe" stroke="#0c4a6e" stroke-width="3"/>
        <rect x="12" y="16" width="40" height="26" rx="8" fill="#ffffff" stroke="#0284c7" stroke-width="3"/>
        <path d="M22 42l-4 8 10-8" fill="#ffffff" stroke="#0284c7" stroke-width="3" stroke-linejoin="round"/>
        <text x="32" y="34" text-anchor="middle" fill="#0284c7" font-size="14" font-weight="900" font-family="sans-serif">ABC</text>
      </svg>`
    }
  ];

  const HERO_RIKO = {
    id: 'riko',
    name: 'RIKO',
    role: 'Protagonis Petualang Negeri Ceria',
    desc: 'Anak laki-laki ceria, berani, dan cerdas yang siap menjelajah 6 dunia untuk mengembalikan Kristal Pengetahuan!'
  };

  function getWorldById(id) {
    return WORLDS.find(w => w.id === id) || WORLDS[0];
  }

  window.NegeriWorlds = {
    WORLDS,
    HERO_RIKO,
    getWorldById
  };
})();

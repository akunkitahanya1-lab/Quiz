/* Orkestrator UI & Alur Permainan - Petualangan Negeri Ceria */
(function () {
  const $ = (id) => document.getElementById(id);

  let engine = null;
  let currentScreen = 'menu';
  let prevScreen = 'menu';
  let gameState = 'GAMEPLAY'; // GAMEPLAY | QUESTION_OPEN | ANSWER_RESULT | TRANSITION | PAUSED
  let activeWorldId = window.NegeriProgress.state.selectedWorld || 'matematika';
  let activeStageNum = 1;
  let portraitLocked = false;

  // State modal soal (WAJIB SUBMIT / ENTER & LOCK)
  let qModalState = {
    open: false,
    mode: 'board', // 'board' | 'villager'
    targetRef: null,
    queue: [],
    queueIdx: 0,
    selectedAnswer: '',
    wordOrderPicked: [],
    locked: false,
    submitting: false,
    canAdvanceWithEnter: false
  };

  function showScreen(name) {
    if (name !== currentScreen && currentScreen !== 'play') {
      prevScreen = currentScreen;
    }
    currentScreen = name;
    if (name !== 'character' && typeof stopCharacterPreviewLoop === 'function') stopCharacterPreviewLoop();
    if (name === 'play') {
      gameState = 'GAMEPLAY';
    } else {
      gameState = 'TRANSITION';
    }
    document.querySelectorAll('.screen').forEach(el => {
      el.classList.toggle('hidden', el.id !== `screen-${name}`);
    });
    const target = $(`screen-${name}`);
    if (target) window.NegeriAnim.transitionScreen(target);

    if (name === 'menu') {
      engine.startMenuLoop();
      updateMenuBadge();
      window.NegeriAudio.startMusic('menu');
      window.NegeriAnim.playMenuSequence();
    } else if (name === 'worlds') {
      renderWorldsGrid();
      window.NegeriAnim.staggerIn('#worlds-grid .world-card', { key: 'worlds', stagger: 0.12, duration: 0.85, y: 18 });
    } else if (name === 'stages') {
      renderStageMap(activeWorldId);
      window.NegeriAnim.staggerIn('#stages-header-banner, .adventure-scroll', { key: 'stages', stagger: 0.16, duration: 0.85, y: 16 });
    } else if (name === 'character') {
      renderCharacterScreen();
      window.NegeriAnim.panelIn($('riko-preview-card'), 'char');
    } else if (name === 'settings') {
      syncSettingsUI();
      window.NegeriAnim.panelIn(document.querySelector('#screen-settings .rounded-3xl'), 'settings');
    } else if (name === 'progress') {
      renderProgressScreen();
      window.NegeriAnim.staggerIn('#progress-worlds-list > div', { key: 'prog', stagger: 0.1, duration: 0.75, y: 14 });
    }
    syncOrientationLock();

    if (name !== 'play') {
      $('hud-bar').classList.add('hidden');
      $('touch-controls').classList.add('hidden');
      $('interact-prompt').classList.add('hidden');
      $('boss-hud').classList.add('hidden');
    } else {
      $('hud-bar').classList.remove('hidden');
      updateTouchVisibility();
    }
  }

  function isDevicePortrait() {
    if (window.screen && window.screen.orientation && window.screen.orientation.type) {
      if (window.screen.orientation.type.startsWith('portrait')) return true;
      if (window.screen.orientation.type.startsWith('landscape')) return false;
    }
    if (window.matchMedia) {
      if (window.matchMedia('(orientation: portrait)').matches && window.innerHeight > window.innerWidth + 40) return true;
    }
    return window.innerHeight > window.innerWidth + 80;
  }

  function syncOrientationLock() {
    const wantPlay = currentScreen === 'play';
    const isSmallDevice = window.innerWidth <= 1024 || window.innerHeight <= 1024 || ('ontouchstart' in window);
    const shouldLock = wantPlay && isSmallDevice && isDevicePortrait();
    portraitLocked = shouldLock;
    const overlay = $('rotate-warning');
    if (overlay) overlay.classList.toggle('is-portrait-locked', shouldLock);

    if (shouldLock) {
      if (engine && !engine.paused) engine.setPaused(true);
      updateTouchVisibility();
    } else if (wantPlay && gameState === 'GAMEPLAY' && !qModalState.open && $('pause-modal').classList.contains('hidden')) {
      if (engine && engine.paused) engine.setPaused(false);
      if (engine) engine.resize();
      updateTouchVisibility();
    }
  }

  function updateTouchVisibility() {
    const mode = window.NegeriProgress.state.settings.showTouchControls;
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 900;
    const canShowByState = currentScreen === 'play' && gameState === 'GAMEPLAY' && !qModalState.open && !portraitLocked && $('pause-modal').classList.contains('hidden');
    const show = (mode === 'always' || (mode === 'auto' && isTouch)) && canShowByState;
    $('touch-controls').classList.toggle('hidden', !show);
  }

  function updateMenuBadge() {
    const g = window.NegeriProgress.getGlobalSummary();
    $('menu-crystal-count').textContent = `${g.crystals} / 6 Kristal`;
    $('menu-score-total').textContent = `${g.totalScore} Poin`;
  }

  function renderWorldsGrid() {
    const grid = $('worlds-grid');
    grid.innerHTML = '';
    window.NegeriWorlds.WORLDS.forEach(w => {
      const totals = window.NegeriProgress.getWorldTotals(w.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'world-card text-left rounded-2xl p-4 border-4 bg-white/95 shadow-lg hover:-translate-y-1 transition active:scale-95';
      card.style.borderColor = w.color;
      card.innerHTML = `
        <div class="flex items-start justify-between gap-3">
          <div class="shrink-0">${w.svgIcon}</div>
          <span class="px-2.5 py-1 rounded-full text-xs font-extrabold text-white" style="background:${w.color}">
            ${totals.completedCount}/20 Stage
          </span>
        </div>
        <h3 class="mt-3 text-lg font-extrabold text-slate-900 leading-tight">${w.name}</h3>
        <div class="text-xs font-bold mt-0.5" style="color:${w.dark}">${w.worldTitle}</div>
        <p class="mt-2 text-xs text-slate-600 leading-relaxed">${w.description}</p>
        <div class="mt-3 flex items-center justify-between text-xs font-bold">
          <span class="text-slate-700">Skor: ${totals.totalScore}</span>
          <span class="${totals.crystalObtained ? 'text-amber-600' : 'text-slate-400'}">
            ${totals.crystalObtained ? 'Kristal Diperoleh' : 'Kristal Terkunci'}
          </span>
        </div>
      `;
      card.addEventListener('click', () => {
        window.NegeriAudio.playClick();
        activeWorldId = w.id;
        window.NegeriProgress.setSelectedWorld(w.id);
        showScreen('stages');
      });
      grid.appendChild(card);
    });
  }

  /* Peta Petualangan 20 Stages (Jalur Melengkung SVG + Dekorasi, Bukan Grid Biasa) */
  function renderStageMap(worldId) {
    const world = window.NegeriWorlds.getWorldById(worldId);
    const wp = window.NegeriProgress.getWorldProgress(worldId);
    const totals = window.NegeriProgress.getWorldTotals(worldId);

    $('stages-world-title').textContent = world.name;
    $('stages-world-subtitle').textContent = `${world.worldTitle} | ${totals.completedCount}/20 Selesai | ${totals.totalScore} Poin`;
    const banner = $('stages-header-banner');
    banner.style.background = `linear-gradient(135deg, ${world.color}, ${world.dark})`;

    const mapWrap = $('adventure-map');
    const nodes = [];
    const mapW = 1480;
    const mapH = 380;

    for (let i = 1; i <= 20; i++) {
      const col = i - 1;
      const x = 68 + col * 70;
      const wave = Math.sin(col * 0.65) * 86 + (i === 20 ? -18 : 0);
      const y = 195 + wave;
      nodes.push({ num: i, x, y });
    }

    // Buat path jalan setapak melengkung
    let pathD = `M ${nodes[0].x} ${nodes[0].y}`;
    for (let i = 1; i < nodes.length; i++) {
      const prev = nodes[i - 1];
      const curr = nodes[i];
      const mx = (prev.x + curr.x) / 2;
      pathD += ` Q ${mx} ${prev.y} ${curr.x} ${curr.y}`;
    }

    // Dekorasi pohon, rumah kecil, jembatan SVG
    const decorsSvg = [
      { x: 110, y: 78 }, { x: 340, y: 315 }, { x: 520, y: 74 }, { x: 760, y: 318 },
      { x: 960, y: 78 }, { x: 1190, y: 310 }, { x: 1320, y: 76 }
    ].map(d => `
      <g transform="translate(${d.x}, ${d.y})">
        <rect x="-5" y="0" width="10" height="22" fill="#78350f"/>
        <rect x="-18" y="-22" width="36" height="26" rx="4" fill="${world.hillNear}"/>
        <rect x="-12" y="-34" width="24" height="16" rx="4" fill="${world.groundTop}"/>
      </g>
    `).join('');

    const housesSvg = [
      { x: 220, y: 310 }, { x: 840, y: 80 }, { x: 1410, y: 120 }
    ].map((h, idx) => `
      <g transform="translate(${h.x}, ${h.y})">
        <rect x="-20" y="0" width="40" height="28" fill="#fef3c7" stroke="#78350f" stroke-width="2"/>
        <polygon points="-26,2 0,-22 26,2" fill="${idx === 2 ? '#7c3aed' : world.color}"/>
        <rect x="-6" y="10" width="12" height="18" fill="#92400e"/>
      </g>
    `).join('');

    const nodesHtml = nodes.map(n => {
      const unlocked = n.num <= wp.unlockedStage;
      const done = Boolean(wp.completedStages[String(n.num)]);
      const isFinal = n.num === 20;
      const label = n.num <= 5 ? 'Pengenalan' : n.num <= 10 ? 'Dasar' : n.num <= 15 ? 'Menengah' : n.num <= 19 ? 'Lanjutan' : 'BOSS';
      const bg = done ? '#16a34a' : unlocked ? (isFinal ? '#7c3aed' : world.color) : '#64748b';
      const ring = unlocked && !done ? 'ring-4 ring-yellow-300' : '';
      return `
        <button type="button"
          class="stage-node absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center rounded-2xl border-4 border-white shadow-xl text-white font-black transition ${unlocked ? 'hover:scale-110 active:scale-95 cursor-pointer' : 'opacity-75 cursor-not-allowed'} ${ring}"
          style="left:${n.x}px; top:${n.y}px; width:${isFinal ? 68 : 54}px; height:${isFinal ? 68 : 54}px; background:${bg}"
          data-stage="${n.num}" ${unlocked ? '' : 'disabled'}>
          <span class="text-sm leading-none">${isFinal ? '20' : String(n.num).padStart(2, '0')}</span>
          <span class="text-[9px] font-bold uppercase tracking-tight mt-0.5">${done ? 'SELESAI' : unlocked ? label : 'KUNCI'}</span>
        </button>
      `;
    }).join('');

    mapWrap.innerHTML = `
      <div class="relative" style="width:${mapW}px; height:${mapH}px; background:linear-gradient(180deg, ${world.bgMid} 0%, ${world.bgBottom} 100%); border-radius:20px;">
        <svg width="${mapW}" height="${mapH}" class="absolute inset-0 pointer-events-none">
          ${decorsSvg}
          ${housesSvg}
          <path d="${pathD}" fill="none" stroke="#92400e" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" opacity="0.35"/>
          <path d="${pathD}" fill="none" stroke="#fde68a" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="14 10"/>
        </svg>
        ${nodesHtml}
      </div>
    `;

    mapWrap.querySelectorAll('.stage-node').forEach(btn => {
      btn.addEventListener('click', () => {
        const sNum = Number(btn.getAttribute('data-stage'));
        window.NegeriAudio.playClick();
        activeStageNum = sNum;
        showScreen('play');
        engine.resize();
        engine.startStage(worldId, sNum);
      });
    });
  }

  let charPreviewRaf = null;
  let rikoPreviewView = 'front';
  function stopCharacterPreviewLoop() {
    if (charPreviewRaf) {
      cancelAnimationFrame(charPreviewRaf);
      charPreviewRaf = null;
    }
  }

  let rikoPreviewState = 'idle';
  let rikoPreviewAnimStart = 0;

  function renderCharacterScreen() {
    stopCharacterPreviewLoop();
    const cv = $('riko-preview-canvas');
    if (!cv) return;
    const hero = window.NegeriWorlds.HERO_RAFA;
    if (hero) {
      if ($('riko-name')) $('riko-name').textContent = hero.name;
      if ($('riko-desc')) $('riko-desc').textContent = hero.desc;
    }

    const viewBtns = document.querySelectorAll('#riko-view-btns button');
    viewBtns.forEach(btn => {
      const active = btn.getAttribute('data-view') === rikoPreviewView;
      btn.classList.toggle('bg-amber-300', active);
      btn.classList.toggle('bg-white', !active);
      btn.onclick = () => {
        window.NegeriAudio.playClick();
        rikoPreviewView = btn.getAttribute('data-view') || 'front';
        viewBtns.forEach(b => {
          const isAct = b.getAttribute('data-view') === rikoPreviewView;
          b.classList.toggle('bg-amber-300', isAct);
          b.classList.toggle('bg-white', !isAct);
        });
      };
    });

    const animBtns = document.querySelectorAll('#riko-anim-btns button');
    animBtns.forEach(btn => {
      const active = btn.getAttribute('data-anim') === rikoPreviewState;
      btn.classList.toggle('bg-sky-400', active);
      btn.classList.toggle('text-white', active);
      btn.classList.toggle('bg-white', !active);
      btn.classList.toggle('text-slate-900', !active);
      btn.onclick = () => {
        window.NegeriAudio.playClick();
        rikoPreviewState = btn.getAttribute('data-anim') || 'idle';
        rikoPreviewAnimStart = performance.now();
        animBtns.forEach(b => {
          const isAct = b.getAttribute('data-anim') === rikoPreviewState;
          b.classList.toggle('bg-sky-400', isAct);
          b.classList.toggle('text-white', isAct);
          b.classList.toggle('bg-white', !isAct);
          b.classList.toggle('text-slate-900', !isAct);
        });
      };
    });

    const startT = performance.now();
    rikoPreviewAnimStart = startT;
    const ctx = cv.getContext('2d');
    const tickPreview = (now) => {
      if (currentScreen !== 'character') {
        stopCharacterPreviewLoop();
        return;
      }
      const t = (now - startT) / 1000;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, cv.width, cv.height);

      // Dekorasi latar pixel dunia sederhana di kotak preview
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(0, 0, cv.width, 64);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(16, 18, 42, 12);
      ctx.fillRect(26, 10, 22, 10);
      ctx.fillRect(122, 26, 40, 12);
      ctx.fillRect(130, 18, 22, 10);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(0, 174, cv.width, 26);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(0, 174, cv.width, 4);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, 186, cv.width, 14);

      // Bintang pixel kecil berkilau
      if (Math.sin(t * 2.5) > 0) {
        ctx.fillStyle = '#fde047';
        ctx.fillRect(28, 72, 6, 6);
        ctx.fillRect(148, 86, 5, 5);
      }

      ctx.save();
      ctx.translate(90, 174);
      ctx.scale(1.3, 1.3);
      window.NegeriPlayer.drawRafa(ctx, rikoPreviewState, (now - rikoPreviewAnimStart) / 1000, rikoPreviewView);
      ctx.restore();
      charPreviewRaf = requestAnimationFrame(tickPreview);
    };
    charPreviewRaf = requestAnimationFrame(tickPreview);
  }

    function syncSettingsUI() {
    const s = window.NegeriProgress.state.settings;
    $('setting-volume').value = Math.round(s.volume * 100);
    $('setting-volume-label').textContent = `${Math.round(s.volume * 100)}%`;
    $('setting-muted').checked = s.muted;
    $('setting-music').checked = s.music;
    $('setting-touch').value = s.showTouchControls;
  }

  function renderProgressScreen() {
    const g = window.NegeriProgress.getGlobalSummary();
    $('prog-total-score').textContent = g.totalScore;
    $('prog-total-crystals').textContent = `${g.crystals} / 6`;
    $('prog-total-stages').textContent = `${g.totalCompleted} / 120`;
    const totalAns = g.totalCorrect + g.totalWrong;
    $('prog-accuracy').textContent = totalAns > 0 ? `${Math.round((g.totalCorrect / totalAns) * 100)}%` : '0%';

    const list = $('progress-worlds-list');
    list.innerHTML = '';
    window.NegeriWorlds.WORLDS.forEach(w => {
      const t = window.NegeriProgress.getWorldTotals(w.id);
      const row = document.createElement('div');
      row.className = 'rounded-2xl bg-white/95 p-4 border-2 shadow flex flex-wrap items-center justify-between gap-3';
      row.style.borderColor = w.color;
      row.innerHTML = `
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black" style="background:${w.color}">
            ${t.completedCount}
          </div>
          <div>
            <div class="font-extrabold text-slate-900">${w.name}</div>
            <div class="text-xs text-slate-600">${w.worldTitle} | Stage terbuka: ${t.unlockedStage}/20</div>
          </div>
        </div>
        <div class="flex items-center gap-4 text-xs font-bold">
          <span class="text-emerald-700">Benar: ${t.totalCorrect}</span>
          <span class="text-rose-600">Salah: ${t.totalWrong}</span>
          <span class="text-sky-700">Akurasi: ${t.accuracy}%</span>
          <span class="px-2.5 py-1 rounded-full ${t.crystalObtained ? 'bg-amber-200 text-amber-900' : 'bg-slate-200 text-slate-600'}">
            ${t.crystalObtained ? 'Kristal OK' : 'Belum Selesai'}
          </span>
        </div>
      `;
      list.appendChild(row);
    });
  }

  /* ================== MODAL PAPAN PERTANYAAN (ATURAN ENTER & KUNCI) ================== */
  function openBoardQuestion(board) {
    gameState = 'QUESTION_OPEN';
    updateTouchVisibility();
    qModalState = {
      open: true,
      mode: 'board',
      targetRef: board,
      queue: [board.question],
      queueIdx: 0,
      selectedAnswer: '',
      wordOrderPicked: [],
      locked: false,
      submitting: false,
      canAdvanceWithEnter: false
    };
    renderQuestionModal();
  }

  function openVillagerQuestions(villager) {
    gameState = 'QUESTION_OPEN';
    updateTouchVisibility();
    const remaining = villager.questions.filter(q => !window.NegeriProgress.isAnswerLocked(activeWorldId, q.id));
    if (remaining.length === 0) {
      villager.rescued = true;
      engine.checkAllVillagersRescued();
      engine.setPaused(false);
      return;
    }
    qModalState = {
      open: true,
      mode: 'villager',
      targetRef: villager,
      queue: remaining,
      queueIdx: 0,
      selectedAnswer: '',
      wordOrderPicked: [],
      locked: false,
      submitting: false,
      canAdvanceWithEnter: false
    };
    renderQuestionModal();
  }

  function renderQuestionModal() {
    const modal = $('question-modal');
    const q = qModalState.queue[qModalState.queueIdx];
    if (!q) return;

    modal.classList.remove('hidden');
    window.NegeriAnim.playQuestionEntrance();

    $('q-header-badge').textContent =
      qModalState.mode === 'villager'
        ? `SELAMATKAN ${qModalState.targetRef.name.toUpperCase()} (${qModalState.queueIdx + 1}/${qModalState.queue.length})`
        : 'PAPAN PERTANYAAN';

    $('q-text').textContent = q.q;
    $('q-hint-svg').innerHTML = q.svgHint || '';
    $('q-feedback').classList.add('hidden');
    $('q-ready-badge').classList.add('hidden');
    $('q-submit-btn').classList.remove('hidden');
    $('q-submit-btn').disabled = true;
    $('q-continue-btn').classList.add('hidden');

    const area = $('q-input-area');
    area.innerHTML = '';

    if (q.type === 'multiple_choice' || q.type === 'true_false') {
      const wrap = document.createElement('div');
      wrap.className = 'grid grid-cols-1 sm:grid-cols-2 gap-3';
      q.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'q-opt-btn rounded-xl border-3 border-slate-300 bg-slate-50 px-4 py-3 text-left font-bold text-slate-800 hover:border-sky-500 hover:bg-sky-50 transition';
        btn.textContent = opt;
        btn.addEventListener('click', () => {
          if (qModalState.locked || qModalState.submitting) return;
          window.NegeriAudio.playClick();
          qModalState.selectedAnswer = opt;
          wrap.querySelectorAll('.q-opt-btn').forEach(b => {
            b.classList.remove('border-sky-600', 'bg-sky-100', 'ring-2', 'ring-sky-300');
          });
          btn.classList.add('border-sky-600', 'bg-sky-100', 'ring-2', 'ring-sky-300');
          updateReadyState();
        });
        wrap.appendChild(btn);
      });
      area.appendChild(wrap);
    } else if (q.type === 'fill_blank') {
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.id = 'q-text-input';
      inp.placeholder = q.placeholder || 'Ketik jawabanmu...';
      inp.className = 'w-full rounded-xl border-3 border-sky-400 bg-white px-4 py-3 text-lg font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-sky-200';
      inp.addEventListener('input', () => {
        if (qModalState.locked || qModalState.submitting) return;
        qModalState.selectedAnswer = inp.value.trim();
        updateReadyState();
      });
      area.appendChild(inp);
      setTimeout(() => inp.focus(), 60);
    } else if (q.type === 'word_order') {
      const display = document.createElement('div');
      display.id = 'q-word-display';
      display.className = 'mb-3 min-h-[48px] rounded-xl border-2 border-dashed border-sky-400 bg-sky-50 px-4 py-2 text-2xl font-black tracking-widest text-sky-900 text-center';
      display.textContent = '_ _ _';

      const tileRow = document.createElement('div');
      tileRow.className = 'flex flex-wrap justify-center gap-2';
      q.tiles.forEach((ch, idx) => {
        const tb = document.createElement('button');
        tb.type = 'button';
        tb.className = 'q-tile px-4 py-2.5 rounded-xl border-2 border-amber-500 bg-amber-100 font-black text-xl text-amber-900 shadow hover:bg-amber-200 active:scale-95';
        tb.textContent = ch;
        tb.addEventListener('click', () => {
          if (qModalState.locked || qModalState.submitting) return;
          if (tb.disabled) return;
          window.NegeriAudio.playClick();
          tb.disabled = true;
          tb.classList.add('opacity-40');
          qModalState.wordOrderPicked.push({ ch, idx });
          qModalState.selectedAnswer = qModalState.wordOrderPicked.map(x => x.ch).join('');
          display.textContent = qModalState.selectedAnswer;
          updateReadyState();
        });
        tileRow.appendChild(tb);
      });

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'mt-3 text-xs font-bold text-slate-500 underline';
      resetBtn.textContent = 'Ulangi Susunan Huruf (sebelum Enter)';
      resetBtn.addEventListener('click', () => {
        if (qModalState.locked || qModalState.submitting) return;
        qModalState.wordOrderPicked = [];
        qModalState.selectedAnswer = '';
        display.textContent = '_ _ _';
        tileRow.querySelectorAll('.q-tile').forEach(b => {
          b.disabled = false;
          b.classList.remove('opacity-40');
        });
        updateReadyState();
      });

      area.appendChild(display);
      area.appendChild(tileRow);
      area.appendChild(resetBtn);
    }
  }

  function updateReadyState() {
    const ready = qModalState.selectedAnswer.length > 0 && !qModalState.locked;
    $('q-ready-badge').classList.toggle('hidden', !ready);
    $('q-submit-btn').disabled = !ready;
  }

  /* FUNGSI TUNGGAL SUBMIT / ENTER DENGAN PENGUNCIAN & ANTI DOUBLE-SUBMIT */
  function submitCurrentAnswer() {
    if (!qModalState.open || qModalState.locked || qModalState.submitting) return;
    if (!qModalState.selectedAnswer || qModalState.selectedAnswer.trim().length === 0) return;

    qModalState.submitting = true;
    qModalState.locked = true;
    gameState = 'ANSWER_RESULT';
    updateTouchVisibility();

    const q = qModalState.queue[qModalState.queueIdx];
    const userAns = qModalState.selectedAnswer.trim();
    const isCorrect = userAns.toLowerCase() === String(q.answer).trim().toLowerCase();

    // Simpan ke LocalStorage (tidak bisa diubah lagi)
    window.NegeriProgress.recordAnswer(activeWorldId, q.id, userAns, isCorrect);
    engine.handleQuestionResult(isCorrect);

    if (qModalState.mode === 'board') {
      qModalState.targetRef.answered = true;
      qModalState.targetRef.isCorrect = isCorrect;
    }

    // Kunci seluruh input
    $('q-input-area').querySelectorAll('button, input').forEach(el => {
      el.disabled = true;
      el.classList.add('opacity-75', 'cursor-not-allowed');
    });

    $('q-ready-badge').classList.add('hidden');
    $('q-submit-btn').classList.add('hidden');
    $('q-continue-btn').classList.remove('hidden');

    const fb = $('q-feedback');
    fb.classList.remove('hidden');
    if (isCorrect) {
      window.NegeriAudio.playCorrect();
      spawnFlyingStar();
      const cb = $('hud-check-box');
      if (cb) {
        $('hud-check-icon').innerHTML = window.NegeriPixel.checkSVG();
        cb.classList.remove('hud-flash-correct', 'hud-flash-wrong');
        void cb.offsetWidth;
        cb.classList.add('hud-flash-correct');
      }
      fb.className = 'mt-4 border-4 border-emerald-700 bg-emerald-100 p-3 text-emerald-950';
      fb.innerHTML = `<div class="font-black text-lg">CORRECT! (+100 Poin)</div><div class="text-sm mt-1">${q.explain}</div>`;
      window.NegeriAnim.pop(fb, 1.05);
    } else {
      window.NegeriAudio.playIncorrect();
      const cbw = $('hud-check-box');
      if (cbw) {
        $('hud-check-icon').innerHTML = window.NegeriPixel.crossSVG();
        cbw.classList.remove('hud-flash-correct', 'hud-flash-wrong');
        void cbw.offsetWidth;
        cbw.classList.add('hud-flash-wrong');
        setTimeout(() => { if ($('hud-check-icon')) $('hud-check-icon').innerHTML = window.NegeriPixel.checkSVG(); }, 1200);
      }
      fb.className = 'mt-4 border-4 border-rose-700 bg-rose-100 p-3 text-rose-950';
      fb.innerHTML = `<div class="font-black text-lg">INCORRECT (+0 Poin)</div><div class="text-sm mt-1">Jawaban benar: <b>${q.answer}</b>. ${q.explain}</div>`;
      window.NegeriAnim.shake($('question-card'));
    }

    qModalState.submitting = false;
    qModalState.canAdvanceWithEnter = false;
    setTimeout(() => {
      if (qModalState.open && qModalState.locked) {
        qModalState.canAdvanceWithEnter = true;
      }
    }, 350);
  }

  function advanceAfterAnswer() {
    if (!qModalState.open || !qModalState.locked) return;
    if (qModalState.mode === 'villager' && qModalState.queueIdx < qModalState.queue.length - 1) {
      qModalState.queueIdx++;
      qModalState.selectedAnswer = '';
      qModalState.wordOrderPicked = [];
      qModalState.locked = false;
      qModalState.canAdvanceWithEnter = false;
      renderQuestionModal();
      return;
    }

    // Selesai papan atau 5 soal penduduk
    const mode = qModalState.mode;
    const target = qModalState.targetRef;
    qModalState.open = false;
    qModalState.canAdvanceWithEnter = false;
    window.NegeriAnim.panelOut($('question-modal'), $('question-card'), () => {
      gameState = 'GAMEPLAY';
      if (mode === 'villager') {
        target.rescued = true;
        window.NegeriAudio.playRescue();
        engine.spawnParticles(target.x + 22, target.y + 20, '#4ade80', 22);
        engine.checkAllVillagersRescued();
        if (!portraitLocked && !engine.paused) engine.setPaused(false);
      } else {
        if (!portraitLocked) engine.setPaused(false);
      }
      updateTouchVisibility();
    }, 'qExit');
  }

  function showCutscene(world) {
    $('cutscene-text').textContent =
      `Terima kasih telah menyelamatkan kami dari tawanan monster! Sekarang gerbang menuju arena ${world.bossName} telah terbuka. Bersiaplah merebut kembali ${world.crystalName}!`;
    $('cutscene-modal').classList.remove('hidden');
    window.NegeriAnim.panelIn($('cutscene-card'), 'cutscene');
  }

  function showStageCompleteModal(res) {
    const m = $('victory-modal');
    m.classList.remove('hidden');
    const title = res.isFinalStage ? 'WORLD COMPLETED!' : `STAGE ${String(res.stageNum).padStart(2, '0')} SELESAI!`;
    $('vic-title').textContent = title;
    $('vic-subtitle').textContent = res.isFinalStage
      ? `Selamat! Kamu berhasil mengalahkan ${res.world.bossName} dan memulihkan ${res.world.crystalName}!`
      : `Kerja bagus di ${res.world.worldTitle}! Stage berikutnya telah terbuka.`;
    const totalAns = res.correct + res.wrong;
    const acc = totalAns > 0 ? Math.round((res.correct / totalAns) * 100) : 0;
    window.NegeriAnim.animateNumber($('vic-score'), 0, res.score, 1.0);
    $('vic-correct').textContent = res.correct;
    $('vic-wrong').textContent = res.wrong;
    $('vic-accuracy').textContent = `${acc}%`;
    $('vic-next-btn').classList.toggle('hidden', res.stageNum >= 20);
    window.NegeriAnim.panelIn($('victory-card'), 'victory');
  }

  function spawnFlyingStar() {
    const target = $('hud-star-box');
    const star = document.createElement('div');
    star.className = 'flying-star';
    star.innerHTML = window.NegeriPixel.starSVG();
    star.style.left = `${Math.round(window.innerWidth / 2 - 11)}px`;
    star.style.top = `${Math.round(window.innerHeight / 2 - 11)}px`;
    document.body.appendChild(star);
    const rect = target ? target.getBoundingClientRect() : { left: 160, top: 20 };
    if (typeof window.gsap !== 'undefined') {
      window.gsap.to(star, {
        left: rect.left + 8,
        top: rect.top + 4,
        scale: 1.4,
        duration: 0.75,
        ease: 'power2.inOut',
        onComplete: () => star.remove()
      });
    } else {
      star.animate(
        [
          { left: star.style.left, top: star.style.top, transform: 'scale(1)' },
          { left: `${rect.left + 8}px`, top: `${rect.top + 4}px`, transform: 'scale(1.3)' }
        ],
        { duration: 750, easing: 'ease-in-out' }
      ).onfinish = () => star.remove();
    }
  }


  function checkTextOverflow() {
    const candidates = document.querySelectorAll('.pixel-btn, .title-section, .hud-box-stage');
    candidates.forEach(el => {
      if (el.offsetParent === null) return;
      if (el.scrollWidth > el.clientWidth + 4 && !el.dataset.autofit) {
        const cur = parseFloat(window.getComputedStyle(el).fontSize) || 12;
        if (cur > 9) {
          el.style.fontSize = Math.max(9, cur * 0.88) + 'px';
          el.dataset.autofit = '1';
        }
      }
    });
  }

  function init() {
    const canvas = $('game-canvas');
    engine = new window.NegeriGame.GameEngine(canvas, {
            onHudUpdate(hud) {
        const shortName = hud.worldName.length > 10 ? hud.worldName.slice(0, 10).toUpperCase() : hud.worldName.toUpperCase();
        $('hud-world').textContent = `${shortName} / STG ${String(hud.stageNum).padStart(2, '0')}`;
        $('hud-score').textContent = hud.score;
        if ($('hud-score-stars')) $('hud-score-stars').textContent = `x${Math.floor(hud.score / 100)}`;
        $('hud-coins').textContent = String(hud.coins).padStart(3, '0');
        if ($('hud-correct')) $('hud-correct').textContent = String(hud.correct || 0).padStart(2, '0');
        let heartsHtml = '';
        for (let i = 0; i < 3; i++) {
          heartsHtml += window.NegeriPixel.heartSVG(i < hud.hp);
        }
        $('hud-hp').innerHTML = heartsHtml;

        if (hud.boss) {
          $('boss-hud').classList.remove('hidden');
          $('boss-name').textContent = hud.boss.name;
          $('boss-hp-fill').style.width = `${Math.round((hud.boss.hp / hud.boss.maxHp) * 100)}%`;
        } else {
          $('boss-hud').classList.add('hidden');
        }
      },
            onInteractPrompt() {
        $('interact-prompt').classList.add('hidden');
      },
      onOpenBoard(board) { openBoardQuestion(board); },
      onOpenVillager(villager) { openVillagerQuestions(villager); },
      onVillagersCutscene(world) { showCutscene(world); },
      onStageComplete(res) { showStageCompleteModal(res); }
    });

    // Terapkan pengaturan audio tersimpan
    const s = window.NegeriProgress.state.settings;
    window.NegeriAudio.setVolume(s.volume);
    window.NegeriAudio.setMuted(s.muted);
    window.NegeriAudio.setMusicEnabled(s.music);

    // Resize listener
    const handleResize = () => {
      engine.resize();
      syncOrientationLock();
      updateTouchVisibility();
      checkTextOverflow();
    };
    window.addEventListener('orientationchange', () => setTimeout(handleResize, 120));
    window.addEventListener('resize', handleResize);
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => handleResize());
      ro.observe($('app-root'));
    }
    engine.resize();

    // Global Enter listener khusus untuk modal pertanyaan
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && qModalState.open) {
        e.preventDefault();
        if (!qModalState.locked) {
          submitCurrentAnswer();
        } else if (qModalState.canAdvanceWithEnter) {
          advanceAfterAnswer();
        }
      }
    });

    // Tombol Menu Utama
    $('btn-play').addEventListener('click', () => {
      window.NegeriAudio.init();
      window.NegeriAudio.playClick();
      showScreen('worlds');
    });
    $('btn-character').addEventListener('click', () => {
      window.NegeriAudio.init();
      window.NegeriAudio.playClick();
      showScreen('character');
    });
    $('btn-settings').addEventListener('click', () => {
      window.NegeriAudio.init();
      window.NegeriAudio.playClick();
      showScreen('settings');
    });
    $('btn-progress').addEventListener('click', () => {
      window.NegeriAudio.init();
      window.NegeriAudio.playClick();
      showScreen('progress');
    });
    $('btn-about').addEventListener('click', () => {
      window.NegeriAudio.init();
      window.NegeriAudio.playClick();
      showScreen('about');
    });

    // Tombol Back
    $('worlds-back').addEventListener('click', () => { window.NegeriAudio.playClick(); showScreen('menu');
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(() => setTimeout(checkTextOverflow, 150)); } });
    $('stages-back').addEventListener('click', () => { window.NegeriAudio.playClick(); showScreen('worlds'); });
    $('char-continue').addEventListener('click', () => { window.NegeriAudio.playClick(); showScreen('worlds'); });
    $('char-back').addEventListener('click', () => { window.NegeriAudio.playClick(); showScreen('menu');
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(() => setTimeout(checkTextOverflow, 150)); } });
    $('settings-back').addEventListener('click', () => { window.NegeriAudio.playClick(); showScreen(prevScreen || 'menu'); });
    $('progress-back').addEventListener('click', () => { window.NegeriAudio.playClick(); showScreen('menu');
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(() => setTimeout(checkTextOverflow, 150)); } });
    $('about-back').addEventListener('click', () => { window.NegeriAudio.playClick(); showScreen('menu');
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(() => setTimeout(checkTextOverflow, 150)); } });
    $('hud-exit').addEventListener('click', () => {
      if (qModalState.open) return; // Tidak boleh batal soal via BACK
      window.NegeriAudio.playClick();
      gameState = 'PAUSED';
      engine.setPaused(true);
      updateTouchVisibility();
      $('pause-modal').classList.remove('hidden');
      window.NegeriAnim.panelIn($('pause-card'), 'pause');
    });
    if ($('pause-resume-btn')) {
      $('pause-resume-btn').addEventListener('click', () => {
        window.NegeriAudio.playClick();
        $('pause-modal').classList.add('hidden');
        gameState = 'GAMEPLAY';
        if (!portraitLocked) engine.setPaused(false);
        updateTouchVisibility();
      });
    }
    if ($('pause-restart-btn')) {
      $('pause-restart-btn').addEventListener('click', () => {
        window.NegeriAudio.playClick();
        $('pause-modal').classList.add('hidden');
        gameState = 'GAMEPLAY';
        engine.startStage(activeWorldId, activeStageNum);
        updateTouchVisibility();
      });
    }
    if ($('pause-exit-btn')) {
      $('pause-exit-btn').addEventListener('click', () => {
        window.NegeriAudio.playClick();
        $('pause-modal').classList.add('hidden');
        engine.stop();
        qModalState.open = false;
        showScreen('stages');
      });
    }
    $('hud-mute').addEventListener('click', () => {
      const next = !window.NegeriProgress.state.settings.muted;
      window.NegeriProgress.updateSettings({ muted: next });
      window.NegeriAudio.setMuted(next);
      $('hud-mute').textContent = next ? 'OFF' : 'SFX';
    });

    // Kontrol Settings
    $('setting-volume').addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      $('setting-volume-label').textContent = `${e.target.value}%`;
      window.NegeriProgress.updateSettings({ volume: v });
      window.NegeriAudio.setVolume(v);
    });
    $('setting-muted').addEventListener('change', (e) => {
      window.NegeriProgress.updateSettings({ muted: e.target.checked });
      window.NegeriAudio.setMuted(e.target.checked);
    });
    $('setting-music').addEventListener('change', (e) => {
      window.NegeriProgress.updateSettings({ music: e.target.checked });
      window.NegeriAudio.setMusicEnabled(e.target.checked);
    });
    $('setting-touch').addEventListener('change', (e) => {
      window.NegeriProgress.updateSettings({ showTouchControls: e.target.value });
      updateTouchVisibility();
    });
    $('btn-reset-progress').addEventListener('click', () => {
      $('confirm-reset-modal').classList.remove('hidden');
    });
    $('confirm-reset-cancel').addEventListener('click', () => {
      $('confirm-reset-modal').classList.add('hidden');
    });
    $('confirm-reset-yes').addEventListener('click', () => {
      window.NegeriProgress.resetAll();
      $('confirm-reset-modal').classList.add('hidden');
      syncSettingsUI();
      updateMenuBadge();
      window.NegeriAudio.playClick();
    });

    // Tombol modal soal
    $('q-submit-btn').addEventListener('click', () => submitCurrentAnswer());
    $('q-continue-btn').addEventListener('click', () => advanceAfterAnswer());

    // Cutscene & Victory
    $('cutscene-ok-btn').addEventListener('click', () => {
      $('cutscene-modal').classList.add('hidden');
      engine.setPaused(false);
    });
    $('vic-map-btn').addEventListener('click', () => {
      $('victory-modal').classList.add('hidden');
      showScreen('stages');
    });
    $('vic-next-btn').addEventListener('click', () => {
      $('victory-modal').classList.add('hidden');
      activeStageNum = Math.min(20, activeStageNum + 1);
      showScreen('play');
      engine.resize();
      engine.startStage(activeWorldId, activeStageNum);
    });

    // Touch controls Android
    engine.controls.bindTouchButton($('tc-left'), 'left');
    engine.controls.bindTouchButton($('tc-right'), 'right');
    engine.controls.bindTouchButton($('tc-jump'), 'jump');
    engine.controls.bindTouchButton($('tc-interact'), 'interact');

    // Render ikon pixel HUD & Rotate Phone SVG
    if ($('hud-coin-icon')) $('hud-coin-icon').innerHTML = window.NegeriPixel.coinSVG();
    if ($('hud-check-icon')) $('hud-check-icon').innerHTML = window.NegeriPixel.checkSVG();
    if ($('hud-star-icon')) $('hud-star-icon').innerHTML = window.NegeriPixel.starSVG();
    if ($('rotate-phone-svg')) $('rotate-phone-svg').innerHTML = window.NegeriPixel.rotatePhoneSVG();
    document.querySelectorAll('.back-arrow-slot').forEach(el => { el.innerHTML = window.NegeriPixel.arrowBackSVG(); });

    // Fullscreen API toggle (hanya saat diklik pengguna)
    if ($('hud-fs')) {
      $('hud-fs').addEventListener('click', () => {
        window.NegeriAudio.playClick();
        const doc = document;
        const root = document.documentElement;
        if (!doc.fullscreenElement && !doc.webkitFullscreenElement) {
          const req = root.requestFullscreen || root.webkitRequestFullscreen;
          if (req) req.call(root).catch(() => {});
          if (screen.orientation && screen.orientation.lock) {
            screen.orientation.lock('landscape').catch(() => {});
          }
        } else {
          const ex = doc.exitFullscreen || doc.webkitExitFullscreen;
          if (ex) ex.call(doc).catch(() => {});
        }
      });
    }

    // Bind D-pad Up & Down visually + X dual submit ketika modal soal terbuka
    const tcUp = $('tc-up');
    const tcDown = $('tc-down');
    if (tcUp) {
      tcUp.addEventListener('touchstart', (e) => { e.preventDefault(); tcUp.classList.add('is-pressed'); engine.controls.jumpBuffer = 0.14; }, { passive: false });
      tcUp.addEventListener('touchend', (e) => { e.preventDefault(); tcUp.classList.remove('is-pressed'); }, { passive: false });
      tcUp.addEventListener('mousedown', () => tcUp.classList.add('is-pressed'));
      tcUp.addEventListener('mouseup', () => tcUp.classList.remove('is-pressed'));
    }
    if (tcDown) {
      tcDown.addEventListener('touchstart', (e) => { e.preventDefault(); tcDown.classList.add('is-pressed'); }, { passive: false });
      tcDown.addEventListener('touchend', (e) => { e.preventDefault(); tcDown.classList.remove('is-pressed'); }, { passive: false });
      tcDown.addEventListener('mousedown', () => tcDown.classList.add('is-pressed'));
      tcDown.addEventListener('mouseup', () => tcDown.classList.remove('is-pressed'));
    }

    // Tombol X hanya aktif saat GAMEPLAY (disembunyikan selama papan pertanyaan terbuka)

    // Mulai di main menu
    showScreen('menu');
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(() => setTimeout(checkTextOverflow, 150)); }

    // Mulai musik menu saat sentuhan/klik pertama
    const unlockAudio = () => {
      window.NegeriAudio.init();
      window.NegeriAudio.startMusic('menu');
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio);
    window.addEventListener('keydown', unlockAudio);
  }

  window.addEventListener('load', init);
})();


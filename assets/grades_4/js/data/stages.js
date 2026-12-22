/* Generator 20 Stages Petualangan & Stage 20 Final (Rescue + Boss Arena) */
(function () {
  function seededRand(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function buildStage(worldId, stageNum) {
    const world = window.NegeriWorlds.getWorldById(worldId);
    const groundY = 470;
    const worldH = 560;
    const questions = window.NegeriQuestions.getQuestionsForStage(worldId, stageNum);

    if (stageNum === 20) {
      return buildFinalStage20(world, groundY, worldH, questions);
    }

    const seed = worldId.split('').reduce((a, c) => a + c.charCodeAt(0), 0) * 31 + stageNum * 97;
    const rand = seededRand(seed);

    const numBoards = questions.length;
    const segmentW = 540;
    const worldW = 360 + numBoards * segmentW + 520;

    const solids = [];
    const movingPlatforms = [];
    const questionBlocks = [];
    const coins = [];
    const stars = [];
    const enemies = [];
    const boards = [];
    const decors = [];

    // Ground awal aman
    solids.push({ x: 0, y: groundY, w: 520, h: worldH - groundY + 120, solid: true, kind: 'ground' });
    decors.push({ x: 110, y: groundY, type: 'house' });
    decors.push({ x: 280, y: groundY, type: 'tree' });

    let cursorX = 520;
    for (let i = 0; i < numBoards; i++) {
      // Kadang ada lubang kecil dengan jembatan/platform agar terasa petualangan platformer
      const hasGap = stageNum >= 1 && (i % 2 === 1 || stageNum >= 7);
      if (hasGap) {
        const gapW = Math.min(180, 110 + stageNum * 3);
        // Platform bantu di atas lubang (variasi moving horizontal/vertical & small)
        if (i % 3 === 1 && stageNum >= 4) {
          movingPlatforms.push({
            x: cursorX + 18,
            y: groundY - 64,
            w: 108,
            h: 22,
            axis: 'x',
            startX: cursorX + 8,
            endX: Math.max(cursorX + 40, cursorX + gapW - 108),
            speed: 62 + Math.min(36, stageNum * 2.5),
            dir: 1,
            dx: 0,
            dy: 0,
            oneWay: true,
            kind: 'moving'
          });
        } else if (i % 3 === 2 && stageNum >= 6) {
          movingPlatforms.push({
            x: cursorX + gapW / 2 - 38,
            y: groundY - 68,
            w: 76,
            h: 20,
            axis: 'y',
            startY: groundY - 96,
            endY: groundY - 38,
            speed: 42,
            dir: 1,
            dx: 0,
            dy: 0,
            oneWay: true,
            kind: 'moving'
          });
        } else {
          solids.push({
            x: cursorX + gapW / 2 - 40,
            y: groundY - 58,
            w: 80,
            h: 20,
            oneWay: true,
            kind: 'small'
          });
        }
        // Koin melengkung di atas lubang
        for (let c = 0; c < 3; c++) {
          coins.push({
            x: cursorX + 26 + c * 38,
            y: groundY - 122 - (c === 1 ? 26 : 0),
            r: 11,
            collected: false
          });
        }
        cursorX += gapW;
      }

      // Tanah utama segmen
      const segW = segmentW;
      solids.push({ x: cursorX, y: groundY, w: segW, h: worldH - groundY + 120, solid: true, kind: 'ground' });

      // Platform bertingkat variatif untuk eksplorasi (floating, disappear, bounce, static)
      const platX = cursorX + 95;
      const platY = groundY - 105 - Math.round(rand() * 35);
      if (i % 4 === 0) {
        solids.push({
          x: platX, y: platY, baseY: platY, w: 140, h: 24,
          oneWay: true, kind: 'floating',
          bobPhase: rand() * Math.PI * 2, dipOffset: 0, dy: 0
        });
      } else if (i % 4 === 1) {
        solids.push({
          x: platX, y: platY, w: 120, h: 22,
          oneWay: true, kind: 'disappear',
          state: 'solid', timer: 0
        });
      } else if (i % 4 === 2) {
        solids.push({ x: platX, y: platY, w: 135, h: 24, oneWay: true, kind: 'platform' });
        solids.push({
          x: cursorX + 36, y: groundY - 18, w: 52, h: 18,
          oneWay: true, kind: 'bounce', compress: 0
        });
      } else {
        solids.push({ x: platX, y: platY, w: 145, h: 24, oneWay: true, kind: 'platform' });
      }

      // Bintang di atas platform tinggi
      stars.push({ x: platX + 72, y: platY - 36, r: 14, collected: false });

      // Classic bumpable Question Block (?) di atas tanah
      questionBlocks.push({
        x: cursorX + 270,
        y: groundY - 122,
        w: 38,
        h: 38,
        used: false,
        bumpOffset: 0,
        bumpVel: 0,
        reward: i % 2 === 0 ? 'coin' : 'star'
      });

      // Dekorasi pagar & papan penunjuk
      decors.push({ x: cursorX + 18, y: groundY, type: 'fence' });
      if (i === 0) decors.push({ x: cursorX - 36, y: groundY, type: 'sign' });

      // Koin baris di atas platform
      coins.push({ x: platX + 26, y: platY - 28, r: 11, collected: false });
      coins.push({ x: platX + 118, y: platY - 28, r: 11, collected: false });

      // Papan pertanyaan fisik di dunia
      const boardX = cursorX + segW - 140;
      const q = questions[i];
      const alreadyLocked = window.NegeriProgress.isAnswerLocked(world.id, q.id);
      const savedAns = window.NegeriProgress.getSubmittedAnswer(world.id, q.id);
      boards.push({
        id: q.id,
        question: q,
        x: boardX,
        y: groundY - 68,
        w: 58,
        h: 68,
        answered: alreadyLocked,
        isCorrect: savedAns ? savedAns.isCorrect : false
      });

      // Musuh ramah anak (patroli di segmen)
      if (stageNum >= 2 && i < numBoards) {
        const enemyTypes = ['slime', 'beetle', 'bird'];
        const eType = enemyTypes[(stageNum + i) % (stageNum >= 8 ? 3 : 2)];
        const minX = cursorX + 60;
        const maxX = boardX - 90;
        if (maxX > minX + 40) {
          enemies.push({
            type: eType,
            x: minX + 30,
            y: eType === 'bird' ? groundY - 155 : groundY - 34,
            w: 38,
            h: 34,
            minX,
            maxX,
            vx: (eType === 'bird' ? 96 : 68) + Math.min(54, stageNum * 2.5),
            alive: true,
            animTime: rand() * 5
          });
        }
      }

      // Dekorasi khas dunia
      decors.push({ x: cursorX + 55, y: groundY, type: i % 2 === 0 ? 'tree' : 'theme' });
      decors.push({ x: cursorX + 275, y: groundY, type: i % 2 === 0 ? 'theme' : 'bush' });
      if (i % 2 === 1) decors.push({ x: cursorX + 365, y: groundY, type: 'house' });

      cursorX += segW;
    }

    // Area finish gerbang & bendera
    solids.push({ x: cursorX, y: groundY, w: 460, h: worldH - groundY + 120, solid: true, kind: 'ground' });
    decors.push({ x: cursorX + 250, y: groundY, type: 'house' });
    decors.push({ x: cursorX + 90, y: groundY, type: 'tree' });

    const goal = {
      x: cursorX + 185,
      y: groundY - 110,
      w: 58,
      h: 110
    };

    return {
      world,
      stageNum,
      isFinalStage: false,
      worldW: cursorX + 420,
      worldH,
      groundY,
      solids,
      movingPlatforms,
      questionBlocks,
      coins,
      stars,
      enemies,
      boards,
      villagers: [],
      gate: null,
      boss: null,
      crystal: null,
      decors,
      goal,
      questionsCount: questions.length
    };
  }

  function buildFinalStage20(world, groundY, worldH, questions) {
    const worldW = 3150;
    const solids = [
      { x: 0, y: groundY, w: worldW, h: worldH - groundY + 120, solid: true, kind: 'ground' },
      // Platform arena penyelamatan & bos
      { x: 280, y: groundY - 95, w: 120, h: 22, oneWay: true, kind: 'platform' },
      { x: 860, y: groundY - 105, w: 130, h: 22, oneWay: true, kind: 'platform' },
      { x: 1410, y: groundY - 95, w: 120, h: 22, oneWay: true, kind: 'platform' },
      // Platform arena bos
      { x: 2180, y: groundY - 125, w: 150, h: 22, oneWay: true, kind: 'platform' },
      { x: 2470, y: groundY - 155, w: 160, h: 22, oneWay: true, kind: 'platform' },
      { x: 2770, y: groundY - 125, w: 150, h: 22, oneWay: true, kind: 'platform' }
    ];

    const decors = [
      { x: 90, y: groundY, type: 'house' },
      { x: 240, y: groundY, type: 'tree' },
      { x: 700, y: groundY, type: 'theme' },
      { x: 1240, y: groundY, type: 'tree' },
      { x: 1740, y: groundY, type: 'theme' },
      { x: 2050, y: groundY, type: 'tree' },
      { x: 2940, y: groundY, type: 'house' }
    ];

    const coins = [];
    for (let i = 0; i < 12; i++) {
      coins.push({ x: 250 + i * 140, y: groundY - (i % 2 === 0 ? 50 : 120), r: 11, collected: false });
    }
    const stars = [
      { x: 340, y: groundY - 135, r: 14, collected: false },
      { x: 925, y: groundY - 145, r: 14, collected: false },
      { x: 1470, y: groundY - 135, r: 14, collected: false }
    ];

    // 3 Penduduk ditawan (masing-masing 5 soal dari 15 soal rangkuman)
    const villagerNames = ['Pak Tani Ceria', 'Ibu Pustaka', 'Kak Penjaga'];
    const villagers = [0, 1, 2].map(idx => {
      const slice = questions.slice(idx * 5, idx * 5 + 5).map((q, qi) => ({
        ...q,
        id: `${world.id}_s20_v${idx}_q${qi}_${q.id}`
      }));
      const allDone = slice.every(q => window.NegeriProgress.isAnswerLocked(world.id, q.id));
      return {
        index: idx,
        name: villagerNames[idx],
        x: 520 + idx * 540,
        y: groundY - 64,
        w: 44,
        h: 64,
        questions: slice,
        rescued: allDone,
        color: ['#2563eb', '#dc2626', '#16a34a'][idx]
      };
    });

    const allRescued = villagers.every(v => v.rescued);
    const gate = {
      x: 1920,
      y: groundY - 150,
      w: 38,
      h: 150,
      open: allRescued,
      solid: !allRescued
    };
    solids.push(gate);

    const boss = new window.NegeriBoss.Boss(world, 2000, worldW - 80, groundY);
    const crystal = {
      x: 2550,
      y: groundY - 95,
      w: 40,
      h: 54,
      visible: false,
      collected: false
    };

    return {
      world,
      stageNum: 20,
      isFinalStage: true,
      worldW,
      worldH,
      groundY,
      solids,
      movingPlatforms: [],
      questionBlocks: [],
      coins,
      stars,
      enemies: [],
      boards: [],
      villagers,
      gate,
      boss,
      crystal,
      decors,
      goal: null,
      questionsCount: 15
    };
  }

  window.NegeriStages = {
    buildStage
  };
})();


/* Sistem Penyimpanan Progres (LocalStorage) Terpisah per Materi */
(function () {
  const STORAGE_KEY = 'petualangan_negeri_ceria_v1';

  function createDefaultWorldProgress() {
    return {
      unlockedStage: 1,
      completedStages: {},   // { "1": { score, correct, wrong, stars, coins, completedAt } }
      submittedAnswers: {},  // { "<questionId>": { answer, isCorrect } }
      stage20: {
        rescuedVillagers: 0,
        villagerAnswers: {}, // { "<areaIndex>_<qIdx>": { answer, isCorrect } }
        totalScore: 0,
        correct: 0,
        wrong: 0
      },
      bossDefeated: false,
      crystalObtained: false
    };
  }

  function createDefaultState() {
    const worlds = {};
    window.NegeriWorlds.WORLDS.forEach(w => {
      worlds[w.id] = createDefaultWorldProgress();
    });
    return {
      selectedWorld: 'matematika',
      settings: {
        volume: 0.6,
        muted: false,
        music: true,
        showTouchControls: 'auto' // 'auto' | 'always' | 'off'
      },
      worlds
    };
  }

  class ProgressionManager {
    constructor() {
      this.state = this.load();
    }

    load() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return createDefaultState();
        const parsed = JSON.parse(raw);
        const def = createDefaultState();
        const merged = {
          selectedWorld: parsed.selectedWorld || def.selectedWorld,
          settings: Object.assign({}, def.settings, parsed.settings || {}),
          worlds: {}
        };
        window.NegeriWorlds.WORLDS.forEach(w => {
          const pw = (parsed.worlds && parsed.worlds[w.id]) || {};
          merged.worlds[w.id] = Object.assign(createDefaultWorldProgress(), pw, {
            completedStages: pw.completedStages || {},
            submittedAnswers: pw.submittedAnswers || {},
            stage20: Object.assign(createDefaultWorldProgress().stage20, pw.stage20 || {})
          });
        });
        return merged;
      } catch (e) {
        return createDefaultState();
      }
    }

    save() {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (e) {}
    }

    getWorldProgress(worldId) {
      if (!this.state.worlds[worldId]) {
        this.state.worlds[worldId] = createDefaultWorldProgress();
      }
      return this.state.worlds[worldId];
    }

    setSelectedWorld(worldId) {
      this.state.selectedWorld = worldId;
      this.save();
    }

    updateSettings(partial) {
      this.state.settings = Object.assign({}, this.state.settings, partial);
      this.save();
    }

    isAnswerLocked(worldId, questionId) {
      const wp = this.getWorldProgress(worldId);
      return Boolean(wp.submittedAnswers && wp.submittedAnswers[questionId]);
    }

    getSubmittedAnswer(worldId, questionId) {
      const wp = this.getWorldProgress(worldId);
      return wp.submittedAnswers[questionId] || null;
    }

    recordAnswer(worldId, questionId, answer, isCorrect) {
      const wp = this.getWorldProgress(worldId);
      if (wp.submittedAnswers[questionId]) return false; // cegah double submit
      wp.submittedAnswers[questionId] = { answer, isCorrect, ts: Date.now() };
      this.save();
      return true;
    }

    completeStage(worldId, stageNum, stats) {
      const wp = this.getWorldProgress(worldId);
      const key = String(stageNum);
      const prev = wp.completedStages[key];
      wp.completedStages[key] = {
        score: Math.max(prev ? prev.score : 0, stats.score || 0),
        correct: Math.max(prev ? prev.correct : 0, stats.correct || 0),
        wrong: prev ? Math.min(prev.wrong, stats.wrong || 0) : (stats.wrong || 0),
        stars: Math.max(prev ? prev.stars : 0, stats.stars || 0),
        coins: Math.max(prev ? prev.coins : 0, stats.coins || 0),
        completedAt: Date.now()
      };
      if (stageNum >= wp.unlockedStage && stageNum < 20) {
        wp.unlockedStage = stageNum + 1;
      }
      if (stageNum === 20 && stats.bossDefeated) {
        wp.bossDefeated = true;
        wp.crystalObtained = true;
      }
      this.save();
    }

    saveStage20Progress(worldId, rescuedVillagers, score, correct, wrong) {
      const wp = this.getWorldProgress(worldId);
      wp.stage20.rescuedVillagers = Math.max(wp.stage20.rescuedVillagers || 0, rescuedVillagers);
      wp.stage20.totalScore = Math.max(wp.stage20.totalScore || 0, score);
      wp.stage20.correct = Math.max(wp.stage20.correct || 0, correct);
      wp.stage20.wrong = wrong;
      this.save();
    }

    getWorldTotals(worldId) {
      const wp = this.getWorldProgress(worldId);
      const completedCount = Object.keys(wp.completedStages).length;
      let totalScore = 0;
      let totalCorrect = 0;
      let totalWrong = 0;
      Object.values(wp.submittedAnswers).forEach(ans => {
        if (ans.isCorrect) {
          totalCorrect++;
          totalScore += 100;
        } else {
          totalWrong++;
        }
      });
      const totalAnswered = totalCorrect + totalWrong;
      const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
      return {
        unlockedStage: wp.unlockedStage,
        completedCount,
        totalScore,
        totalCorrect,
        totalWrong,
        totalAnswered,
        accuracy,
        bossDefeated: wp.bossDefeated,
        crystalObtained: wp.crystalObtained
      };
    }

    getGlobalSummary() {
      let crystals = 0;
      let totalCompleted = 0;
      let totalScore = 0;
      let totalCorrect = 0;
      let totalWrong = 0;
      window.NegeriWorlds.WORLDS.forEach(w => {
        const t = this.getWorldTotals(w.id);
        if (t.crystalObtained) crystals++;
        totalCompleted += t.completedCount;
        totalScore += t.totalScore;
        totalCorrect += t.totalCorrect;
        totalWrong += t.totalWrong;
      });
      return { crystals, totalCompleted, totalScore, totalCorrect, totalWrong };
    }

    resetAll() {
      this.state = createDefaultState();
      this.save();
    }
  }

  window.NegeriProgress = new ProgressionManager();
})();

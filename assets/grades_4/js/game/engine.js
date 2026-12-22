/* Core Game Engine: Pure Retro 8-Bit Pixel Art Rendering, Parallax, Loop & Collision */
(function () {
  class GameEngine {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.cb = callbacks || {};
      this.camera = new window.NegeriCamera();
      this.controls = new window.NegeriControls();
      this.player = new window.NegeriPlayer.Player(80, 320);
      this.player.onDust = null;
      this.stage = null;
      this.running = false;
      this.paused = false;
      this.rafId = null;
      this.lastTime = 0;
      this.time = 0;
      this.mode = 'menu';
      this.particles = [];
      this.coinsCollected = 0;
      this.starsCollected = 0;
      this.stageScore = 0;
      this.stageCorrect = 0;
      this.stageWrong = 0;
      this.nearbyTarget = null;
      this.cutsceneShown = false;
      this.viewW = 960;
      this.viewH = 540;
      this.controls.attach();
    }

    resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth || window.innerWidth;
      const h = parent.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.canvas.style.width = w + 'px';
      this.canvas.style.height = h + 'px';
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.viewW = w;
      this.viewH = h;
      this.ctx.imageSmoothingEnabled = false;
    }

    startMenuLoop() {
      this.stop();
      this.mode = 'menu';
      this.paused = false;
      this.running = true;
      this.player.animState = 'idle';
      this.lastTime = performance.now();
      const tick = (now) => {
        if (!this.running) return;
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;
        this.time += dt;
        this.renderMenuBg();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    startStage(worldId, stageNum) {
      this.stop();
      this.mode = 'play';
      this.paused = false;
      this.running = true;
      this.stage = window.NegeriStages.buildStage(worldId, stageNum);
      this.player.reset(90, this.stage.groundY - this.player.h - 4);
      this.camera.reset(0, 0);
      this.controls.clearAll();
      this.particles = [];
      this.coinsCollected = 0;
      this.starsCollected = 0;
      this.stageScore = 0;
      this.stageCorrect = 0;
      this.stageWrong = 0;
      this.nearbyTarget = null;
      this.cutsceneShown = this.stage.isFinalStage && this.stage.villagers.every(v => v.rescued);

      if (!this.stage.isFinalStage) {
        this.stage.boards.forEach(b => {
          const sa = window.NegeriProgress.getSubmittedAnswer(worldId, b.id);
          if (sa) {
            if (sa.isCorrect) { this.stageCorrect++; this.stageScore += 100; }
            else this.stageWrong++;
          }
        });
      } else {
        this.stage.villagers.forEach(v => {
          v.questions.forEach(q => {
            const sa = window.NegeriProgress.getSubmittedAnswer(worldId, q.id);
            if (sa) {
              if (sa.isCorrect) { this.stageCorrect++; this.stageScore += 100; }
              else this.stageWrong++;
            }
          });
        });
      }

      this.emitHud();
      window.NegeriAudio.startMusic('play');

      this.lastTime = performance.now();
      const tick = (now) => {
        if (!this.running) return;
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;
        if (!this.paused) {
          this.updatePlay(dt);
        }
        this.renderPlay();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    setPaused(p) {
      this.paused = p;
      if (p) this.controls.clearAll();
    }

    spawnDust(x, y, facing, kind = 'walk', count = 2) {
      const palette = ['#e7e5e4', '#d6c7a9', '#a8a29e'];
      for (let i = 0; i < count; i++) {
        let vx = 0;
        let vy = -18 - Math.random() * 26;
        let size = 4;
        let life = 0.28 + Math.random() * 0.16;
        let ox = (Math.random() - 0.5) * 10;
        if (kind === 'walk') {
          vx = -facing * (18 + Math.random() * 28);
          vy = -14 - Math.random() * 18;
          size = i % 2 === 0 ? 4 : 3;
          life = 0.24 + Math.random() * 0.14;
        } else if (kind === 'run') {
          vx = -facing * (35 + Math.random() * 55);
          vy = -24 - Math.random() * 34;
          size = i % 2 === 0 ? 5 : 4;
          life = 0.30 + Math.random() * 0.16;
        } else if (kind === 'jump') {
          vx = (Math.random() - 0.5) * 70;
          vy = -12 - Math.random() * 28;
          size = i % 2 === 0 ? 5 : 4;
          life = 0.28 + Math.random() * 0.16;
        } else if (kind === 'land') {
          const dir = i % 2 === 0 ? -1 : 1;
          vx = dir * (28 + Math.random() * 62);
          vy = -22 - Math.random() * 36;
          size = i % 3 === 0 ? 6 : 4;
          life = 0.34 + Math.random() * 0.18;
          ox = dir * (4 + Math.random() * 8);
        }
        this.particles.push({
          x: x + ox,
          y: y - 2 - Math.random() * 3,
          vx,
          vy,
          life,
          maxLife: life,
          size,
          color: palette[i % palette.length]
        });
      }
    }

    spawnParticles(x, y, color, count = 12) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const spd = 65 + Math.random() * 150;
        this.particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 80,
          life: 0.45 + Math.random() * 0.3,
          maxLife: 0.75,
          size: i % 2 === 0 ? 6 : 4,
          color
        });
      }
    }

    updatePlay(dt) {
      this.time += dt;
      this.controls.update(dt);
      const st = this.stage;
      if (!st) return;

      st.movingPlatforms.forEach(mp => {
        const prevX = mp.x;
        const prevY = mp.y;
        if (mp.axis === 'y') {
          mp.y += mp.speed * mp.dir * dt;
          if (mp.y <= mp.startY) { mp.y = mp.startY; mp.dir = 1; }
          if (mp.y >= mp.endY) { mp.y = mp.endY; mp.dir = -1; }
        } else {
          mp.x += mp.speed * mp.dir * dt;
          if (mp.x <= mp.startX) { mp.x = mp.startX; mp.dir = 1; }
          if (mp.x >= mp.endX) { mp.x = mp.endX; mp.dir = -1; }
        }
        mp.dx = mp.x - prevX;
        mp.dy = mp.y - prevY;
      });

      // Update floating, bounce, and disappearing platforms
      st.solids.forEach(s => {
        if (s.kind === 'floating') {
          const prevY = s.y;
          const bob = Math.sin(this.time * 1.9 + (s.bobPhase || 0)) * 7;
          if (s.dipOffset > 0) s.dipOffset = Math.max(0, s.dipOffset - 22 * dt);
          s.y = s.baseY + bob + s.dipOffset;
          s.dy = s.y - prevY;
        } else if (s.kind === 'bounce') {
          if (s.compress > 0) s.compress = Math.max(0, s.compress - 4.5 * dt);
        } else if (s.kind === 'disappear') {
          if (s.state === 'shaking') {
            s.timer -= dt;
            if (s.timer <= 0) {
              s.state = 'gone';
              s.timer = 2.6;
              this.spawnDust(s.x + s.w / 2, s.y + 8, 1, 'land', 6);
            }
          } else if (s.state === 'gone') {
            s.timer -= dt;
            if (s.timer <= 0) {
              s.state = 'solid';
              s.timer = 0;
            }
          }
        }
      });

      const qBlocks = st.questionBlocks || [];
      const qSolids = qBlocks.map(qb => ({ x: qb.x, y: qb.y, w: qb.w, h: qb.h, solid: true, kind: 'qblock', ref: qb }));
      const allSolids = st.solids.concat(st.movingPlatforms, qSolids);
      const prevVy = this.player.vy;
      const fell = this.player.update(dt, this.controls, allSolids, st.worldW, st.worldH);
      if (this.player.hp <= 0 && !this.player.victoryMode) {
        this.deathTimer = (this.deathTimer || 0) + dt;
        if (this.deathTimer > 2 && !this.restarting) {
          this.restarting = true;
          const stg = this.stage;
          setTimeout(() => {
            this.restarting = false;
            this.deathTimer = 0;
            if (this.running && this.stage === stg) this.startStage(stg.world.id, stg.stageNum);
          }, 0);
        }
      }

      // Update bump animasi Question Block (?) dan deteksi sundulan dari bawah
      qBlocks.forEach(qb => {
        if (qb.bumpOffset < 0 || qb.bumpVel !== 0) {
          qb.bumpOffset += qb.bumpVel * dt;
          qb.bumpVel += 950 * dt;
          if (qb.bumpOffset >= 0) {
            qb.bumpOffset = 0;
            qb.bumpVel = 0;
          }
        }
        if (!qb.used && prevVy < -60) {
          const hitX = this.player.x + this.player.w > qb.x + 2 && this.player.x < qb.x + qb.w - 2;
          const hitBottom = Math.abs(this.player.y - (qb.y + qb.h)) <= 10;
          if (hitX && hitBottom) {
            qb.used = true;
            qb.bumpOffset = -1;
            qb.bumpVel = -180;
            if (qb.reward === 'star') {
              this.starsCollected++;
              window.NegeriAudio.playStar();
              this.spawnParticles(qb.x + qb.w / 2, qb.y - 6, '#fde047', 12);
            } else {
              this.coinsCollected += 3;
              window.NegeriAudio.playCoin();
              this.spawnParticles(qb.x + qb.w / 2, qb.y - 6, '#fbbf24', 10);
            }
            this.emitHud();
          }
        }
      });

      if (fell) {
        this.player.reset(Math.max(90, this.player.x - 240), st.groundY - 120);
        window.NegeriAudio.playDamage();
        this.camera.shake(6, 0.2);
      }

      const _sc = Math.max(0.45, Math.min(1.25, this.viewH / (st.groundY + 135)));
      this.camera.follow(this.player, this.viewW / _sc, st.worldW, dt);

      st.coins.forEach(c => {
        if (!c.collected) {
          const d = window.NegeriPhysics.distance(this.player.x + this.player.w / 2, this.player.y + this.player.h / 2, c.x, c.y);
          if (d < 34) {
            c.collected = true;
            this.coinsCollected++;
            window.NegeriAudio.playCoin();
            this.spawnParticles(c.x, c.y, '#fbbf24', 8);
            this.emitHud();
          }
        }
      });

      st.stars.forEach(s => {
        if (!s.collected) {
          const d = window.NegeriPhysics.distance(this.player.x + this.player.w / 2, this.player.y + this.player.h / 2, s.x, s.y);
          if (d < 38) {
            s.collected = true;
            this.starsCollected++;
            window.NegeriAudio.playStar();
            this.spawnParticles(s.x, s.y, '#fde047', 12);
            this.emitHud();
          }
        }
      });

      st.enemies.forEach(e => {
        if (!e.alive) return;
        e.animTime += dt;
        e.x += e.vx * dt;
        if (e.x <= e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
        if (e.x >= e.maxX) { e.x = e.maxX; e.vx = -Math.abs(e.vx); }
        if (e.type === 'bird') {
          e.y = st.groundY - 150 + Math.round(Math.sin(e.animTime * 3.5) * 4) * 4;
        }
        if (window.NegeriPhysics.overlap(this.player, e)) {
          const stomping = this.player.vy > 40 && (this.player.y + this.player.h - 14) <= e.y + 12;
          if (stomping) {
            e.alive = false;
            this.player.vy = -440;
            window.NegeriAudio.playStomp();
            this.spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#60a5fa', 12);
          } else {
            const kd = this.player.x < e.x ? -1 : 1;
            if (this.player.takeDamage(kd)) {
              this.camera.shake(6, 0.22);
              this.emitHud();
            }
          }
        }
      });

      this.nearbyTarget = null;
      if (!st.isFinalStage) {
        for (const b of st.boards) {
          if (b.answered) continue;
          const d = Math.abs((this.player.x + this.player.w / 2) - (b.x + b.w / 2));
          if (d < 78 && Math.abs(this.player.y - b.y) < 95) {
            this.nearbyTarget = { kind: 'board', ref: b, label: 'PAPANKUIS' };
            break;
          }
        }
        if (st.goal && window.NegeriPhysics.overlap(this.player, st.goal)) {
          this.handleStageComplete();
        }
      } else {
        for (const v of st.villagers) {
          if (v.rescued) continue;
          const d = Math.abs((this.player.x + this.player.w / 2) - (v.x + v.w / 2));
          if (d < 86) {
            this.nearbyTarget = { kind: 'villager', ref: v, label: 'SELAMATKAN' };
            break;
          }
        }
        if (st.boss && st.gate.open && !st.boss.defeated && this.player.x > 1990) {
          st.boss.activate();
        }
        if (st.boss) {
          st.boss.update(dt, this.player);
          if (st.boss.active && !st.boss.defeated) {
            if (window.NegeriPhysics.overlap(this.player, st.boss)) {
              const stomping = this.player.vy > 30 && (this.player.prevY + this.player.h) <= st.boss.y + 34;
              if (stomping) {
                if (st.boss.takeHit()) {
                  this.player.vy = -520;
                  this.camera.shake(8, 0.24);
                  this.spawnParticles(st.boss.x + st.boss.w / 2, st.boss.y + 18, '#fde047', 16);
                  if (st.boss.defeated) {
                    st.crystal.visible = true;
                    window.NegeriAudio.startMusic('play');
                  }
                  this.emitHud();
                }
              } else {
                const kd = this.player.x < st.boss.x ? -1 : 1;
                if (this.player.takeDamage(kd)) {
                  this.camera.shake(7, 0.2);
                  this.emitHud();
                }
              }
            }
          }
        }
        if (st.crystal && st.crystal.visible && !st.crystal.collected) {
          if (window.NegeriPhysics.overlap(this.player, st.crystal)) {
            st.crystal.collected = true;
            this.spawnParticles(st.crystal.x + 20, st.crystal.y + 20, st.world.crystalColor, 20);
            this.handleStageComplete(true);
          }
        }
      }

      if (this.cb.onInteractPrompt) this.cb.onInteractPrompt(this.nearbyTarget);

      if (this.controls.consumeInteract() && this.nearbyTarget) {
        this.player.triggerInteraction();
        window.NegeriAudio.playInteract();
        if (this.nearbyTarget.kind === 'board' && this.cb.onOpenBoard) {
          this.setPaused(true);
          this.cb.onOpenBoard(this.nearbyTarget.ref);
        } else if (this.nearbyTarget.kind === 'villager' && this.cb.onOpenVillager) {
          this.setPaused(true);
          this.cb.onOpenVillager(this.nearbyTarget.ref);
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 460 * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
    }

    handleQuestionResult(isCorrect) {
      if (isCorrect) {
        this.stageCorrect++;
        this.stageScore += 100;
        this.spawnParticles(this.player.x + 17, this.player.y + 10, '#4ade80', 14);
      } else {
        this.stageWrong++;
      }
      this.emitHud();
    }

    checkAllVillagersRescued() {
      if (!this.stage || !this.stage.isFinalStage) return;
      const all = this.stage.villagers.every(v => v.rescued);
      if (all && !this.stage.gate.open) {
        this.stage.gate.open = true;
        this.stage.gate.solid = false;
        window.NegeriAudio.playDoorOpen();
        if (!this.cutsceneShown && this.cb.onVillagersCutscene) {
          this.cutsceneShown = true;
          this.setPaused(true);
          this.cb.onVillagersCutscene(this.stage.world);
        }
      }
      const rescuedCount = this.stage.villagers.filter(v => v.rescued).length;
      window.NegeriProgress.saveStage20Progress(this.stage.world.id, rescuedCount, this.stageScore, this.stageCorrect, this.stageWrong);
    }

    handleStageComplete(bossDefeated = false) {
      if (!this.running || this.player.victoryMode) return;
      this.player.triggerVictory();
      window.NegeriAudio.playVictory();
      const st = this.stage;
      window.NegeriProgress.completeStage(st.world.id, st.stageNum, {
        score: this.stageScore,
        correct: this.stageCorrect,
        wrong: this.stageWrong,
        stars: this.starsCollected,
        coins: this.coinsCollected,
        bossDefeated
      });
      setTimeout(() => {
        this.stop();
        if (this.cb.onStageComplete) {
          this.cb.onStageComplete({
            world: st.world,
            stageNum: st.stageNum,
            isFinalStage: st.isFinalStage,
            score: this.stageScore,
            correct: this.stageCorrect,
            wrong: this.stageWrong,
            stars: this.starsCollected,
            coins: this.coinsCollected,
            bossDefeated
          });
        }
      }, 950);
    }

    emitHud() {
      if (!this.stage || !this.cb.onHudUpdate) return;
      const totalQ = this.stage.questionsCount;
      const answered = this.stageCorrect + this.stageWrong;
      this.cb.onHudUpdate({
        worldName: this.stage.world.name,
        stageNum: this.stage.stageNum,
        score: this.stageScore,
        coins: this.coinsCollected,
        stars: this.starsCollected,
        hp: this.player.hp,
        correct: this.stageCorrect,
        wrong: this.stageWrong,
        answered,
        totalQ,
        boss: this.stage.boss && this.stage.boss.active && !this.stage.boss.defeated
          ? { name: this.stage.boss.name, hp: this.stage.boss.hp, maxHp: this.stage.boss.maxHp }
          : null
      });
    }

    /* ================= BACKGROUND MAIN MENU: PURE 8-BIT ================= */
    renderMenuBg() {
      const ctx = this.ctx;
      const w = this.viewW;
      const h = this.viewH;
      const t = this.time;
      ctx.imageSmoothingEnabled = false;

      // Langit 3 pita solid retro 8-bit (tanpa gradient modern)
      drawRetroSky(ctx, w, h, '#0f172a', '#0284c7', '#7dd3fc');

      // Matahari kotak pixel
      drawPixelSun(ctx, Math.round(w * 0.82), Math.round(h * 0.16), t);

      // Awan pixel bergerak lambat
      for (let i = 0; i < 5; i++) {
        const cx = Math.round(((i * 270 + t * (6 + i * 1.4)) % (w + 220)) - 110);
        const cy = Math.round(52 + (i % 3) * 42);
        drawPixelCloud(ctx, cx, cy);
      }

      const gY = Math.round(h * 0.8);

      // Gunung pixel bertangga
      drawPixelMountain(ctx, Math.round(w * 0.14), gY, 210, 175, '#0e7490', '#164e63');
      drawPixelMountain(ctx, Math.round(w * 0.56), gY, 260, 205, '#0e7490', '#164e63');
      drawPixelMountain(ctx, Math.round(w * 0.88), gY, 190, 155, '#0e7490', '#164e63');

      // Bukit kotak bertangga parallax
      for (let x = -40; x < w + 160; x += 180) {
        drawPixelHill(ctx, Math.round(x), gY, 160, 62, '#16a34a', '#15803d');
      }

      // Tanah rumput & bata pixel bawah
      drawPixelGroundBand(ctx, 0, gY, w, h - gY + 10, '#14b8a6', '#475569', '#1e293b');

      // Sungai pixel di bawah menu
      drawPixelWater(ctx, Math.round(w * 0.42), gY + 6, Math.min(180, Math.round(w * 0.24)), 14, t);

      // Rumput & bunga pixel
      drawPixelGrass(ctx, 0, w, gY, '#15803d', t);

      // Rumah & pohon pixel bertOutline hitam
      drawPixelHouse(ctx, Math.round(w * 0.12), gY, '#dc2626', '#fef3c7');
      drawPixelHouse(ctx, Math.round(w * 0.85), gY, '#2563eb', '#fef3c7');
      drawPixelTree(ctx, Math.round(w * 0.28), gY, '#15803d', '#22c55e', t);
      drawPixelTree(ctx, Math.round(w * 0.74), gY, '#15803d', '#22c55e', t + 1.2);

      // Daun jatuh & bintang cahaya pixel
      drawPixelAmbient(ctx, w, h, t, '#4ade80', '#fef08a');

      // Karakter utama pixel art idle
      const charX = Math.round(Math.max(48, Math.min(w * 0.2, 220)));
      const charY = Math.round(gY);
      ctx.save();
      ctx.translate(charX, charY);
      const ms = w < 640 ? 0.8 : 1.05;
      ctx.scale(ms, ms);
      window.NegeriPlayer.drawRafaFront(ctx, 'idle', t);
      ctx.restore();
    }

    /* ================= RENDER GAMEPLAY: PURE 8-BIT ================= */
    renderPlay() {
      const ctx = this.ctx;
      const st = this.stage;
      if (!st) return;
      ctx.imageSmoothingEnabled = false;
      const w = this.viewW;
      const h = this.viewH;
      const displayH = st.groundY + 135;
      const scaleY = h / displayH;
      const scale = Math.max(0.45, Math.min(1.25, scaleY));
      const worldViewW = w / scale;
      const worldViewH = h / scale;
      const camX = this.camera.getRenderX();
      const rawCamY = this.camera.getRenderY();
      // Pastikan tanah pijakan bawah (groundY) dan area lubang selalu terlihat jelas di layar
      const bottomLimit = st.groundY + 120;
      const minCamY = bottomLimit - worldViewH;
      const camY = Math.round(Math.max(Math.min(rawCamY, minCamY), minCamY - 36));
      const skyBottomY = Math.ceil(worldViewH + camY + 80);

      ctx.save();
      ctx.scale(scale, scale);
      ctx.translate(0, -camY);

      // Langit 3 pita solid khas dunia
      drawRetroSky(ctx, worldViewW, Math.max(st.worldH, skyBottomY), st.world.bgTop, st.world.bgMid, st.world.bgBottom);

      // Matahari pixel
      drawPixelSun(ctx, Math.round(worldViewW * 0.85), 76, this.time);

      // Awan parallax pixel
      for (let i = 0; i < 8; i++) {
        const cx = Math.round(((i * 260 - camX * 0.12 + this.time * 5.2) % (worldViewW + 240)) - 110);
        drawPixelCloud(ctx, cx, 50 + (i % 3) * 40);
      }

      // Gunung pixel jauh parallax
      for (let x = -180; x < worldViewW + 260; x += 260) {
        const px = Math.round(x - (camX * 0.2) % 260);
        drawPixelMountain(ctx, px, st.groundY, 210, 155, st.world.hillFar, st.world.dark);
      }

      // Bukit kotak parallax dekat
      for (let x = -160; x < worldViewW + 220; x += 200) {
        const px = Math.round(x - (camX * 0.4) % 200);
        drawPixelHill(ctx, px, st.groundY, 170, 56, st.world.hillNear, st.world.groundTop);
      }

      // Dekorasi dunia pixel
      st.decors.forEach(d => {
        const dx = Math.round(d.x - camX);
        if (dx < -160 || dx > worldViewW + 160) return;
        if (d.type === 'house') drawPixelHouse(ctx, dx, d.y, st.world.color, '#fef3c7');
        else if (d.type === 'tree') drawPixelTree(ctx, dx, d.y, st.world.groundTop, st.world.hillNear, this.time + d.x * 0.01);
        else if (d.type === 'bush') drawPixelBush(ctx, dx, d.y, st.world.groundTop, st.world.hillNear);
        else if (d.type === 'theme') drawPixelThemeProp(ctx, dx, d.y, st.world.decorType, st.world.color, st.world.accent);
        else if (d.type === 'fence') drawPixelFence(ctx, dx, d.y);
        else if (d.type === 'sign') drawPixelSign(ctx, dx, d.y);
      });

      // Latar jurang gelap retro di area bawah tanah agar setiap lubang terlihat sangat jelas
      const pitDepth = Math.max(180, skyBottomY - st.groundY + 24);
      ctx.fillStyle = '#271a2d';
      ctx.fillRect(0, st.groundY + 4, worldViewW, pitDepth);
      ctx.fillStyle = '#180f1d';
      ctx.fillRect(0, st.groundY + 28, worldViewW, pitDepth);
      ctx.fillStyle = '#0d0810';
      ctx.fillRect(0, st.groundY + 60, worldViewW, pitDepth);
      // Garis tepi lubang peringatan halus di bibir jurang
      ctx.fillStyle = '#3b2842';
      ctx.fillRect(0, st.groundY + 4, worldViewW, 3);

      // Tanah & platform pixel blocks
      st.solids.forEach(s => {
        if (s === st.gate) return;
        const sx = Math.round(s.x - camX);
        if (sx + s.w < -20 || sx > worldViewW + 20) return;
        if (s.kind === 'ground') {
          drawPixelGroundBand(ctx, sx, s.y, s.w, s.h, st.world.groundTop, st.world.groundBody, st.world.groundDark);
          drawPixelGrass(ctx, Math.max(0, sx), Math.min(worldViewW, sx + s.w), s.y, st.world.hillNear, this.time);
        } else if (s.kind === 'floating') {
          drawPixelFloatingPlatform(ctx, sx, Math.round(s.y), s.w, s.h, st.world.groundTop, st.world.groundBody);
        } else if (s.kind === 'small') {
          drawPixelPlatform(ctx, sx, Math.round(s.y), s.w, s.h, '#e2e8f0', '#64748b');
        } else if (s.kind === 'bounce') {
          drawPixelBouncePad(ctx, sx, Math.round(s.y), s.w, s.h, s.compress || 0);
        } else if (s.kind === 'disappear') {
          if (s.state !== 'gone') {
            const jx = s.state === 'shaking' ? (Math.sin(this.time * 48) > 0 ? 2 : -2) : 0;
            const blinkHide = s.state === 'shaking' && Math.floor(this.time * 18) % 2 === 0;
            if (!blinkHide) {
              drawPixelPlatform(ctx, sx + jx, Math.round(s.y), s.w, s.h, '#fcd34d', '#b45309');
            }
          }
        } else {
          drawPixelPlatform(ctx, sx, Math.round(s.y), s.w, s.h, st.world.platformTop, st.world.platformBody);
        }
      });

      // Platform bergerak pixel
      st.movingPlatforms.forEach(mp => {
        const sx = Math.round(mp.x - camX);
        drawPixelPlatform(ctx, sx, mp.y, mp.w, mp.h, '#38bdf8', '#0369a1');
      });

      // Question Blocks (?) klasik
      (st.questionBlocks || []).forEach(qb => {
        const qx = Math.round(qb.x - camX);
        const qy = Math.round(qb.y + qb.bumpOffset);
        drawPixelQuestionBlock(ctx, qx, qy, qb.w, qb.h, qb.used, this.time);
      });

      // Gerbang besi pixel Stage 20
      if (st.gate && !st.gate.open) {
        const gx = Math.round(st.gate.x - camX);
        ctx.fillStyle = '#141013';
        ctx.fillRect(gx - 2, st.gate.y - 2, st.gate.w + 4, st.gate.h + 4);
        ctx.fillStyle = '#475569';
        ctx.fillRect(gx, st.gate.y, st.gate.w, st.gate.h);
        for (let gy = st.gate.y + 12; gy < st.gate.y + st.gate.h - 10; gy += 28) {
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(gx + 6, gy, st.gate.w - 12, 10);
          ctx.fillStyle = '#141013';
          ctx.fillRect(gx + 6, gy + 10, st.gate.w - 12, 2);
        }
      }

      // Koin pixel
      st.coins.forEach(c => {
        if (c.collected) return;
        const cx = Math.round(c.x - camX);
        const cy = Math.round(c.y + Math.round(Math.sin(this.time * 4 + c.x) * 2) * 2);
        const thin = Math.cos(this.time * 4 + c.x * 0.04) < 0;
        drawPixelCoin(ctx, cx, cy, thin);
      });

      // Bintang pixel
      st.stars.forEach(s => {
        if (s.collected) return;
        drawPixelStar(ctx, Math.round(s.x - camX), Math.round(s.y + Math.round(Math.sin(this.time * 3) * 2) * 2));
      });

      // Papan pertanyaan pixel kayu
      st.boards.forEach(b => {
        const bx = Math.round(b.x - camX);
        const isNear = this.nearbyTarget && this.nearbyTarget.ref === b;
        drawPixelBoard(ctx, bx, b.y, b.answered, b.isCorrect, isNear, this.time);
        if (isNear && !b.answered) drawPixelXPrompt(ctx, bx + 29, b.y - 26, this.time);
      });

      // Penduduk pixel Stage 20
      st.villagers.forEach(v => {
        const vx = Math.round(v.x - camX);
        drawPixelVillager(ctx, vx, v.y, v, this.time);
        if (this.nearbyTarget && this.nearbyTarget.ref === v && !v.rescued) {
          drawPixelXPrompt(ctx, vx + v.w / 2, v.y - 34, this.time);
        }
      });

      // Bendera finish pixel (Stage 1-19)
      if (st.goal) {
        const gx = Math.round(st.goal.x - camX);
        ctx.fillStyle = '#141013';
        ctx.fillRect(gx + 22, st.goal.y - 2, 14, st.goal.h + 4);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(gx + 24, st.goal.y, 10, st.goal.h);
        const wave = Math.sin(this.time * 5) > 0 ? 0 : 4;
        ctx.fillStyle = '#141013';
        ctx.fillRect(gx + 34, st.goal.y + 6, 48, 34);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(gx + 34, st.goal.y + 8, 44, 30 - wave);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(gx + 36, st.goal.y + 10, 40, 8);
        drawPixelStar(ctx, gx + 29, st.goal.y - 8);
      }

      // Kristal pengetahuan pixel (Stage 20)
      if (st.crystal && st.crystal.visible && !st.crystal.collected) {
        const cx = Math.round(st.crystal.x - camX + 20);
        const cy = Math.round(st.crystal.y + 24 + Math.round(Math.sin(this.time * 3) * 2) * 2);
        drawPixelCrystal(ctx, cx, cy, st.world.crystalColor);
      }

      // Musuh pixel
      st.enemies.forEach(e => {
        if (!e.alive) return;
        drawPixelEnemy(ctx, Math.round(e.x - camX), Math.round(e.y), e);
      });

      // Bos pixel (Stage 20)
      if (st.boss) st.boss.draw(ctx, camX, camY);

      // Karakter utama pixel
      this.player.draw(ctx, camX, camY, 1);

      // Partikel kotak pixel
      this.particles.forEach(pt => {
        ctx.fillStyle = '#141013';
        ctx.fillRect(Math.round(pt.x - camX) - 1, Math.round(pt.y) - 1, pt.size + 2, pt.size + 2);
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x - camX), Math.round(pt.y), pt.size, pt.size);
      });

      drawPixelAmbient(ctx, worldViewW, st.worldH, this.time, st.world.hillNear, '#ffffff');
      ctx.restore();
    }
  }

  /* ================== HELPER GAMBAR PIXEL ART 8-BIT ================== */
  function drawRetroSky(ctx, w, h, top, mid, bottom) {
    const b1 = Math.floor(h * 0.34);
    const b2 = Math.floor(h * 0.68);
    ctx.fillStyle = top;
    ctx.fillRect(0, 0, w, b1);
    ctx.fillStyle = mid;
    ctx.fillRect(0, b1, w, b2 - b1);
    ctx.fillStyle = bottom;
    ctx.fillRect(0, b2, w, h - b2);
  }

  function drawPixelSun(ctx, x, y, t) {
    const s = 4;
    const pulse = Math.sin(t * 2) > 0 ? 1 : 0;
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 6 * s, y - 6 * s, 12 * s, 12 * s);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(x - 5 * s, y - 5 * s, 10 * s, 10 * s);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(x - 4 * s, y - 4 * s, 8 * s, 8 * s);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(x - 3 * s, y - 3 * s, 4 * s, 4 * s);
    // Sinar kotak pixel
    ctx.fillStyle = '#fde047';
    const d = (8 + pulse) * s;
    ctx.fillRect(x - s, y - d, 2 * s, 2 * s);
    ctx.fillRect(x - s, y + d - 2 * s, 2 * s, 2 * s);
    ctx.fillRect(x - d, y - s, 2 * s, 2 * s);
    ctx.fillRect(x + d - 2 * s, y - s, 2 * s, 2 * s);
  }

  function drawPixelCloud(ctx, x, y) {
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 2, y + 8, 68, 20);
    ctx.fillRect(x + 12, y - 4, 40, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y + 10, 64, 16);
    ctx.fillRect(x + 14, y - 2, 36, 14);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x, y + 22, 64, 4);
  }

  function drawPixelMountain(ctx, cx, baseY, w, h, mainColor, shadeColor) {
    const steps = 8;
    const stepH = Math.ceil(h / steps);
    for (let i = 0; i < steps; i++) {
      const rw = Math.round(((steps - i) / steps) * w);
      const y = baseY - (i + 1) * stepH;
      ctx.fillStyle = '#141013';
      ctx.fillRect(cx - rw / 2 - 2, y - 2, rw + 4, stepH + 4);
      ctx.fillStyle = mainColor;
      ctx.fillRect(cx - rw / 2, y, rw, stepH);
      ctx.fillStyle = shadeColor;
      ctx.fillRect(cx, y, Math.ceil(rw / 2), stepH);
    }
    // Salju/puncak pixel
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 12, baseY - h, 24, stepH);
  }

  function drawPixelHill(ctx, cx, baseY, w, h, color, shade) {
    ctx.fillStyle = '#141013';
    ctx.fillRect(cx - w / 2 - 2, baseY - h * 0.55 - 2, w + 4, h * 0.55 + 4);
    ctx.fillRect(cx - w * 0.34 - 2, baseY - h - 2, w * 0.68 + 4, h * 0.45 + 4);
    ctx.fillStyle = color;
    ctx.fillRect(cx - w / 2, baseY - h * 0.55, w, h * 0.55);
    ctx.fillRect(cx - w * 0.34, baseY - h, w * 0.68, h * 0.45);
    ctx.fillStyle = shade;
    ctx.fillRect(cx, baseY - h * 0.55, w / 2, h * 0.55);
  }

  function drawPixelGroundBand(ctx, x, y, w, h, grass, dirt, dirtDark) {
    ctx.fillStyle = dirt;
    ctx.fillRect(x, y, w, h);
    // Pola bata/tanah pixel mengisi sampai dasar
    ctx.fillStyle = dirtDark;
    for (let ty = 24; ty < h - 10; ty += 44) {
      for (let tx = x + 8; tx < x + w - 12; tx += 32) {
        ctx.fillRect(tx, y + ty, 14, 10);
        if (ty + 20 < h - 8) ctx.fillRect(tx + 14, y + ty + 20, 12, 8);
      }
    }
    // Dinding tebing samping gelap agar tepi lubang langsung terbaca
    ctx.fillStyle = dirtDark;
    ctx.fillRect(x, y + 16, 6, h - 16);
    ctx.fillRect(x + w - 6, y + 16, 6, h - 16);
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 2, y - 2, 3, h + 4);
    ctx.fillRect(x + w - 1, y - 2, 3, h + 4);
    // Rumput atas dengan sedikit overhang di tepi tebing
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 3, y - 2, w + 6, 2);
    ctx.fillStyle = grass;
    ctx.fillRect(x - 2, y, w + 4, 16);
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 2, y + 16, w + 4, 3);
  }

  function drawPixelPlatform(ctx, x, y, w, h, topColor, bodyColor) {
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = topColor;
    ctx.fillRect(x, y, w, 8);
    ctx.fillStyle = '#141013';
    ctx.fillRect(x, y + 8, w, 2);
    for (let px = x + 16; px < x + w - 12; px += 28) {
      ctx.fillRect(px, y + 10, 2, h - 10);
    }
  }

  function drawPixelFloatingPlatform(ctx, x, y, w, h, grassColor, bodyColor) {
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillRect(x + 12, y + h, w - 24, 6);
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x, y + 6, w, h - 6);
    ctx.fillRect(x + 14, y + h, w - 28, 4);
    ctx.fillStyle = grassColor;
    ctx.fillRect(x, y, w, 8);
    ctx.fillStyle = '#141013';
    ctx.fillRect(x, y + 8, w, 2);
    ctx.fillStyle = '#86efac';
    ctx.fillRect(x + 4, y + 2, w - 8, 2);
  }

  function drawPixelBouncePad(ctx, x, y, w, h, compress) {
    const drop = Math.round(compress * 7);
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 2, y + drop - 2, w + 4, h - drop + 4);
    // Pegas bawah
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x + 10, y + 8 + drop, w - 20, Math.max(4, h - 8 - drop));
    // Bantalan atas merah-kuning mencolok
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(x, y + drop, w, 10);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(x + 4, y + 2 + drop, w - 8, 3);
  }

  function drawPixelWater(ctx, x, y, w, h, t) {
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#7dd3fc';
    for (let i = 0; i < 4; i++) {
      const sx = x + ((i * 44 + Math.round(t * 10)) % Math.max(20, w - 20));
      ctx.fillRect(Math.round(sx), y + 4 + (i % 2) * 4, 14, 2);
    }
  }

  function drawPixelGrass(ctx, startX, endX, groundY, color, t) {
    const step = 46;
    const first = Math.floor(startX / step) * step;
    for (let x = first; x < endX; x += step) {
      if (x < startX + 6 || x > endX - 10) continue;
      const sway = Math.sin(t * 1.4 + x * 0.05) > 0 ? 2 : 0;
      ctx.fillStyle = color;
      ctx.fillRect(x + sway, groundY - 8, 4, 6);
      ctx.fillRect(x + 6, groundY - 6, 4, 4);
      if (x % 92 === 0) {
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(x + 14, groundY - 8, 4, 4);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(x + 15, groundY - 7, 2, 2);
      }
    }
  }

  function drawPixelTree(ctx, x, groundY, dark, light, t = 0) {
    const sway = Math.sin(t * 0.9) > 0.4 ? 2 : (Math.sin(t * 0.9) < -0.4 ? -2 : 0);
    // Batang
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 10, groundY - 48, 20, 48);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x - 8, groundY - 46, 16, 46);
    // Daun kotak bertingkat
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 34 + sway, groundY - 90, 68, 46);
    ctx.fillRect(x - 24 + sway, groundY - 110, 48, 24);
    ctx.fillStyle = dark;
    ctx.fillRect(x - 32 + sway, groundY - 88, 64, 42);
    ctx.fillRect(x - 22 + sway, groundY - 108, 44, 22);
    ctx.fillStyle = light;
    ctx.fillRect(x - 24 + sway, groundY - 84, 24, 18);
    ctx.fillRect(x - 14 + sway, groundY - 102, 18, 12);
  }

  function drawPixelBush(ctx, x, groundY, dark, light) {
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 22, groundY - 22, 44, 22);
    ctx.fillRect(x - 14, groundY - 30, 28, 10);
    ctx.fillStyle = dark;
    ctx.fillRect(x - 20, groundY - 20, 40, 20);
    ctx.fillRect(x - 12, groundY - 28, 24, 10);
    ctx.fillStyle = light;
    ctx.fillRect(x - 16, groundY - 18, 16, 8);
  }

  function drawPixelHouse(ctx, x, groundY, roofColor, wallColor) {
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 40, groundY - 60, 80, 60);
    ctx.fillStyle = wallColor;
    ctx.fillRect(x - 38, groundY - 58, 76, 58);
    // Atap tangga pixel
    for (let i = 0; i < 4; i++) {
      const rw = 96 - i * 18;
      const ry = groundY - 68 - i * 10;
      ctx.fillStyle = '#141013';
      ctx.fillRect(x - rw / 2 - 2, ry - 2, rw + 4, 14);
      ctx.fillStyle = roofColor;
      ctx.fillRect(x - rw / 2, ry, rw, 10);
    }
    // Pintu & jendela
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 12, groundY - 36, 24, 36);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x - 10, groundY - 34, 20, 34);
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 32, groundY - 44, 18, 18);
    ctx.fillRect(x + 14, groundY - 44, 18, 18);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(x - 30, groundY - 42, 14, 14);
    ctx.fillRect(x + 16, groundY - 42, 14, 14);
  }

  function drawPixelThemeProp(ctx, x, groundY, type, color, accent) {
    if (type === 'math') {
      ctx.fillStyle = '#141013';
      ctx.fillRect(x - 24, groundY - 46, 48, 46);
      ctx.fillStyle = color;
      ctx.fillRect(x - 22, groundY - 44, 44, 44);
      ctx.fillStyle = accent;
      ctx.fillRect(x - 16, groundY - 38, 32, 32);
      ctx.fillStyle = '#141013';
      ctx.fillRect(x - 2, groundY - 32, 4, 20);
      ctx.fillRect(x - 10, groundY - 24, 20, 4);
    } else if (type === 'books') {
      ctx.fillStyle = '#141013';
      ctx.fillRect(x - 28, groundY - 18, 56, 18);
      ctx.fillRect(x - 22, groundY - 34, 44, 18);
      ctx.fillRect(x - 18, groundY - 48, 36, 16);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 26, groundY - 16, 52, 14);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(x - 20, groundY - 32, 40, 14);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(x - 16, groundY - 46, 32, 12);
    } else if (type === 'nusantara') {
      ctx.fillStyle = '#141013';
      ctx.fillRect(x - 28, groundY - 56, 16, 56);
      ctx.fillRect(x + 12, groundY - 56, 16, 56);
      ctx.fillRect(x - 34, groundY - 64, 68, 16);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(x - 26, groundY - 54, 12, 54);
      ctx.fillRect(x + 14, groundY - 54, 12, 54);
      ctx.fillStyle = accent;
      ctx.fillRect(x - 32, groundY - 62, 64, 12);
    } else if (type === 'nature') {
      ctx.fillStyle = '#141013';
      ctx.fillRect(x - 24, groundY - 18, 48, 18);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(x - 22, groundY - 16, 44, 16);
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(x - 8, groundY - 32, 16, 16);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x - 4, groundY - 28, 8, 8);
    } else if (type === 'harmony') {
      ctx.fillStyle = '#141013';
      ctx.fillRect(x - 6, groundY - 60, 12, 60);
      ctx.fillRect(x - 16, groundY - 76, 32, 26);
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(x - 4, groundY - 58, 8, 58);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(x - 14, groundY - 74, 28, 22);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(x - 8, groundY - 68, 16, 10);
    } else {
      ctx.fillStyle = '#141013';
      ctx.fillRect(x - 6, groundY - 52, 12, 52);
      ctx.fillRect(x - 30, groundY - 74, 60, 34);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x - 4, groundY - 50, 8, 50);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(x - 28, groundY - 72, 56, 30);
      ctx.fillStyle = color;
      ctx.font = 'bold 14px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ABC', x, groundY - 52);
    }
  }

  function drawPixelCoin(ctx, cx, cy, thin) {
    const w = thin ? 10 : 18;
    ctx.fillStyle = '#141013';
    ctx.fillRect(cx - w / 2 - 2, cy - 10, w + 4, 20);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(cx - w / 2, cy - 8, w, 16);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(cx - w / 2 + 2, cy - 6, Math.max(2, w - 4), 12);
    if (!thin) {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(cx - 2, cy - 4, 4, 8);
    }
  }

  function drawPixelStar(ctx, cx, cy) {
    ctx.fillStyle = '#141013';
    ctx.fillRect(cx - 10, cy - 6, 20, 12);
    ctx.fillRect(cx - 6, cy - 12, 12, 24);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(cx - 8, cy - 4, 16, 8);
    ctx.fillRect(cx - 4, cy - 10, 8, 20);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(cx - 4, cy - 4, 4, 4);
  }

  function drawPixelCrystal(ctx, cx, cy, color) {
    ctx.fillStyle = '#141013';
    ctx.fillRect(cx - 18, cy - 12, 36, 24);
    ctx.fillRect(cx - 12, cy - 22, 24, 44);
    ctx.fillRect(cx - 6, cy - 30, 12, 60);
    ctx.fillStyle = color;
    ctx.fillRect(cx - 16, cy - 10, 32, 20);
    ctx.fillRect(cx - 10, cy - 20, 20, 40);
    ctx.fillRect(cx - 4, cy - 28, 8, 56);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 4, cy - 14, 6, 20);
  }

  function drawPixelBoard(ctx, x, y, answered, isCorrect, isNear, t) {
    const floatY = answered ? 0 : (Math.sin(t * 3) > 0 ? -3 : 0);
    if (isNear && !answered) {
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x - 6, y - 6 + floatY, 70, 56);
    }
    ctx.fillStyle = '#141013';
    ctx.fillRect(x + 22, y + 40, 14, 28);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 24, y + 42, 10, 26);

    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 2, y - 2 + floatY, 62, 48);
    ctx.fillStyle = answered ? (isCorrect ? '#16a34a' : '#dc2626') : '#8b5a2b';
    ctx.fillRect(x, y + floatY, 58, 44);
    ctx.fillStyle = answered ? (isCorrect ? '#4ade80' : '#fca5a5') : '#fef3c7';
    ctx.fillRect(x + 6, y + 6 + floatY, 46, 32);
    ctx.fillStyle = answered ? '#141013' : '#5c3a1e';
    ctx.font = 'bold 22px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(answered ? (isCorrect ? 'OK' : 'X') : '?', x + 29, y + 29 + floatY);
  }

  function drawPixelVillager(ctx, x, y, v, t) {
    const bounce = v.rescued ? (Math.sin(t * 5) > 0 ? -6 : 0) : 0;
    ctx.fillStyle = '#141013';
    ctx.fillRect(x + 8, y + 4 + bounce, 28, 60);
    ctx.fillStyle = v.color;
    ctx.fillRect(x + 10, y + 26 + bounce, 24, 24);
    ctx.fillStyle = '#f6c7a1';
    ctx.fillRect(x + 12, y + 10 + bounce, 20, 16);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(x + 10, y + 6 + bounce, 24, 6);
    ctx.fillRect(x + 12, y + 50 + bounce, 8, 12);
    ctx.fillRect(x + 24, y + 50 + bounce, 8, 12);
    ctx.fillStyle = '#141013';
    ctx.fillRect(x + 16, y + 16 + bounce, 3, 3);
    ctx.fillRect(x + 25, y + 16 + bounce, 3, 3);

    if (!v.rescued) {
      ctx.fillStyle = '#141013';
      ctx.fillRect(x - 4, y - 4, 4, v.h + 8);
      ctx.fillRect(x + v.w, y - 4, 4, v.h + 8);
      ctx.fillRect(x - 4, y - 4, v.w + 8, 4);
      ctx.fillRect(x - 4, y + v.h, v.w + 8, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x + 10, y, 4, v.h);
      ctx.fillRect(x + 30, y, 4, v.h);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 11px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('5 SOAL', x + v.w / 2, y - 10);
    } else {
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 11px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BEBAS!', x + v.w / 2, y - 10 + bounce);
    }
  }

  function drawPixelEnemy(ctx, x, y, e) {
    const step = Math.sin(e.animTime * 6) > 0 ? 2 : 0;
    ctx.fillStyle = '#141013';
    if (e.type === 'slime') {
      ctx.fillRect(x, y + 8 + step, e.w, e.h - 8 - step);
      ctx.fillRect(x + 6, y + 2 + step, e.w - 12, 8);
      ctx.fillStyle = '#9333ea';
      ctx.fillRect(x + 2, y + 10 + step, e.w - 4, e.h - 12 - step);
      ctx.fillRect(x + 8, y + 4 + step, e.w - 16, 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 8, y + 14 + step, 8, 6);
      ctx.fillRect(x + 22, y + 14 + step, 8, 6);
      ctx.fillStyle = '#141013';
      ctx.fillRect(x + 10, y + 16 + step, 4, 4);
      ctx.fillRect(x + 24, y + 16 + step, 4, 4);
    } else if (e.type === 'beetle') {
      ctx.fillRect(x, y + 10, e.w, 20);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x + 2, y + 12, e.w - 4, 16);
      ctx.fillStyle = '#141013';
      ctx.fillRect(x + 6, y + 28 + step, 8, 6);
      ctx.fillRect(x + 24, y + 28 - step, 8, 6);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x + 10, y + 16, 6, 4);
      ctx.fillRect(x + 22, y + 16, 6, 4);
    } else {
      ctx.fillRect(x + 4, y + 8, 30, 20);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(x + 6, y + 10, 26, 16);
      const fy = step ? -6 : 4;
      ctx.fillStyle = '#141013';
      ctx.fillRect(x - 2, y + 8 + fy, 12, 10);
      ctx.fillRect(x + 28, y + 8 + fy, 12, 10);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(x, y + 10 + fy, 10, 6);
      ctx.fillRect(x + 28, y + 10 + fy, 10, 6);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(x + 16, y + 14, 6, 4);
    }
  }

  function drawPixelAmbient(ctx, w, h, t, leafColor, moteColor) {
    ctx.fillStyle = leafColor;
    for (let i = 0; i < 6; i++) {
      const lx = Math.round(((i * 210 + t * (10 + i * 2) + Math.sin(t * 0.8 + i) * 20) % (w + 60)) - 30);
      const ly = Math.round(((i * 95 + t * (12 + (i % 3) * 4)) % (h + 40)) - 20);
      ctx.fillRect(lx, ly, 6, 4);
    }
    ctx.fillStyle = moteColor;
    for (let i = 0; i < 6; i++) {
      const mx = Math.round((i * 190 + t * 4) % w);
      const my = Math.round(80 + ((i * 67 + Math.sin(t * 0.7 + i) * 18) % Math.max(120, h - 160)));
      if (Math.sin(t * 1.2 + i) > 0) ctx.fillRect(mx, my, 4, 4);
    }
  }

  function drawPixelQuestionBlock(ctx, x, y, w, h, used, t) {
    ctx.fillStyle = '#141013';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    if (used) {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(x + 4, y + 4, 4, 4);
      ctx.fillRect(x + w - 8, y + 4, 4, 4);
      ctx.fillRect(x + 4, y + h - 8, 4, 4);
      ctx.fillRect(x + w - 8, y + h - 8, 4, 4);
      return;
    }
    const blink = Math.sin(t * 5) > 0;
    ctx.fillStyle = blink ? '#fbbf24' : '#f59e0b';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x, y, w, 4);
    ctx.fillRect(x, y, 4, h);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(x, y + h - 4, w, 4);
    ctx.fillRect(x + w - 4, y, 4, h);
    ctx.fillStyle = '#141013';
    ctx.font = 'bold 20px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('?', x + w / 2, y + 26);
  }

  function drawPixelXPrompt(ctx, cx, cy, t) {
    const bob = Math.sin(t * 6) > 0 ? -3 : 0;
    const y = cy + bob;
    ctx.fillStyle = '#141013';
    ctx.fillRect(cx - 14, y - 14, 28, 28);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(cx - 11, y - 11, 22, 22);
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(cx - 11, y - 11, 22, 4);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('X', cx, y + 6);
  }

  function drawPixelFence(ctx, x, groundY) {
    ctx.fillStyle = '#141013';
    ctx.fillRect(x, groundY - 22, 54, 22);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(x + 2 + i * 18, groundY - 20, 12, 18);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(x + 4 + i * 18, groundY - 18, 4, 14);
    }
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 2, groundY - 14, 50, 4);
  }

  function drawPixelSign(ctx, x, groundY) {
    ctx.fillStyle = '#141013';
    ctx.fillRect(x + 12, groundY - 28, 10, 28);
    ctx.fillRect(x, groundY - 46, 36, 22);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 14, groundY - 26, 6, 26);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(x + 2, groundY - 44, 32, 18);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(x + 10, groundY - 37, 14, 4);
    ctx.fillRect(x + 20, groundY - 40, 4, 10);
  }

  window.NegeriGame = { GameEngine };
})();


/* Sistem Boss Battle Platformer Ramah Anak (Berbeda Tiap Dunia) */
(function () {
  class Boss {
    constructor(world, arenaLeft, arenaRight, groundY) {
      this.world = world;
      this.name = world.bossName;
      this.color = world.bossColor;
      this.accent = world.bossAccent;
      this.arenaLeft = arenaLeft;
      this.arenaRight = arenaRight;
      this.groundY = groundY;
      this.w = 88;
      this.h = 92;
      this.x = arenaRight - 180;
      this.y = groundY - this.h;
      this.vx = -95;
      this.vy = 0;
      this.hp = 5;
      this.maxHp = 5;
      this.active = false;
      this.defeated = false;
      this.state = 'idle'; // idle, charge, attack, hit, defeated
      this.stateTimer = 2.0;
      this.hitFlash = 0;
      this.animTime = 0;
      this.projectiles = [];
    }

    activate() {
      if (this.active || this.defeated) return;
      this.active = true;
      this.state = 'idle';
      this.stateTimer = 1.6;
      window.NegeriAudio.playBossAppear();
      window.NegeriAudio.startMusic('boss');
    }

    takeHit() {
      if (this.defeated || this.hitFlash > 0) return false;
      this.hp = Math.max(0, this.hp - 1);
      this.hitFlash = 0.7;
      this.state = 'hit';
      this.stateTimer = 0.65;
      window.NegeriAudio.playBossHit();
      if (this.hp <= 0) {
        this.defeated = true;
        this.active = false;
        this.state = 'defeated';
        this.projectiles = [];
        window.NegeriAudio.playBossDefeat();
      }
      return true;
    }

    update(dt, player) {
      this.animTime += dt;
      if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);

      if (this.defeated) {
        return;
      }
      if (!this.active) {
        this.y = this.groundY - this.h + Math.sin(this.animTime * 3) * 4;
        return;
      }

      this.stateTimer -= dt;

      if (this.state === 'hit') {
        this.vx *= 0.88;
        if (this.stateTimer <= 0) {
          this.state = 'idle';
          this.stateTimer = 1.2;
        }
      } else if (this.state === 'idle') {
        const dir = player.x < this.x ? -1 : 1;
        this.vx = dir * 105;
        this.x += this.vx * dt;
        if (this.stateTimer <= 0) {
          this.state = 'attack';
          this.stateTimer = 1.3;
          // Tembakkan bola energi lembut yang bisa dilompati
          const pDir = player.x < this.x ? -1 : 1;
          this.projectiles.push({
            x: this.x + this.w / 2 - 12,
            y: this.groundY - 40,
            w: 26,
            h: 26,
            vx: pDir * 240,
            life: 4.5
          });
          // Bos sedikit melompat
          this.vy = -380;
        }
      } else if (this.state === 'attack') {
        if (this.stateTimer <= 0) {
          this.state = 'idle';
          this.stateTimer = Math.max(1.25, 2.2 - (this.maxHp - this.hp) * 0.16);
        }
      }

      // Fisika vertikal bos
      this.vy = Math.min(800, this.vy + 1200 * dt);
      this.y += this.vy * dt;
      if (this.y >= this.groundY - this.h) {
        this.y = this.groundY - this.h;
        this.vy = 0;
      }

      // Batas arena
      this.x = Math.max(this.arenaLeft + 24, Math.min(this.arenaRight - this.w - 24, this.x));

      // Update proyektil
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        pr.x += pr.vx * dt;
        pr.life -= dt;
        if (pr.life <= 0 || pr.x < this.arenaLeft - 40 || pr.x > this.arenaRight + 40) {
          this.projectiles.splice(i, 1);
          continue;
        }
        if (window.NegeriPhysics.overlap(player, pr)) {
          const knockDir = pr.vx >= 0 ? 1 : -1;
          player.takeDamage(knockDir);
          this.projectiles.splice(i, 1);
        }
      }
    }

    draw(ctx, camX, camY) {
      if (this.defeated) return;
      const bx = Math.round(this.x - camX);
      const by = Math.round(this.y - camY);
      const pulse = Math.sin(this.animTime * 5) > 0 ? 2 : 0;
      const flash = this.hitFlash > 0 && Math.floor(this.hitFlash * 12) % 2 === 0;

      // Bayangan kotak pixel
      ctx.fillStyle = '#141013';
      ctx.fillRect(bx + 12, this.groundY - camY - 2, this.w - 24, 4);

      // Outline hitam tebal bos 8-bit
      ctx.fillStyle = '#141013';
      ctx.fillRect(bx + 4, by + 12 + pulse, this.w - 8, this.h - 20);
      ctx.fillRect(bx + 14, by + pulse, this.w - 28, 18);

      // Badan solid bos (kedip putih klasik saat kena hit)
      ctx.fillStyle = flash ? '#ffffff' : this.color;
      ctx.fillRect(bx + 8, by + 16 + pulse, this.w - 16, this.h - 26);
      ctx.fillRect(bx + 18, by + 4 + pulse, this.w - 36, 16);

      // Mahkota/tanduk pixel bertOutline
      ctx.fillStyle = '#141013';
      ctx.fillRect(bx + 16, by - 10 + pulse, 16, 16);
      ctx.fillRect(bx + this.w / 2 - 8, by - 16 + pulse, 16, 20);
      ctx.fillRect(bx + this.w - 32, by - 10 + pulse, 16, 16);
      ctx.fillStyle = flash ? '#fde047' : this.accent;
      ctx.fillRect(bx + 18, by - 8 + pulse, 12, 12);
      ctx.fillRect(bx + this.w / 2 - 6, by - 14 + pulse, 12, 16);
      ctx.fillRect(bx + this.w - 30, by - 8 + pulse, 12, 12);

      // Emblema dada pixel
      ctx.fillStyle = '#141013';
      ctx.fillRect(bx + 26, by + 52 + pulse, 36, 20);
      ctx.fillStyle = this.accent;
      ctx.fillRect(bx + 28, by + 54 + pulse, 32, 16);
      ctx.fillStyle = '#141013';
      ctx.fillRect(bx + 34, by + 60 + pulse, 20, 4);

      // Mata kotak pixel
      ctx.fillStyle = '#141013';
      ctx.fillRect(bx + 20, by + 26 + pulse, 20, 18);
      ctx.fillRect(bx + 48, by + 26 + pulse, 20, 18);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx + 22, by + 28 + pulse, 16, 14);
      ctx.fillRect(bx + 50, by + 28 + pulse, 16, 14);
      ctx.fillStyle = this.state === 'attack' ? '#dc2626' : '#141013';
      ctx.fillRect(bx + 26, by + 32 + pulse, 8, 8);
      ctx.fillRect(bx + 54, by + 32 + pulse, 8, 8);

      // Kaki pixel
      const legOff = Math.sin(this.animTime * 6) > 0 ? 4 : 0;
      ctx.fillStyle = '#141013';
      ctx.fillRect(bx + 18, by + this.h - 14 + legOff, 18, 14);
      ctx.fillRect(bx + this.w - 36, by + this.h - 14 - legOff, 18, 14);

      // Penanda titik lemah bintang kotak di atas kepala
      const sy = by - 30 + (Math.sin(this.animTime * 5) > 0 ? -4 : 0);
      ctx.fillStyle = '#141013';
      ctx.fillRect(bx + this.w / 2 - 10, sy, 20, 8);
      ctx.fillRect(bx + this.w / 2 - 6, sy - 4, 12, 16);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(bx + this.w / 2 - 8, sy + 2, 16, 4);
      ctx.fillRect(bx + this.w / 2 - 4, sy - 2, 8, 12);

      // Proyektil kotak pixel 8-bit
      this.projectiles.forEach(pr => {
        const px = Math.round(pr.x - camX);
        const py = Math.round(pr.y - camY);
        ctx.fillStyle = '#141013';
        ctx.fillRect(px - 2, py - 2, pr.w + 4, pr.h + 4);
        ctx.fillStyle = this.accent;
        ctx.fillRect(px, py, pr.w, pr.h);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px + 6, py + 6, pr.w - 12, pr.h - 12);
      });
    }
  }

  window.NegeriBoss = { Boss };
})();


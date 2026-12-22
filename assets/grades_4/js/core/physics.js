/* Modul Fisika & Deteksi Tabrakan AABB */
(function () {
  const Physics = {
    GRAVITY: 1850,
    MAX_FALL: 900,

    overlap(a, b) {
      return (
        a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y
      );
    },

    resolveHorizontal(entity, solids) {
      for (let i = 0; i < solids.length; i++) {
        const s = solids[i];
        if (!s.solid) continue;
        if (this.overlap(entity, s)) {
          if (entity.vx > 0) {
            entity.x = s.x - entity.w;
            entity.vx = 0;
          } else if (entity.vx < 0) {
            entity.x = s.x + s.w;
            entity.vx = 0;
          }
        }
      }
    },

    resolveVertical(entity, solids) {
      let landed = false;
      const wasGrounded = entity.grounded;
      entity.grounded = false;
      entity.standingPlatform = null;

      for (let i = 0; i < solids.length; i++) {
        const s = solids[i];
        if (!s.solid && !s.oneWay) continue;
        if (s.oneWay) {
          const prevBottom = entity.prevY + entity.h;
          if (entity.vy >= 0 && prevBottom <= s.y + 10 && this.overlap(entity, s)) {
            entity.y = s.y - entity.h;
            entity.vy = 0;
            entity.grounded = true;
            entity.standingPlatform = s;
            if (!wasGrounded) landed = true;
          }
          continue;
        }
        if (this.overlap(entity, s)) {
          if (entity.vy >= 0) {
            entity.y = s.y - entity.h;
            entity.vy = 0;
            entity.grounded = true;
            entity.standingPlatform = s;
            if (!wasGrounded) landed = true;
          } else if (entity.vy < 0) {
            entity.y = s.y + s.h;
            entity.vy = 0;
          }
        }
      }
      return landed;
    },

    distance(ax, ay, bx, by) {
      const dx = ax - bx;
      const dy = ay - by;
      return Math.sqrt(dx * dx + dy * dy);
    }
  };

  window.NegeriPhysics = Physics;
})();


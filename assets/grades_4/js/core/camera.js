/* Modul Kamera Side-Scrolling Halus dengan Look-Ahead */
(function () {
  class Camera {
    constructor() {
      this.x = 0;
      this.y = 0;
      this.targetX = 0;
      this.targetY = 0;
      this.lookAhead = 0;
      this.shakeTimer = 0;
      this.shakeAmp = 0;
    }

    reset(x = 0, y = 0) {
      this.x = x;
      this.y = y;
      this.targetX = x;
      this.targetY = y;
      this.lookAhead = 0;
      this.shakeTimer = 0;
    }

    shake(amp = 4, duration = 0.16) {
      this.shakeAmp = Math.min(amp, 6);
      this.shakeTimer = Math.min(duration, 0.22);
    }

    follow(target, viewW, worldW, dt, focusOffsetX = 0) {
      const safeDt = Math.min(0.05, dt || 0.016);
      const facing = target.facing || 1;
      const moveBias = Math.abs(target.vx || 0) > 20 ? facing * 58 : facing * 24;
      const laLerp = 1 - Math.exp(-3.5 * safeDt);
      this.lookAhead += (moveBias - this.lookAhead) * laLerp;

      const desired = target.x + target.w / 2 - viewW * 0.42 + this.lookAhead + focusOffsetX;
      const maxX = Math.max(0, worldW - viewW);
      this.targetX = Math.max(0, Math.min(maxX, desired));
      const lerpX = 1 - Math.exp(-6.5 * safeDt);
      this.x += (this.targetX - this.x) * lerpX;

      // Subtle vertical tracking saat melompat ke platform tinggi
      const desiredY = target.y < 230 ? Math.max(-42, (target.y - 230) * 0.25) : 0;
      this.targetY = desiredY;
      const lerpY = 1 - Math.exp(-5.0 * safeDt);
      this.y += (this.targetY - this.y) * lerpY;

      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - safeDt);
      }
    }

    getRenderX() {
      const sx = this.shakeTimer > 0 ? (Math.random() - 0.5) * 2 * this.shakeAmp : 0;
      return Math.round(this.x + sx);
    }

    getRenderY() {
      const sy = this.shakeTimer > 0 ? (Math.random() - 0.5) * 2 * this.shakeAmp : 0;
      return Math.round(this.y + sy);
    }
  }

  window.NegeriCamera = Camera;
})();


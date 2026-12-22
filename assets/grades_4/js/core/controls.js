/* Modul Kontrol PC (Keyboard) & Android (Touch) */
(function () {
  class InputController {
    constructor() {
      this.keys = {};
      this.touch = { left: false, right: false, jump: false, interact: false };
      this.jumpBuffer = 0;
      this.interactPressed = false;
      this.boundKeyDown = this.onKeyDown.bind(this);
      this.boundKeyUp = this.onKeyUp.bind(this);
    }

    attach() {
      window.addEventListener('keydown', this.boundKeyDown, { passive: false });
      window.addEventListener('keyup', this.boundKeyUp);
    }

    detach() {
      window.removeEventListener('keydown', this.boundKeyDown);
      window.removeEventListener('keyup', this.boundKeyUp);
    }

    onKeyDown(e) {
      const code = e.code;
      const isTyping = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');

      if (!isTyping && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) {
        e.preventDefault();
      }

      if (!this.keys[code]) {
        if (!isTyping && (code === 'Space' || code === 'ArrowUp' || code === 'KeyW')) {
          this.jumpBuffer = 0.14;
        }
        if (!isTyping && code === 'KeyE') {
          this.interactPressed = true;
        }
      }
      this.keys[code] = true;
    }

    onKeyUp(e) {
      this.keys[e.code] = false;
    }

    bindTouchButton(btn, controlName) {
      if (!btn) return;
      const start = (e) => {
        e.preventDefault();
        window.NegeriAudio.init();
        this.touch[controlName] = true;
        btn.classList.add('is-pressed');
        if (controlName === 'jump') this.jumpBuffer = 0.14;
        if (controlName === 'interact') this.interactPressed = true;
      };
      const end = (e) => {
        e.preventDefault();
        this.touch[controlName] = false;
        btn.classList.remove('is-pressed');
      };
      btn.addEventListener('touchstart', start, { passive: false });
      btn.addEventListener('touchend', end, { passive: false });
      btn.addEventListener('touchcancel', end, { passive: false });
      btn.addEventListener('mousedown', start);
      btn.addEventListener('mouseup', end);
      btn.addEventListener('mouseleave', end);
    }

    clearAll() {
      this.keys = {};
      this.touch = { left: false, right: false, jump: false, interact: false };
      this.jumpBuffer = 0;
      this.interactPressed = false;
    }

    consumeJump() {
      if (this.jumpBuffer > 0) {
        this.jumpBuffer = 0;
        return true;
      }
      return false;
    }

    consumeInteract() {
      if (this.interactPressed) {
        this.interactPressed = false;
        return true;
      }
      return false;
    }

    update(dt) {
      if (this.jumpBuffer > 0) {
        this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
      }
    }

    get left() {
      return Boolean(this.keys.ArrowLeft || this.keys.KeyA || this.touch.left);
    }

    get right() {
      return Boolean(this.keys.ArrowRight || this.keys.KeyD || this.touch.right);
    }

    get run() {
      return Boolean(this.keys.ShiftLeft || this.keys.ShiftRight);
    }

    get jumpHeld() {
      return Boolean(this.keys.Space || this.keys.ArrowUp || this.keys.KeyW || this.touch.jump);
    }
  }

  window.NegeriControls = InputController;
})();


/* Modul Animasi Slow-Motion & GSAP Timeline Terkoordinasi */
(function () {
  const hasGsap = () => typeof window.gsap !== 'undefined';

  // Simpan timeline aktif agar tidak bertabrakan atau bocor memori
  let activeTimelines = {};

  function killKey(key) {
    if (activeTimelines[key]) {
      try {
        activeTimelines[key].kill();
      } catch (e) {}
      delete activeTimelines[key];
    }
  }

  const Anim = {
    durations: {
      fadeIn: 0.8,
      slideIn: 0.9,
      panelEntrance: 1.0,
      buttonEntrance: 0.7,
      exit: 0.6
    },

    killAll() {
      Object.keys(activeTimelines).forEach(killKey);
    },

    /* Transisi masuk halaman lembut (0.8s easeOut) */
    transitionScreen(el, key = 'screen') {
      if (!el) return;
      killKey(key);
      if (hasGsap()) {
        const tl = window.gsap.timeline();
        tl.fromTo(
          el,
          { opacity: 0 },
          { opacity: 1, duration: this.durations.fadeIn, ease: 'power2.out', clearProps: 'opacity' }
        );
        activeTimelines[key] = tl;
      } else {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 750, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      }
    },

    /* Urutan Main Menu: badge -> judul -> subjudul -> Play -> tombol lainnya satu per satu */
    playMenuSequence() {
      killKey('menu');
      const badges = document.querySelector('#screen-menu .menu-badges');
      const title = document.querySelector('#screen-menu .title-banner');
      const subtitle = document.querySelector('#screen-menu .menu-subtitle');
      const playBtn = document.getElementById('btn-play');
      const otherBtns = Array.from(document.querySelectorAll('#screen-menu .menu-btn-secondary'));

      if (hasGsap()) {
        const targets = [badges, title, subtitle, playBtn, ...otherBtns].filter(Boolean);
        window.gsap.set(targets, { opacity: 0, y: 18 });
        const tl = window.gsap.timeline({ defaults: { ease: 'power2.out' } });
        if (badges) tl.to(badges, { opacity: 1, y: 0, duration: 0.75 }, 0.25);
        if (title) tl.to(title, { opacity: 1, y: 0, duration: 0.9 }, 0.45);
        if (subtitle) tl.to(subtitle, { opacity: 1, y: 0, duration: 0.75 }, 0.7);
        if (playBtn) tl.to(playBtn, { opacity: 1, y: 0, duration: 0.75 }, 0.9);
        if (otherBtns.length) {
          tl.to(otherBtns, { opacity: 1, y: 0, duration: 0.7, stagger: 0.14, clearProps: 'transform,opacity' }, 1.12);
        }
        if (playBtn) tl.set(playBtn, { clearProps: 'transform,opacity' });
        if (title) tl.set(title, { clearProps: 'transform,opacity' });
        if (subtitle) tl.set(subtitle, { clearProps: 'transform,opacity' });
        if (badges) tl.set(badges, { clearProps: 'transform,opacity' });
        activeTimelines.menu = tl;
      } else {
        const targets = [badges, title, subtitle, playBtn, ...otherBtns].filter(Boolean);
        targets.forEach((el, i) => {
          el.animate(
            [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }],
            { duration: 750, delay: i * 160, fill: 'both', easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          );
        });
      }
    },

    /* Stagger elemen kartu/list dengan tempo lambat (0.7-0.95s) */
    staggerIn(selector, opts = {}) {
      const key = opts.key || 'stagger';
      killKey(key);
      const els = typeof selector === 'string' ? Array.from(document.querySelectorAll(selector)) : selector;
      if (!els || !els.length) return;
      const dur = opts.duration || 0.85;
      const stagger = opts.stagger || 0.12;
      const y = opts.y !== undefined ? opts.y : 18;

      if (hasGsap()) {
        window.gsap.set(els, { opacity: 0, y });
        const tl = window.gsap.timeline();
        tl.to(els, {
          opacity: 1,
          y: 0,
          duration: dur,
          stagger,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        });
        activeTimelines[key] = tl;
      } else {
        els.forEach((el, idx) => {
          el.animate(
            [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'translateY(0)' }],
            { duration: Math.round(dur * 1000), delay: Math.round(idx * stagger * 1000), fill: 'both', easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          );
        });
      }
    },

    /* Urutan masuk Papan Pertanyaan: Panel -> Badge -> Teks -> Opsi satu per satu -> Tombol Submit */
    playQuestionEntrance() {
      killKey('question');
      const card = document.getElementById('question-card');
      const header = document.getElementById('q-header-row');
      const qText = document.getElementById('q-text');
      const options = Array.from(document.querySelectorAll('#q-input-area .q-opt-btn, #q-input-area #q-text-input, #q-input-area .q-tile'));
      const footer = document.getElementById('q-footer-row');

      if (!card) return;
      if (hasGsap()) {
        const tl = window.gsap.timeline({ defaults: { ease: 'power2.out' } });
        window.gsap.set([header, qText, footer].filter(Boolean), { opacity: 0, y: 12 });
        if (options.length) window.gsap.set(options, { opacity: 0, y: 12 });

        tl.fromTo(card, { opacity: 0, y: 24, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'power3.out', clearProps: 'transform' });
        if (header) tl.to(header, { opacity: 1, y: 0, duration: 0.6, clearProps: 'transform,opacity' }, '-=0.5');
        if (qText) tl.to(qText, { opacity: 1, y: 0, duration: 0.75, clearProps: 'transform,opacity' }, '-=0.35');
        if (options.length) {
          tl.to(options, { opacity: 1, y: 0, duration: 0.65, stagger: 0.09, clearProps: 'transform,opacity' }, '-=0.3');
        }
        if (footer) tl.to(footer, { opacity: 1, y: 0, duration: 0.7, clearProps: 'transform,opacity' }, '-=0.2');
        activeTimelines.question = tl;
      } else {
        card.animate(
          [{ opacity: 0, transform: 'translateY(18px) scale(0.97)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }],
          { duration: 800, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      }
    },

    /* Panel modal masuk (1.0s smooth) */
    panelIn(el, key = 'panel') {
      if (!el) return;
      killKey(key);
      if (hasGsap()) {
        const tl = window.gsap.timeline();
        tl.fromTo(
          el,
          { opacity: 0, y: 22, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: this.durations.panelEntrance, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
        activeTimelines[key] = tl;
      } else {
        el.animate(
          [{ opacity: 0, transform: 'translateY(18px) scale(0.97)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }],
          { duration: 850, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      }
    },

    /* Panel modal keluar (0.6s smooth) lalu jalankan callback */
    panelOut(overlayEl, cardEl, onDone, key = 'panelOut') {
      if (!overlayEl) {
        if (onDone) onDone();
        return;
      }
      killKey(key);
      if (hasGsap()) {
        const tl = window.gsap.timeline({
          onComplete: () => {
            overlayEl.classList.add('hidden');
            window.gsap.set(overlayEl, { clearProps: 'opacity' });
            if (cardEl) window.gsap.set(cardEl, { clearProps: 'transform,opacity' });
            if (onDone) onDone();
          }
        });
        if (cardEl) {
          tl.to(cardEl, { opacity: 0, y: 14, scale: 0.97, duration: 0.45, ease: 'power2.inOut' }, 0);
        }
        tl.to(overlayEl, { opacity: 0, duration: this.durations.exit, ease: 'power2.inOut' }, 0.05);
        activeTimelines[key] = tl;
      } else {
        overlayEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, easing: 'ease-in-out' }).onfinish = () => {
          overlayEl.classList.add('hidden');
          if (onDone) onDone();
        };
      }
    },

    /* Animasi angka skor naik secara halus */
    animateNumber(el, fromVal, toVal, duration = 0.85) {
      if (!el) return;
      if (hasGsap()) {
        const obj = { v: fromVal };
        window.gsap.to(obj, {
          v: toVal,
          duration,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = Math.round(obj.v);
          }
        });
      } else {
        el.textContent = toVal;
      }
    },

    /* Pop lembut tanpa bounce berlebihan */
    pop(el, scale = 1.04) {
      if (!el) return;
      if (hasGsap()) {
        window.gsap.fromTo(
          el,
          { scale: 0.97, opacity: 0.85 },
          { scale: 1, opacity: 1, duration: 0.7, ease: 'power2.out', clearProps: 'transform,opacity' }
        );
      } else {
        el.animate(
          [{ transform: 'scale(0.97)', opacity: 0.85 }, { transform: `scale(${scale})`, opacity: 1 }, { transform: 'scale(1)', opacity: 1 }],
          { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      }
    },

    /* Getar lembut untuk jawaban salah */
    shake(el) {
      if (!el) return;
      if (hasGsap()) {
        window.gsap.fromTo(el, { x: -6 }, { x: 0, duration: 0.65, ease: 'power2.out', clearProps: 'transform' });
      } else {
        el.animate(
          [{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }],
          { duration: 480, easing: 'ease-in-out' }
        );
      }
    }
  };

  window.NegeriAnim = Anim;
})();


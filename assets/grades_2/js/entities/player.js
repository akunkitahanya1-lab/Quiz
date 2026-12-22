/* Protagonis Utama: RIKO — Original Classic 2D Retro Pixel Art Platformer Hero */
(function () {
  const OUT = '#141013';

  const P = {
    // Topi merah bata (3 tingkat shading)
    hatHi: '#e05a3f',
    hat: '#b93827',
    hatDark: '#7f1f14',
    // Emblem bintang original emas
    goldHi: '#fef08a',
    gold: '#facc15',
    goldDark: '#b45309',
    // Rambut cokelat gelap bergelombang
    hairHi: '#7c4a2d',
    hair: '#4a2816',
    hairDark: '#2a150b',
    // Kulit natural & pipi
    skinHi: '#ffdec0',
    skin: '#f4ba8e',
    skinDark: '#d18a5c',
    blush: '#ee8b8b',
    mouth: '#8c3b2b',
    // Mata cokelat gelap
    eyeWhite: '#ffffff',
    eyeIris: '#4a2511',
    eyePupil: '#141013',
    // Kaos krem
    shirtHi: '#fffbeb',
    shirt: '#f3e5c3',
    shirtDark: '#cbb58b',
    // Rompi pendek biru tua
    vestHi: '#3b6ea5',
    vest: '#1e3a5f',
    vestDark: '#10233d',
    // Celana pendek petualang biru
    pantsHi: '#60a5fa',
    pants: '#2563eb',
    pantsDark: '#1d4ed8',
    // Sabuk & tas kecil cokelat
    beltHi: '#b45309',
    belt: '#78350f',
    beltDark: '#451a03',
    // Sarung tangan putih krem
    gloveHi: '#ffffff',
    glove: '#f1ece1',
    gloveDark: '#c7bfb0',
    // Sepatu bot cokelat kemerahan besar
    bootHi: '#b94a34',
    boot: '#8b2e1d',
    bootDark: '#56190f',
    sole: '#1e1b18',
    lace: '#f3e5c3'
  };

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  }

  function pxOut(ctx, x, y, w, h, fill, s = 1) {
    px(ctx, x - s, y - s, w + s * 2, h + s * 2, OUT);
    px(ctx, x, y, w, h, fill);
  }

  function drawStarEmblem(ctx, cx, cy, u) {
    px(ctx, cx - 1.5 * u, cy - 1.5 * u, 3 * u, 3 * u, OUT);
    px(ctx, cx - 1.0 * u, cy - 2.0 * u, 2 * u, 4 * u, OUT);
    px(ctx, cx - 2.0 * u, cy - 1.0 * u, 4 * u, 2 * u, OUT);
    px(ctx, cx - 0.8 * u, cy - 1.4 * u, 1.6 * u, 2.8 * u, P.gold);
    px(ctx, cx - 1.4 * u, cy - 0.8 * u, 2.8 * u, 1.6 * u, P.gold);
    px(ctx, cx - 0.5 * u, cy - 0.9 * u, 1.0 * u, 1.0 * u, P.goldHi);
    px(ctx, cx + 0.1 * u, cy + 0.2 * u, 0.7 * u, 0.7 * u, P.goldDark);
  }

  function pickFrame(state, t) {
    const table = {
      idle: { count: 8, fps: 5.5 },
      walk: { count: 8, fps: 9.5 },
      run: { count: 10, fps: 14.0 },
      jump: { count: 5, fps: 10.0 },
      fall: { count: 3, fps: 8.0 },
      land: { count: 4, fps: 12.0 },
      turn: { count: 3, fps: 12.0 },
      interact: { count: 4, fps: 8.0 },
      damage: { count: 3, fps: 10.0 },
      victory: { count: 8, fps: 8.0 },
      defeat: { count: 3, fps: 4.0 }
    };
    const cfg = table[state] || table.idle;
    return Math.floor(t * cfg.fps) % cfg.count;
  }

  function pickExpression(state, f) {
    if (state === 'victory') return 'victory';
    if (state === 'damage' || state === 'defeat') return 'sad';
    if (state === 'jump') return 'surprised';
    if (state === 'run' || state === 'interact' || state === 'turn') return 'focus';
    if (state === 'idle' && (f === 2 || f === 3)) return 'happy';
    return 'normal';
  }

  /* ================== LAYER 1: BACK HAIR (FRONT & BACK VIEW) ================== */
  function drawBackHair(ctx, cx, topY, u, view) {
    if (view === 'back') {
      pxOut(ctx, cx - 7.0 * u, topY + 3.0 * u, 14.0 * u, 8.2 * u, P.hair, 0.9 * u);
      px(ctx, cx - 6.0 * u, topY + 4.0 * u, 12.0 * u, 5.8 * u, P.hairDark);
      px(ctx, cx - 5.0 * u, topY + 4.6 * u, 4.0 * u, 2.2 * u, P.hairHi);
      px(ctx, cx + 1.0 * u, topY + 5.2 * u, 3.6 * u, 2.0 * u, P.hair);
      // Ujung rambut bergelombang bawah topi
      px(ctx, cx - 5.5 * u, topY + 9.4 * u, 2.4 * u, 2.2 * u, P.hairDark);
      px(ctx, cx - 1.5 * u, topY + 9.8 * u, 3.0 * u, 2.0 * u, P.hair);
      px(ctx, cx + 3.0 * u, topY + 9.3 * u, 2.4 * u, 2.2 * u, P.hairDark);
    } else if (view === 'front') {
      // Sisi rambut cokelat gelap menyembul di belakang telinga
      pxOut(ctx, cx - 7.6 * u, topY + 4.0 * u, 2.4 * u, 5.6 * u, P.hairDark, 0.7 * u);
      pxOut(ctx, cx + 5.2 * u, topY + 4.0 * u, 2.4 * u, 5.6 * u, P.hairDark, 0.7 * u);
      px(ctx, cx - 7.2 * u, topY + 4.5 * u, 1.4 * u, 3.6 * u, P.hair);
      px(ctx, cx + 5.8 * u, topY + 4.5 * u, 1.4 * u, 3.6 * u, P.hair);
    }
  }

  /* ================== LAYER 2: HEAD (NATURAL ROUNDED OVAL) ================== */
  function drawHead(ctx, cx, topY, u, view) {
    // Leher pendek natural
    px(ctx, cx - 2.2 * u, topY + 10.6 * u, 4.4 * u, 2.8 * u, P.skinDark);

    if (view === 'front' || view === 'back') {
      // Telinga kiri & kanan
      pxOut(ctx, cx - 7.4 * u, topY + 5.2 * u, 1.8 * u, 2.8 * u, P.skin, 0.7 * u);
      pxOut(ctx, cx + 5.6 * u, topY + 5.2 * u, 1.8 * u, 2.8 * u, P.skin, 0.7 * u);
      px(ctx, cx - 7.0 * u, topY + 5.8 * u, 1.0 * u, 1.6 * u, P.skinDark);
      px(ctx, cx + 6.0 * u, topY + 5.8 * u, 1.0 * u, 1.6 * u, P.skinDark);

      // Siluet kepala membulat bertingkat (bukan kubus!)
      const rows = [
        { y: 1.0, w: 10.0 },
        { y: 2.0, w: 11.8 },
        { y: 3.0, w: 12.6 },
        { y: 4.0, w: 13.0 },
        { y: 5.0, w: 13.0 },
        { y: 6.0, w: 12.6 },
        { y: 7.0, w: 12.0 },
        { y: 8.0, w: 10.8 },
        { y: 9.0, w: 8.8 },
        { y: 10.0, w: 6.0 }
      ];
      rows.forEach(r => px(ctx, cx - (r.w / 2 + 0.8) * u, topY + (r.y - 0.5) * u, (r.w + 1.6) * u, 1.8 * u, OUT));
      rows.forEach(r => px(ctx, cx - (r.w / 2) * u, topY + r.y * u, r.w * u, 1.2 * u, view === 'back' ? P.skinDark : P.skin));

      if (view === 'front') {
        // Highlight dahi & pipi
        px(ctx, cx - 3.6 * u, topY + 2.6 * u, 7.2 * u, 1.8 * u, P.skinHi);
        px(ctx, cx - 4.4 * u, topY + 6.8 * u, 2.0 * u, 1.2 * u, P.skinHi);
        px(ctx, cx + 2.4 * u, topY + 6.8 * u, 2.0 * u, 1.2 * u, P.skinHi);
        // Shading dagu
        px(ctx, cx - 3.8 * u, topY + 9.2 * u, 7.6 * u, 1.0 * u, P.skinDark);
        px(ctx, cx - 2.2 * u, topY + 10.0 * u, 4.4 * u, 0.9 * u, P.skinDark);
      }
    } else {
      // Side profile (facing right = +1, left = -1)
      const dir = view === 'left' ? -1 : 1;
      // Telinga di sisi belakang kepala
      pxOut(ctx, cx - dir * 5.2 * u - 1.0 * u, topY + 5.2 * u, 2.0 * u, 3.0 * u, P.skin, 0.7 * u);
      px(ctx, cx - dir * 5.0 * u - 0.4 * u, topY + 6.0 * u, 0.9 * u, 1.4 * u, P.skinDark);

      const rows = [
        { y: 1.0, w: 9.6, off: 0 },
        { y: 2.0, w: 11.2, off: 0.2 },
        { y: 3.0, w: 12.0, off: 0.3 },
        { y: 4.0, w: 12.2, off: 0.4 },
        { y: 5.0, w: 12.2, off: 0.5 },
        { y: 6.0, w: 11.8, off: 0.6 },
        { y: 7.0, w: 11.0, off: 0.5 },
        { y: 8.0, w: 9.8, off: 0.3 },
        { y: 9.0, w: 8.0, off: 0.1 },
        { y: 10.0, w: 5.4, off: -0.1 }
      ];
      rows.forEach(r => {
        const rx = cx + dir * r.off * u - (r.w / 2 + 0.8) * u;
        px(ctx, rx, topY + (r.y - 0.5) * u, (r.w + 1.6) * u, 1.8 * u, OUT);
      });
      rows.forEach(r => {
        const rx = cx + dir * r.off * u - (r.w / 2) * u;
        px(ctx, rx, topY + r.y * u, r.w * u, 1.2 * u, P.skin);
      });
      // Highlight dahi & pipi
      px(ctx, cx + dir * 2.2 * u - 1.6 * u, topY + 2.8 * u, 3.2 * u, 2.0 * u, P.skinHi);
      // Shading rahang belakang & bawah dagu
      px(ctx, cx - dir * 2.8 * u - 1.6 * u, topY + 8.8 * u, 4.0 * u, 1.2 * u, P.skinDark);
      // Hidung kecil membulat di profil
      const nx = dir === 1 ? cx + 6.4 * u : cx - 8.2 * u;
      pxOut(ctx, nx, topY + 6.0 * u, 1.8 * u, 1.8 * u, P.skin, 0.7 * u);
      px(ctx, nx + (dir === 1 ? 0.5 * u : 0.2 * u), topY + 6.2 * u, 0.9 * u, 0.8 * u, P.skinHi);
    }
  }

  /* ================== LAYER 3: FACE (NOSE, BLUSH, MOUTH) ================== */
  function drawFace(ctx, cx, topY, u, view, expr) {
    if (view === 'back') return;
    if (view === 'front') {
      // Pipi kemerahan halus
      px(ctx, cx - 5.2 * u, topY + 7.2 * u, 2.0 * u, 1.1 * u, P.blush);
      px(ctx, cx + 3.2 * u, topY + 7.2 * u, 2.0 * u, 1.1 * u, P.blush);
      // Hidung kecil membulat
      px(ctx, cx - 0.9 * u, topY + 6.5 * u, 1.8 * u, 1.4 * u, P.skinDark);
      px(ctx, cx - 0.5 * u, topY + 6.3 * u, 1.0 * u, 0.8 * u, P.skinHi);
      // Mulut sesuai ekspresi
      if (expr === 'happy' || expr === 'victory') {
        px(ctx, cx - 2.0 * u, topY + 8.2 * u, 4.0 * u, 0.8 * u, P.mouth);
        px(ctx, cx - 1.4 * u, topY + 8.8 * u, 2.8 * u, 0.9 * u, '#ffffff');
      } else if (expr === 'surprised') {
        pxOut(ctx, cx - 1.0 * u, topY + 8.2 * u, 2.0 * u, 1.6 * u, P.mouth, 0.5 * u);
      } else if (expr === 'sad') {
        px(ctx, cx - 1.6 * u, topY + 8.9 * u, 3.2 * u, 0.7 * u, P.mouth);
        px(ctx, cx - 2.0 * u, topY + 9.3 * u, 0.8 * u, 0.6 * u, P.mouth);
        px(ctx, cx + 1.2 * u, topY + 9.3 * u, 0.8 * u, 0.6 * u, P.mouth);
      } else if (expr === 'focus') {
        px(ctx, cx - 1.4 * u, topY + 8.5 * u, 2.8 * u, 0.8 * u, P.mouth);
      } else {
        px(ctx, cx - 1.8 * u, topY + 8.4 * u, 3.6 * u, 0.7 * u, P.mouth);
        px(ctx, cx - 2.2 * u, topY + 8.1 * u, 0.7 * u, 0.6 * u, P.mouth);
        px(ctx, cx + 1.5 * u, topY + 8.1 * u, 0.7 * u, 0.6 * u, P.mouth);
      }
    } else {
      const dir = view === 'left' ? -1 : 1;
      // Pipi blush
      px(ctx, cx + dir * 3.0 * u - 1.0 * u, topY + 7.2 * u, 2.0 * u, 1.1 * u, P.blush);
      // Mulut profil
      const mx = dir === 1 ? cx + 3.4 * u : cx - 5.6 * u;
      if (expr === 'surprised') {
        px(ctx, mx, topY + 8.2 * u, 1.6 * u, 1.3 * u, P.mouth);
      } else if (expr === 'sad') {
        px(ctx, mx, topY + 8.9 * u, 2.0 * u, 0.7 * u, P.mouth);
      } else {
        px(ctx, mx, topY + 8.4 * u, 2.2 * u, 0.8 * u, P.mouth);
      }
    }
  }

  /* ================== LAYER 4: EYES & EYEBROWS ================== */
  function drawEyesAndBrows(ctx, cx, topY, u, view, expr, blink) {
    if (view === 'back') return;

    const drawSingleEye = (ex, ey, w, h) => {
      if (blink) {
        px(ctx, ex, ey + h * 0.55, w, 0.9 * u, OUT);
        return;
      }
      // Kelopak atas
      px(ctx, ex - 0.3 * u, ey - 0.4 * u, w + 0.6 * u, 0.8 * u, OUT);
      // Sklera putih
      px(ctx, ex, ey + 0.2 * u, w, h, P.eyeWhite);
      // Iris cokelat gelap & pupil
      const iw = w * 0.64;
      const ih = h * 0.82;
      const ix = ex + (w - iw) * 0.5;
      px(ctx, ix, ey + 0.4 * u, iw, ih, P.eyeIris);
      px(ctx, ix + iw * 0.22, ey + 0.7 * u, iw * 0.56, ih * 0.62, P.eyePupil);
      // Sparkle putih kecil
      px(ctx, ix + 0.2 * u, ey + 0.45 * u, 0.9 * u, 0.9 * u, P.eyeWhite);
      px(ctx, ix + iw * 0.62, ey + ih * 0.62, 0.5 * u, 0.5 * u, P.eyeWhite);
    };

    if (view === 'front') {
      const ew = 2.8 * u;
      const eh = 3.1 * u;
      const ey = topY + 4.2 * u;
      drawSingleEye(cx - 4.4 * u, ey, ew, eh);
      drawSingleEye(cx + 1.8 * u, ey, ew, eh);
      // Alis ekspresif
      const bOff = expr === 'surprised' ? -0.7 * u : expr === 'focus' ? 0.4 * u : expr === 'sad' ? 0.2 * u : 0;
      px(ctx, cx - 4.6 * u, topY + 3.0 * u + bOff, 2.8 * u, 0.85 * u, P.hairDark);
      px(ctx, cx + 1.8 * u, topY + 3.0 * u + bOff, 2.8 * u, 0.85 * u, P.hairDark);
    } else {
      const dir = view === 'left' ? -1 : 1;
      const ex = dir === 1 ? cx + 1.8 * u : cx - 4.6 * u;
      const ey = topY + 4.2 * u;
      drawSingleEye(ex, ey, 2.7 * u, 2.9 * u);
      const bOff = expr === 'surprised' ? -0.7 * u : expr === 'focus' ? 0.4 * u : 0;
      px(ctx, ex - 0.1 * u, topY + 3.0 * u + bOff, 2.9 * u, 0.85 * u, P.hairDark);
    }
  }

  /* ================== LAYER 5: FRONT HAIR (PEEKING FROM UNDER HAT) ================== */
  function drawFrontHair(ctx, cx, topY, u, view) {
    if (view === 'back') return;
    if (view === 'front') {
      // Poni bergelombang sedikit di kiri, tengah, kanan bawah visor
      pxOut(ctx, cx - 6.6 * u, topY + 1.8 * u, 3.0 * u, 2.4 * u, P.hair, 0.6 * u);
      px(ctx, cx - 6.0 * u, topY + 2.1 * u, 1.4 * u, 1.0 * u, P.hairHi);
      pxOut(ctx, cx + 3.6 * u, topY + 1.8 * u, 3.0 * u, 2.4 * u, P.hair, 0.6 * u);
      px(ctx, cx + 4.0 * u, topY + 2.1 * u, 1.4 * u, 1.0 * u, P.hairHi);
      px(ctx, cx - 1.2 * u, topY + 1.9 * u, 2.2 * u, 1.4 * u, P.hairDark);
      px(ctx, cx - 0.6 * u, topY + 2.0 * u, 1.0 * u, 0.8 * u, P.hairHi);
    } else {
      const dir = view === 'left' ? -1 : 1;
      // Rambut samping belakang & depan di bawah topi
      const backX = dir === 1 ? cx - 6.6 * u : cx + 1.6 * u;
      pxOut(ctx, backX, topY + 1.8 * u, 5.0 * u, 5.4 * u, P.hair, 0.7 * u);
      px(ctx, backX + 0.8 * u, topY + 2.4 * u, 2.4 * u, 2.6 * u, P.hairHi);
      px(ctx, backX + 0.5 * u, topY + 5.6 * u, 3.6 * u, 1.4 * u, P.hairDark);
      // Helai depan kecil dekat pelipis
      const frontX = dir === 1 ? cx + 3.2 * u : cx - 5.6 * u;
      pxOut(ctx, frontX, topY + 1.8 * u, 2.4 * u, 2.2 * u, P.hair, 0.5 * u);
      px(ctx, frontX + 0.5 * u, topY + 2.0 * u, 1.0 * u, 0.9 * u, P.hairHi);
    }
  }

  /* ================== LAYER 6: HAT (BRICK RED EXPLORER CAP + STAR EMBLEM) ================== */
  function drawHat(ctx, cx, topY, u, view, tiltY = 0) {
    const hy = topY + tiltY;
    if (view === 'front' || view === 'back') {
      // Kubah topi mengikuti kepala oval (bertingkat, bukan kotak)
      const capRows = [
        { y: -4.2, w: 9.0 },
        { y: -3.2, w: 12.2 },
        { y: -2.2, w: 14.0 },
        { y: -1.0, w: 15.0 },
        { y: 0.2, w: 15.2 },
        { y: 1.2, w: 14.6 }
      ];
      capRows.forEach(r => px(ctx, cx - (r.w / 2 + 0.9) * u, hy + (r.y - 0.5) * u, (r.w + 1.8) * u, 1.9 * u, OUT));
      capRows.forEach(r => px(ctx, cx - (r.w / 2) * u, hy + r.y * u, r.w * u, 1.3 * u, P.hat));

      // Highlight atas & bayangan samping
      px(ctx, cx - 4.4 * u, hy - 3.6 * u, 8.8 * u, 1.8 * u, P.hatHi);
      px(ctx, cx - 6.6 * u, hy - 1.0 * u, 2.2 * u, 2.6 * u, P.hatDark);
      px(ctx, cx + 4.4 * u, hy - 1.0 * u, 2.2 * u, 2.6 * u, P.hatDark);
      // Jahitan kecil
      px(ctx, cx - 4.6 * u, hy + 0.2 * u, 9.2 * u, 0.5 * u, P.hatDark);

      if (view === 'front') {
        // Emblem bintang emas original di depan topi
        drawStarEmblem(ctx, cx, hy - 1.3 * u, u * 0.92);
        // Visor melengkung depan
        pxOut(ctx, cx - 6.8 * u, hy + 1.3 * u, 13.6 * u, 1.6 * u, P.hatDark, 0.7 * u);
        px(ctx, cx - 5.8 * u, hy + 1.4 * u, 11.6 * u, 0.8 * u, P.hat);
        px(ctx, cx - 3.2 * u, hy + 1.4 * u, 6.4 * u, 0.5 * u, P.hatHi);
      } else {
        // Tali adjuster kecil belakang topi
        pxOut(ctx, cx - 2.6 * u, hy + 1.0 * u, 5.2 * u, 1.6 * u, P.belt, 0.6 * u);
        px(ctx, cx - 0.8 * u, hy + 1.3 * u, 1.6 * u, 1.0 * u, P.gold);
      }
    } else {
      const dir = view === 'left' ? -1 : 1;
      const capRows = [
        { y: -4.2, w: 8.6, off: -0.4 },
        { y: -3.2, w: 11.6, off: -0.2 },
        { y: -2.2, w: 13.4, off: 0.0 },
        { y: -1.0, w: 14.2, off: 0.2 },
        { y: 0.2, w: 14.4, off: 0.2 },
        { y: 1.2, w: 13.8, off: 0.0 }
      ];
      capRows.forEach(r => px(ctx, cx + dir * r.off * u - (r.w / 2 + 0.9) * u, hy + (r.y - 0.5) * u, (r.w + 1.8) * u, 1.9 * u, OUT));
      capRows.forEach(r => px(ctx, cx + dir * r.off * u - (r.w / 2) * u, hy + r.y * u, r.w * u, 1.3 * u, P.hat));
      // Highlight atas topi
      px(ctx, cx - 3.6 * u, hy - 3.6 * u, 7.2 * u, 1.8 * u, P.hatHi);
      // Jahitan samping
      px(ctx, cx - 4.0 * u, hy - 1.2 * u, 8.0 * u, 0.5 * u, P.hatDark);
      // Emblem bintang di depan-samping topi
      drawStarEmblem(ctx, cx + dir * 4.4 * u, hy - 1.2 * u, u * 0.78);
      // Visor melengkung ke depan sesuai arah
      const vx = dir === 1 ? cx + 3.2 * u : cx - 10.6 * u;
      pxOut(ctx, vx, hy + 1.1 * u, 7.4 * u, 1.8 * u, P.hatDark, 0.8 * u);
      px(ctx, vx + (dir === 1 ? 0.5 * u : 0.6 * u), hy + 1.2 * u, 6.2 * u, 0.8 * u, P.hat);
    }
  }

  /* ================== LAYER 7: BACKPACK ================== */
  function drawBackpack(ctx, cx, bodyY, u, view, bounce = 0) {
    const by = bodyY + bounce;
    if (view === 'back') {
      pxOut(ctx, cx - 5.4 * u, by + 0.6 * u, 10.8 * u, 10.2 * u, P.belt, 0.9 * u);
      px(ctx, cx - 4.8 * u, by + 1.2 * u, 9.6 * u, 3.6 * u, P.beltHi);
      px(ctx, cx - 4.4 * u, by + 7.2 * u, 8.8 * u, 3.0 * u, P.beltDark);
      // Kantong kecil + gesper emas
      pxOut(ctx, cx - 3.2 * u, by + 5.6 * u, 6.4 * u, 3.2 * u, P.beltDark, 0.6 * u);
      px(ctx, cx - 1.0 * u, by + 4.0 * u, 2.0 * u, 2.0 * u, P.gold);
      px(ctx, cx - 0.5 * u, by + 4.3 * u, 1.0 * u, 1.0 * u, P.goldHi);
    } else if (view === 'right' || view === 'left') {
      const dir = view === 'left' ? -1 : 1;
      const bx = dir === 1 ? cx - 8.2 * u : cx + 3.2 * u;
      pxOut(ctx, bx, by + 0.8 * u, 5.0 * u, 9.4 * u, P.belt, 0.8 * u);
      px(ctx, bx + 0.6 * u, by + 1.4 * u, 3.8 * u, 3.0 * u, P.beltHi);
      px(ctx, bx + 0.6 * u, by + 7.0 * u, 3.8 * u, 2.6 * u, P.beltDark);
      px(ctx, bx + 1.8 * u, by + 4.0 * u, 1.6 * u, 1.6 * u, P.gold);
    }
  }

  /* ================== LAYER 8: BODY (SHIRT + DARK BLUE VEST) ================== */
  function drawBody(ctx, cx, bodyY, u, view) {
    // Kaos krem bagian dalam
    pxOut(ctx, cx - 5.2 * u, bodyY, 10.4 * u, 10.2 * u, P.shirt, 0.9 * u);
    px(ctx, cx - 4.4 * u, bodyY + 0.6 * u, 4.2 * u, 8.6 * u, P.shirtHi);
    px(ctx, cx + 2.2 * u, bodyY + 0.6 * u, 2.6 * u, 9.0 * u, P.shirtDark);

    if (view === 'front') {
      // Rompi pendek biru tua kiri & kanan
      pxOut(ctx, cx - 5.4 * u, bodyY + 0.2 * u, 3.9 * u, 9.6 * u, P.vest, 0.7 * u);
      pxOut(ctx, cx + 1.5 * u, bodyY + 0.2 * u, 3.9 * u, 9.6 * u, P.vest, 0.7 * u);
      // Highlight rompi
      px(ctx, cx - 4.8 * u, bodyY + 0.8 * u, 1.8 * u, 7.6 * u, P.vestHi);
      px(ctx, cx + 2.1 * u, bodyY + 0.8 * u, 1.8 * u, 7.6 * u, P.vestHi);
      // Bayangan bawah rompi
      px(ctx, cx - 5.0 * u, bodyY + 7.8 * u, 3.2 * u, 1.6 * u, P.vestDark);
      px(ctx, cx + 1.8 * u, bodyY + 7.8 * u, 3.2 * u, 1.6 * u, P.vestDark);
      // Emblem bintang kecil di rompi
      drawStarEmblem(ctx, cx - 3.3 * u, bodyY + 3.2 * u, u * 0.56);
      // Tali tas kecil di bahu
      px(ctx, cx - 4.6 * u, bodyY + 0.1 * u, 1.2 * u, 9.6 * u, P.belt);
      px(ctx, cx + 3.4 * u, bodyY + 0.1 * u, 1.2 * u, 9.6 * u, P.belt);
      // Kerah krem sederhana
      px(ctx, cx - 2.6 * u, bodyY - 0.3 * u, 5.2 * u, 1.4 * u, P.shirtHi);
    } else if (view === 'back') {
      pxOut(ctx, cx - 5.4 * u, bodyY + 0.2 * u, 10.8 * u, 9.6 * u, P.vest, 0.7 * u);
      px(ctx, cx - 4.6 * u, bodyY + 0.8 * u, 9.2 * u, 2.2 * u, P.vestHi);
      px(ctx, cx - 4.8 * u, bodyY + 7.8 * u, 9.6 * u, 1.8 * u, P.vestDark);
    } else {
      // Samping
      const dir = view === 'left' ? -1 : 1;
      pxOut(ctx, cx - 4.8 * u, bodyY + 0.2 * u, 9.6 * u, 9.6 * u, P.vest, 0.7 * u);
      px(ctx, cx - 4.0 * u, bodyY + 0.8 * u, 5.0 * u, 2.4 * u, P.vestHi);
      px(ctx, cx - 4.2 * u, bodyY + 7.8 * u, 8.4 * u, 1.6 * u, P.vestDark);
      // Tali tas
      px(ctx, cx - dir * 1.2 * u - 0.8 * u, bodyY + 0.2 * u, 1.6 * u, 9.4 * u, P.belt);
      // Sedikit kaos krem terlihat di bagian dada depan
      const fx = dir === 1 ? cx + 2.8 * u : cx - 4.8 * u;
      px(ctx, fx, bodyY + 0.6 * u, 2.0 * u, 8.6 * u, P.shirt);
    }
  }

  /* ================== LAYER 9: ARMS & CREAM GLOVES ================== */
  function drawArm(ctx, ax, ay, swingY, swingX, u, isBackArm = false) {
    const x = ax + swingX;
    const y = ay + swingY;
    // Lengan pendek kaos krem
    pxOut(ctx, x, y, 3.2 * u, 4.4 * u, isBackArm ? P.shirtDark : P.shirt, 0.7 * u);
    px(ctx, x + 0.4 * u, y + 0.5 * u, 1.4 * u, 2.4 * u, isBackArm ? P.shirt : P.shirtHi);
    // Lengan kulit pendek
    pxOut(ctx, x + 0.3 * u, y + 3.8 * u, 2.6 * u, 2.8 * u, isBackArm ? P.skinDark : P.skin, 0.6 * u);
    // Sarung tangan putih krem membulat
    pxOut(ctx, x - 0.2 * u, y + 6.0 * u, 3.6 * u, 3.6 * u, isBackArm ? P.gloveDark : P.glove, 0.7 * u);
    px(ctx, x + 0.3 * u, y + 6.5 * u, 1.8 * u, 1.4 * u, P.gloveHi);
    px(ctx, x + 0.4 * u, y + 8.6 * u, 2.4 * u, 0.8 * u, P.gloveDark);
  }

  /* ================== LAYER 10: PANTS & BELT ================== */
  function drawBeltAndPants(ctx, cx, hipY, u, view) {
    // Sabuk cokelat dengan gesper emas
    pxOut(ctx, cx - 5.4 * u, hipY, 10.8 * u, 2.2 * u, P.belt, 0.7 * u);
    px(ctx, cx - 4.8 * u, hipY + 0.3 * u, 9.6 * u, 0.8 * u, P.beltHi);
    if (view === 'front') {
      pxOut(ctx, cx - 1.5 * u, hipY - 0.1 * u, 3.0 * u, 2.4 * u, P.gold, 0.5 * u);
      px(ctx, cx - 0.8 * u, hipY + 0.2 * u, 1.2 * u, 0.9 * u, P.goldHi);
    } else if (view === 'right' || view === 'left') {
      const dir = view === 'left' ? -1 : 1;
      pxOut(ctx, cx + dir * 2.8 * u - 1.0 * u, hipY, 2.0 * u, 2.2 * u, P.gold, 0.5 * u);
    }
    // Bagian atas celana pendek biru
    pxOut(ctx, cx - 5.0 * u, hipY + 2.0 * u, 10.0 * u, 3.4 * u, P.pants, 0.7 * u);
    px(ctx, cx - 4.4 * u, hipY + 2.4 * u, 4.0 * u, 1.6 * u, P.pantsHi);
    px(ctx, cx + 1.4 * u, hipY + 3.4 * u, 3.2 * u, 1.6 * u, P.pantsDark);
  }

  /* ================== LAYER 11: LEGS & CHUNKY BOOTS ================== */
  function drawLegAndBoot(ctx, lx, ly, stepX, liftY, u, view, isBack = false) {
    const x = lx + stepX;
    const y = ly - liftY;
    // Pipa celana pendek biru
    pxOut(ctx, x, y, 4.0 * u, 4.2 * u, isBack ? P.pantsDark : P.pants, 0.7 * u);
    px(ctx, x + 0.5 * u, y + 0.5 * u, 1.8 * u, 2.6 * u, isBack ? P.pants : P.pantsHi);
    // Kaki sedikit terlihat
    px(ctx, x + 0.6 * u, y + 3.8 * u, 2.8 * u, 2.0 * u, isBack ? P.skinDark : P.skin);

    // Sepatu bot cokelat kemerahan besar & jelas
    const dir = view === 'left' ? -1 : 1;
    const toeExtra = (view === 'front' || view === 'back') ? 0.6 * u : 2.2 * u;
    const bx = view === 'left' ? x - toeExtra : x - 0.3 * u;
    const bw = 4.6 * u + toeExtra;
    const by = y + 5.2 * u;
    pxOut(ctx, bx, by, bw, 4.6 * u, isBack ? P.bootDark : P.boot, 0.8 * u);
    // Highlight sepatu
    px(ctx, bx + 0.6 * u, by + 0.6 * u, bw - 1.8 * u, 1.4 * u, isBack ? P.boot : P.bootHi);
    // Tali sepatu krem
    if (view !== 'back') {
      const laceX = view === 'front' ? bx + 1.4 * u : (dir === 1 ? bx + 2.4 * u : bx + 1.4 * u);
      px(ctx, laceX, by + 0.9 * u, 1.6 * u, 0.6 * u, P.lace);
      px(ctx, laceX, by + 2.0 * u, 1.6 * u, 0.6 * u, P.lace);
    }
    // Sol gelap tebal
    px(ctx, bx - 0.2 * u, by + 3.6 * u, bw + 0.4 * u, 1.2 * u, P.sole);
  }

  /* ================== MAIN RENDERER: RIKO ================== */
  function drawRiko(ctx, state = 'idle', t = 0, view = 'right') {
    // Ukuran sprite proporsional tepat dengan hitbox 34x56
    const u = 1.48;
    const f = pickFrame(state, t);
    const expr = pickExpression(state, f);
    const blink = (state === 'idle' && (f === 5)) || (state === 'walk' && f === 6);

    // Parameter animasi tiap state (8f idle, 8f walk, 10f run, 5f jump, 3f fall, 4f land, 3f turn, 4f interact, 3f damage, 8f victory)
    let bobY = 0;
    let leanX = 0;
    let hatTilt = 0;
    let bagBounce = 0;
    let legLX = 0, legRX = 0, legLLift = 0, legRLift = 0;
    let armLX = 0, armLY = 0, armRX = 0, armRY = 0;
    let squashX = 1, squashY = 1;

    if (state === 'idle') {
      const b = [0, 0, -0.7, -1.2, -1.2, -0.7, 0, 0.4][f];
      bobY = b * u;
      hatTilt = (f === 3 || f === 4) ? -0.35 * u : 0;
      armLY = (f === 2 || f === 3) ? 0.5 * u : 0;
      armRY = (f === 2 || f === 3) ? 0.5 * u : 0;
    } else if (state === 'walk') {
      const phase = [0, 1, 2, 3, 2, 1, 0, -1][f];
      const bob = [0, -0.8, -1.3, -0.5, 0, -0.8, -1.3, -0.5][f];
      bobY = bob * u;
      bagBounce = (f % 2 === 0 ? 0.4 : -0.4) * u;
      hatTilt = bob * 0.25 * u;
      legLX = phase * 1.45 * u;
      legRX = -phase * 1.45 * u;
      legLLift = f < 4 ? (f === 1 || f === 2 ? 1.8 * u : 0.4 * u) : 0;
      legRLift = f >= 4 ? (f === 5 || f === 6 ? 1.8 * u : 0.4 * u) : 0;
      armLX = -phase * 1.8 * u;
      armRX = phase * 1.8 * u;
      armLY = Math.abs(phase) * -0.4 * u;
      armRY = Math.abs(phase) * -0.4 * u;
    } else if (state === 'run') {
      const wave = Math.sin((f / 10) * Math.PI * 2);
      const bob = Math.abs(Math.cos((f / 10) * Math.PI * 2));
      bobY = -bob * 2.2 * u;
      leanX = (view === 'left' ? -1.4 : view === 'right' ? 1.4 : 0) * u;
      hatTilt = (f % 3 === 0 ? -0.7 : 0.2) * u;
      bagBounce = (f % 2 === 0 ? -1.0 : 0.8) * u;
      legLX = wave * 3.1 * u;
      legRX = -wave * 3.1 * u;
      legLLift = Math.max(0, wave) * 2.8 * u;
      legRLift = Math.max(0, -wave) * 2.8 * u;
      armLX = -wave * 3.2 * u;
      armRX = wave * 3.2 * u;
      armLY = -Math.abs(wave) * 1.6 * u;
      armRY = -Math.abs(wave) * 1.6 * u;
    } else if (state === 'anticipation') {
      squashY = 0.86;
      squashX = 1.14;
      bobY = 1.8 * u;
      armLY = 2.0 * u;
      armRY = 2.0 * u;
    } else if (state === 'jump') {
      const pJump = f / 4;
      bobY = (-1.6 - Math.sin(pJump * Math.PI) * 1.4) * u;
      hatTilt = -0.7 * u;
      legLLift = 2.4 * u;
      legRLift = 1.0 * u;
      legLX = -1.6 * u;
      legRX = 1.8 * u;
      armLY = -5.6 * u;
      armRY = -4.2 * u;
      squashX = 0.94;
      squashY = 1.06;
    } else if (state === 'fall') {
      bobY = (f === 1 ? -0.6 : 0) * u;
      hatTilt = -1.0 * u;
      legLLift = 1.0 * u;
      legRLift = 2.0 * u;
      armLY = -3.8 * u;
      armRY = -3.2 * u;
    } else if (state === 'land') {
      const sq = [0.84, 0.90, 0.96, 1.0][f];
      squashY = sq;
      squashX = 1 / sq;
      bobY = (1 - sq) * 10 * u;
      hatTilt = (1 - sq) * 4 * u;
      armLY = 1.4 * u;
      armRY = 1.4 * u;
    } else if (state === 'turn') {
      view = f === 1 ? 'front' : view;
      squashX = f === 1 ? 0.92 : 1.0;
      hatTilt = 0.4 * u;
    } else if (state === 'interact') {
      bobY = (f === 1 || f === 2 ? -0.8 : 0) * u;
      armRY = (f === 1 || f === 2 ? -4.8 : -2.6) * u;
      armRX = (view === 'left' ? -2.2 : 2.2) * u;
    } else if (state === 'damage') {
      bobY = -0.8 * u;
      leanX = (view === 'left' ? 1.8 : -1.8) * u;
      hatTilt = -0.9 * u;
      armLY = -2.0 * u;
      armRY = -2.0 * u;
    } else if (state === 'victory') {
      const hop = Math.abs(Math.sin((f / 8) * Math.PI * 2));
      bobY = -hop * 3.0 * u;
      armLY = -6.8 * u;
      armRY = -6.8 * u;
      hatTilt = -0.5 * u;
    } else if (state === 'defeat') {
      bobY = 1.4 * u;
      squashY = 0.92;
      armLY = 1.8 * u;
      armRY = 1.8 * u;
    }

    ctx.save();
    ctx.scale(squashX, squashY);

    const cx = 0;
    const baseY = 0; // kaki tepat di y = 0
    const legY = baseY - 9.8 * u;
    const hipY = legY - 4.6 * u + bobY;
    const bodyY = hipY - 9.6 * u;
    const headTopY = bodyY - 12.2 * u;

    // 1. Bayangan elips pixel di bawah sepatu
    ctx.fillStyle = 'rgba(20, 16, 19, 0.28)';
    ctx.fillRect(Math.round(-9 * u), Math.round(-1.5 * u), Math.round(18 * u), Math.round(3 * u));

    // Urutan layer sesuai arah pandang
    if (view === 'back') {
      drawLegAndBoot(ctx, -4.6 * u, legY, legLX, legLLift, u, view);
      drawLegAndBoot(ctx, 0.6 * u, legY, legRX, legRLift, u, view);
      drawBeltAndPants(ctx, cx, hipY, u, view);
      drawArm(ctx, -7.8 * u, bodyY + 0.6 * u, armLY, armLX, u);
      drawArm(ctx, 4.6 * u, bodyY + 0.6 * u, armRY, armRX, u);
      drawBody(ctx, cx, bodyY, u, view);
      drawBackpack(ctx, cx, bodyY, u, view, bagBounce);
      drawHead(ctx, cx, headTopY, u, view);
      drawBackHair(ctx, cx, headTopY, u, view);
      drawHat(ctx, cx, headTopY, u, view, hatTilt);
    } else if (view === 'front') {
      drawLegAndBoot(ctx, -4.8 * u, legY, legLX * 0.4, legLLift, u, view);
      drawLegAndBoot(ctx, 0.8 * u, legY, legRX * 0.4, legRLift, u, view);
      drawBeltAndPants(ctx, cx, hipY, u, view);
      drawArm(ctx, -8.2 * u, bodyY + 0.6 * u, armLY, armLX * 0.35, u);
      drawArm(ctx, 5.0 * u, bodyY + 0.6 * u, armRY, armRX * 0.35, u);
      drawBody(ctx, cx, bodyY, u, view);
      drawBackHair(ctx, cx, headTopY, u, view);
      drawHead(ctx, cx, headTopY, u, view);
      drawFace(ctx, cx, headTopY, u, view, expr);
      drawEyesAndBrows(ctx, cx, headTopY, u, view, expr, blink);
      drawFrontHair(ctx, cx, headTopY, u, view);
      drawHat(ctx, cx, headTopY, u, view, hatTilt);
    } else {
      // Side view (right / left)
      const dir = view === 'left' ? -1 : 1;
      const hx = leanX;
      // Lengan & kaki belakang
      drawArm(ctx, hx + dir * 1.4 * u - 1.6 * u, bodyY + 0.8 * u, armLY, armLX, u, true);
      drawLegAndBoot(ctx, hx - 2.2 * u, legY, legLX, legLLift, u, view, true);
      // Tas kecil di punggung
      drawBackpack(ctx, hx, bodyY, u, view, bagBounce);
      // Celana & tubuh
      drawBeltAndPants(ctx, hx, hipY, u, view);
      drawBody(ctx, hx, bodyY, u, view);
      // Kaki depan
      drawLegAndBoot(ctx, hx - 1.8 * u, legY, legRX, legRLift, u, view, false);
      // Kepala, wajah, mata, rambut, topi
      drawHead(ctx, hx, headTopY, u, view);
      drawFace(ctx, hx, headTopY, u, view, expr);
      drawEyesAndBrows(ctx, hx, headTopY, u, view, expr, blink);
      drawFrontHair(ctx, hx, headTopY, u, view);
      drawHat(ctx, hx, headTopY, u, view, hatTilt);
      // Lengan depan
      drawArm(ctx, hx - dir * 1.2 * u - 1.6 * u, bodyY + 0.8 * u, armRY, armRX, u, false);
    }

    ctx.restore();
  }

  // Wrapper kompatibilitas bersih untuk Menu & Preview
  function drawRikoFront(ctx, state = 'idle', t = 0) {
    drawRiko(ctx, state, t, 'front');
  }

  /* ================== KELAS PLAYER (HITBOX & PHYSICS TIDAK DIUBAH) ================== */
  class Player {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.w = 34;
      this.h = 56;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.onGround = false;
      this.wasOnGround = false;
      this.coyoteTimer = 0;
      this.animState = 'idle';
      this.animTime = 0;
      this.hp = 3;
      this.maxHp = 3;
      this.invulnTimer = 0;
      this.victoryMode = false;
      this.interactTimer = 0;
      this.landTimer = 0;
      this.turnTimer = 0;
      this.jumpPrepTimer = 0;
      this.dustTimer = 0;
      this.onDust = null;
      this.prevY = y;
      this.isRunning = false;
    }

    reset(x, y) {
      this.x = x;
      this.y = y;
      this.vx = 0;
      this.vy = 0;
      this.hp = this.maxHp;
      this.invulnTimer = 0;
      this.victoryMode = false;
      this.interactTimer = 0;
      this.landTimer = 0;
      this.turnTimer = 0;
      this.jumpPrepTimer = 0;
      this.dustTimer = 0;
      this.animState = 'idle';
    }

    emitDust(kind, count) {
      if (this.onDust) {
        this.onDust(this.x + this.w / 2, this.y + this.h - 2, this.facing, kind, count);
      }
    }

    takeDamage(knockDir = -1) {
      if (this.invulnTimer > 0 || this.victoryMode) return false;
      this.hp = Math.max(0, this.hp - 1);
      this.invulnTimer = 1.25;
      this.vy = -340;
      this.vx = knockDir * 220;
      this.animState = this.hp <= 0 ? 'defeat' : 'damage';
      window.NegeriAudio.playDamage();
      return true;
    }

    triggerVictory() {
      this.victoryMode = true;
      this.vx = 0;
      this.animState = 'victory';
    }

    triggerInteraction() {
      this.interactTimer = 0.45;
      this.animState = 'interact';
    }

    update(dt, controls, solids, worldW, worldH) {
      this.prevY = this.y;
      this.wasOnGround = this.onGround;
      this.animTime += dt;
      if (this.invulnTimer > 0) this.invulnTimer -= dt;
      if (this.interactTimer > 0) this.interactTimer -= dt;
      if (this.landTimer > 0) this.landTimer -= dt;
      if (this.turnTimer > 0) this.turnTimer -= dt;
      if (this.jumpPrepTimer > 0) this.jumpPrepTimer -= dt;

      if (this.victoryMode) {
        this.vy = Math.min(window.NegeriPhysics.MAX_FALL, this.vy + window.NegeriPhysics.GRAVITY * dt);
        this.y += this.vy * dt;
        this.resolveCollisionsY(solids);
        return false;
      }

      // Kecepatan & physics identik dengan versi sebelumnya
      const moveAxis = (controls.right ? 1 : 0) - (controls.left ? 1 : 0);
      const isRun = controls.run;
      this.isRunning = isRun && moveAxis !== 0;
      const targetSpeed = moveAxis * (isRun ? 355 : 265);
      const accel = this.onGround ? 14 : 8;
      this.vx += (targetSpeed - this.vx) * Math.min(1, accel * dt);
      if (Math.abs(this.vx) < 6 && moveAxis === 0) this.vx = 0;

      if (moveAxis !== 0 && moveAxis !== this.facing) {
        this.facing = moveAxis;
        if (this.onGround && Math.abs(this.vx) > 40) {
          this.turnTimer = 0.2;
          this.emitDust('walk', 2);
        }
      }

      if (this.onGround) this.coyoteTimer = 0.1;
      else if (this.coyoteTimer > 0) this.coyoteTimer -= dt;

      if (controls.jumpBuffer > 0 && this.coyoteTimer > 0) {
        this.vy = -660;
        this.onGround = false;
        this.coyoteTimer = 0;
        this.jumpPrepTimer = 0.08;
        controls.jumpBuffer = 0;
        window.NegeriAudio.playJump();
        this.emitDust('jump', 6);
      }

      this.vy = Math.min(window.NegeriPhysics.MAX_FALL, this.vy + window.NegeriPhysics.GRAVITY * dt);

      this.x += this.vx * dt;
      if (this.x < 12) { this.x = 12; this.vx = 0; }
      if (this.x + this.w > worldW - 12) { this.x = worldW - 12 - this.w; this.vx = 0; }
      this.resolveCollisionsX(solids);

      this.y += this.vy * dt;
      this.onGround = false;
      this.resolveCollisionsY(solids);

      if (!this.wasOnGround && this.onGround) {
        this.landTimer = 0.28;
        this.emitDust('land', 7);
      }

      // Dust saat berjalan & berlari
      if (this.onGround && Math.abs(this.vx) > 25) {
        this.dustTimer -= dt;
        if (this.dustTimer <= 0) {
          if (this.isRunning) {
            this.emitDust('run', 4);
            this.dustTimer = 0.10;
          } else {
            this.emitDust('walk', 2);
            this.dustTimer = 0.24;
          }
        }
      } else {
        this.dustTimer = 0.05;
      }

      // Penentuan state animasi
      if (this.hp <= 0) this.animState = 'defeat';
      else if (this.invulnTimer > 0.95) this.animState = 'damage';
      else if (this.interactTimer > 0) this.animState = 'interact';
      else if (this.jumpPrepTimer > 0) this.animState = 'anticipation';
      else if (!this.onGround) this.animState = this.vy < -20 ? 'jump' : 'fall';
      else if (this.landTimer > 0) this.animState = 'land';
      else if (this.turnTimer > 0) this.animState = 'turn';
      else if (Math.abs(this.vx) > 280) this.animState = 'run';
      else if (Math.abs(this.vx) > 18) this.animState = 'walk';
      else this.animState = 'idle';

      return this.y > worldH + 100;
    }

    resolveCollisionsX(solids) {
      for (let i = 0; i < solids.length; i++) {
        const s = solids[i];
        if (!s.solid || s.oneWay) continue;
        if (s.kind === 'disappear' && s.state === 'gone') continue;
        if (window.NegeriPhysics.overlap(this, s)) {
          if (this.vx > 0) this.x = s.x - this.w;
          else if (this.vx < 0) this.x = s.x + s.w;
          this.vx = 0;
        }
      }
    }

    resolveCollisionsY(solids) {
      for (let i = 0; i < solids.length; i++) {
        const s = solids[i];
        if (!s.solid && !s.oneWay) continue;
        if (s.kind === 'disappear' && s.state === 'gone') continue;
        if (window.NegeriPhysics.overlap(this, s)) {
          const prevBottom = this.prevY + this.h;
          const surfaceTol = s.oneWay ? 20 : 18;
          if (this.vy >= 0 && prevBottom <= s.y + surfaceTol) {
            if (s.kind === 'bounce') {
              this.y = s.y - this.h;
              this.vy = -790;
              this.onGround = false;
              this.jumpPrepTimer = 0.09;
              s.compress = 1.0;
              window.NegeriAudio.playJump();
              this.emitDust('jump', 8);
              continue;
            }
            this.y = s.y - this.h;
            this.vy = 0;
            this.onGround = true;
            if (s.dx) this.x += s.dx;
            if (s.dy) this.y += s.dy;
            if (s.kind === 'floating' && !this.wasOnGround) {
              s.dipOffset = 7;
            }
            if (s.kind === 'disappear' && s.state === 'solid') {
              s.state = 'shaking';
              s.timer = 0.65;
            }
          } else if (!s.oneWay && this.vy < 0 && this.prevY >= s.y + s.h - 14) {
            this.y = s.y + s.h;
            this.vy = 0;
          }
        }
      }
    }

    draw(ctx, camX, camY, scale = 1) {
      if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 14) % 2 === 0) return;
      const drawX = Math.round((this.x - camX + this.w / 2) * scale);
      const drawY = Math.round((this.y - camY + this.h) * scale);
      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.scale(scale, scale);
      const view = this.animState === 'turn' ? 'front' : (this.facing === -1 ? 'left' : 'right');
      drawRiko(ctx, this.animState, this.animTime, view);
      ctx.restore();
    }
  }

  window.NegeriPlayer = { Player, drawRiko, drawRikoFront };
})();

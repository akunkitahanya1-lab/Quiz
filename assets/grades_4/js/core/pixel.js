/* Modul Helper Pixel Art 8-Bit Murni (Semua Visual Dibuat Melalui Kode) */
(function () {
  function drawPixel(ctx, x, y, size, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(size), Math.round(size));
  }

  function drawPixelRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawPixelBox(ctx, x, y, w, h, fill, border = '#141013', thickness = 2) {
    drawPixelRect(ctx, x, y, w, h, border);
    drawPixelRect(ctx, x + thickness, y + thickness, w - thickness * 2, h - thickness * 2, fill);
  }

  /* Gambar matriks sprite pixel art (string array) dengan skala integer */
  function drawSpriteMatrix(ctx, matrix, palette, x, y, pSize = 2, flipX = false) {
    const h = matrix.length;
    const w = matrix[0].length;
    for (let row = 0; row < h; row++) {
      const line = matrix[row];
      for (let col = 0; col < w; col++) {
        const ch = line[col];
        if (ch === '.' || ch === ' ') continue;
        const color = palette[ch];
        if (!color) continue;
        const drawCol = flipX ? (w - 1 - col) : col;
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x + drawCol * pSize), Math.round(y + row * pSize), pSize, pSize);
      }
    }
  }

  /* Ikon SVG Pixel Art 8-Bit (tanpa Unicode/emoji) */
  function heartSVG(filled = true) {
    const fill = filled ? '#e11d48' : '#475569';
    const hi = filled ? '#fda4af' : '#64748b';
    return `<svg viewBox="0 0 11 10" width="18" height="16" style="image-rendering:pixelated;display:inline-block;vertical-align:middle;">
      <rect x="2" y="0" width="2" height="1" fill="#141013"/>
      <rect x="7" y="0" width="2" height="1" fill="#141013"/>
      <rect x="1" y="1" width="1" height="1" fill="#141013"/>
      <rect x="4" y="1" width="1" height="1" fill="#141013"/>
      <rect x="6" y="1" width="1" height="1" fill="#141013"/>
      <rect x="9" y="1" width="1" height="1" fill="#141013"/>
      <rect x="0" y="2" width="1" height="3" fill="#141013"/>
      <rect x="10" y="2" width="1" height="3" fill="#141013"/>
      <rect x="5" y="2" width="1" height="1" fill="#141013"/>
      <rect x="2" y="1" width="2" height="2" fill="${fill}"/>
      <rect x="7" y="1" width="2" height="2" fill="${fill}"/>
      <rect x="1" y="2" width="4" height="3" fill="${fill}"/>
      <rect x="6" y="2" width="4" height="3" fill="${fill}"/>
      <rect x="2" y="2" width="1" height="1" fill="${hi}"/>
      <rect x="2" y="5" width="7" height="1" fill="${fill}"/>
      <rect x="3" y="6" width="5" height="1" fill="${fill}"/>
      <rect x="4" y="7" width="3" height="1" fill="${fill}"/>
      <rect x="5" y="8" width="1" height="1" fill="${fill}"/>
      <rect x="1" y="5" width="1" height="1" fill="#141013"/>
      <rect x="9" y="5" width="1" height="1" fill="#141013"/>
      <rect x="2" y="6" width="1" height="1" fill="#141013"/>
      <rect x="8" y="6" width="1" height="1" fill="#141013"/>
      <rect x="3" y="7" width="1" height="1" fill="#141013"/>
      <rect x="7" y="7" width="1" height="1" fill="#141013"/>
      <rect x="4" y="8" width="1" height="1" fill="#141013"/>
      <rect x="6" y="8" width="1" height="1" fill="#141013"/>
      <rect x="5" y="9" width="1" height="1" fill="#141013"/>
    </svg>`;
  }

  function coinSVG() {
    return `<svg viewBox="0 0 10 10" width="14" height="14" style="image-rendering:pixelated;display:inline-block;vertical-align:middle;">
      <rect x="2" y="0" width="6" height="10" fill="#141013"/>
      <rect x="0" y="2" width="10" height="6" fill="#141013"/>
      <rect x="1" y="1" width="8" height="8" fill="#141013"/>
      <rect x="2" y="1" width="6" height="8" fill="#f59e0b"/>
      <rect x="1" y="2" width="8" height="6" fill="#f59e0b"/>
      <rect x="3" y="2" width="4" height="6" fill="#fde047"/>
      <rect x="4" y="3" width="2" height="4" fill="#b45309"/>
    </svg>`;
  }

  function starSVG() {
    return `<svg viewBox="0 0 11 11" width="15" height="15" style="image-rendering:pixelated;display:inline-block;vertical-align:middle;">
      <rect x="5" y="0" width="1" height="1" fill="#141013"/>
      <rect x="4" y="1" width="3" height="2" fill="#fbbf24"/>
      <rect x="1" y="3" width="9" height="2" fill="#fbbf24"/>
      <rect x="2" y="5" width="7" height="2" fill="#f59e0b"/>
      <rect x="2" y="7" width="3" height="2" fill="#f59e0b"/>
      <rect x="6" y="7" width="3" height="2" fill="#f59e0b"/>
      <rect x="4" y="3" width="2" height="2" fill="#fef9c3"/>
    </svg>`;
  }

  function crystalSVG(color = '#38bdf8') {
    return `<svg viewBox="0 0 10 12" width="14" height="16" style="image-rendering:pixelated;display:inline-block;vertical-align:middle;">
      <rect x="4" y="0" width="2" height="12" fill="#141013"/>
      <rect x="2" y="2" width="6" height="8" fill="#141013"/>
      <rect x="1" y="4" width="8" height="4" fill="#141013"/>
      <rect x="4" y="1" width="2" height="10" fill="${color}"/>
      <rect x="2" y="3" width="6" height="6" fill="${color}"/>
      <rect x="4" y="3" width="2" height="4" fill="#ffffff"/>
    </svg>`;
  }

  function lockSVG() {
    return `<svg viewBox="0 0 10 12" width="12" height="14" style="image-rendering:pixelated;display:inline-block;vertical-align:middle;">
      <rect x="2" y="1" width="6" height="4" fill="none" stroke="#141013" stroke-width="2"/>
      <rect x="1" y="5" width="8" height="6" fill="#94a3b8" stroke="#141013" stroke-width="1"/>
      <rect x="4" y="7" width="2" height="2" fill="#141013"/>
    </svg>`;
  }

  function flagSVG() {
    return `<svg viewBox="0 0 10 12" width="12" height="14" style="image-rendering:pixelated;display:inline-block;vertical-align:middle;">
      <rect x="2" y="1" width="2" height="10" fill="#78350f"/>
      <rect x="4" y="1" width="5" height="4" fill="#fbbf24"/>
      <rect x="4" y="1" width="5" height="1" fill="#fef08a"/>
    </svg>`;
  }

  function checkSVG() {
    return `<svg viewBox="0 0 11 11" width="16" height="16" style="image-rendering:pixelated;display:inline-block;vertical-align:middle;">
      <rect x="0" y="0" width="11" height="11" fill="#141013"/>
      <rect x="1" y="1" width="9" height="9" fill="#16a34a"/>
      <rect x="2" y="5" width="2" height="2" fill="#ffffff"/>
      <rect x="3" y="6" width="2" height="2" fill="#ffffff"/>
      <rect x="4" y="5" width="2" height="2" fill="#ffffff"/>
      <rect x="5" y="4" width="2" height="2" fill="#ffffff"/>
      <rect x="6" y="3" width="2" height="2" fill="#ffffff"/>
      <rect x="7" y="2" width="2" height="2" fill="#ffffff"/>
    </svg>`;
  }

  function crossSVG() {
    return `<svg viewBox="0 0 11 11" width="16" height="16" style="image-rendering:pixelated;display:inline-block;vertical-align:middle;">
      <rect x="0" y="0" width="11" height="11" fill="#141013"/>
      <rect x="1" y="1" width="9" height="9" fill="#dc2626"/>
      <rect x="2" y="2" width="2" height="2" fill="#ffffff"/>
      <rect x="4" y="4" width="3" height="3" fill="#ffffff"/>
      <rect x="7" y="2" width="2" height="2" fill="#ffffff"/>
      <rect x="2" y="7" width="2" height="2" fill="#ffffff"/>
      <rect x="7" y="7" width="2" height="2" fill="#ffffff"/>
    </svg>`;
  }

  function rotatePhoneSVG() {
    return `<svg viewBox="0 0 32 24" width="96" height="72" style="image-rendering:pixelated;display:block;margin:0 auto;">
      <rect x="2" y="4" width="12" height="18" fill="#141013"/>
      <rect x="3" y="5" width="10" height="16" fill="#475569"/>
      <rect x="4" y="7" width="8" height="11" fill="#38bdf8"/>
      <rect x="7" y="19" width="2" height="1" fill="#fde047"/>
      <rect x="17" y="12" width="13" height="10" fill="#141013"/>
      <rect x="18" y="13" width="11" height="8" fill="#fbbf24"/>
      <rect x="20" y="14" width="7" height="6" fill="#38bdf8"/>
      <rect x="28" y="16" width="1" height="2" fill="#141013"/>
      <rect x="15" y="4" width="6" height="2" fill="#fde047"/>
      <rect x="20" y="5" width="2" height="3" fill="#fde047"/>
      <rect x="19" y="7" width="4" height="2" fill="#fde047"/>
    </svg>`;
  }

  function arrowBackSVG() {
    return `<svg viewBox="0 0 11 9" width="14" height="12" style="image-rendering:pixelated;display:inline-block;vertical-align:middle;margin-right:4px;">
      <rect x="4" y="0" width="2" height="2" fill="currentColor"/>
      <rect x="2" y="2" width="2" height="2" fill="currentColor"/>
      <rect x="0" y="3" width="11" height="3" fill="currentColor"/>
      <rect x="2" y="5" width="2" height="2" fill="currentColor"/>
      <rect x="4" y="7" width="2" height="2" fill="currentColor"/>
    </svg>`;
  }

  window.NegeriPixel = {
    drawPixel,
    drawPixelRect,
    drawPixelBox,
    drawSpriteMatrix,
    heartSVG,
    coinSVG,
    starSVG,
    crystalSVG,
    lockSVG,
    flagSVG,
    checkSVG,
    crossSVG,
    rotatePhoneSVG,
    arrowBackSVG
  };
})();


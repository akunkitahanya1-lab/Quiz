/* Skill.up Story Quest — Kelas 1 SD/MI (Grades 1) Catalog Loader
 * Menggantikan assets/grades_1/index.html agar terintegrasi langsung tanpa file HTML terpisah.
 * Menyimpan karakter PIKO, CSS, JS, dan localStorage "pa_g1_v1" secara utuh.
 */
(function () {
  const G1_TEMPLATE = "<!DOCTYPE html>\n<html lang=\"id\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover\">\n<title>PIXEL ACADEMY — Kelas 1 SD/MI</title>\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>\n<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap\">\n<link rel=\"stylesheet\" href=\"assets/grades_1/css/game.css\">\n</head>\n<body>\n<canvas id=\"c\" width=\"480\" height=\"270\"></canvas>\n<canvas id=\"fxCv\"></canvas>\n\n<!-- HUD -->\n<div id=\"hud\">\n  <div class=\"hud-grp\">\n    <button class=\"b b-back b-sm\" id=\"hudBack\" aria-label=\"Kembali\">\n      <svg class=\"ico-svg\" viewBox=\"0 0 16 16\" fill=\"currentColor\"><polygon points=\"10,2 4,8 10,14\"/></svg>\n      <span class=\"hud-hide-sm\">BACK</span>\n    </button>\n    <span class=\"hud-badge hud-hide-sm\">KLS 1</span>\n    <span id=\"hl\" class=\"heart-row\"></span>\n    <span id=\"hw\"></span>\n  </div>\n  <div class=\"hud-grp\">\n    <span id=\"hc\" class=\"heart-row\"></span>\n    <button class=\"b b-sm b-blue\" id=\"fsb\" aria-label=\"Fullscreen\" title=\"Fullscreen\">\n      <svg class=\"ico-svg\" viewBox=\"0 0 16 16\" fill=\"currentColor\"><path d=\"M1 1h5v2H3v3H1V1zm9 0h5v5h-2V3h-3V1zM1 10h2v3h3v2H1v-5zm12 0h2v5h-5v-2h3v-3z\"/></svg>\n    </button>\n    <button class=\"b b-sm\" id=\"bp\" aria-label=\"Jeda\" title=\"Pause\">\n      <svg class=\"ico-svg\" viewBox=\"0 0 16 16\" fill=\"currentColor\"><rect x=\"3\" y=\"2\" width=\"4\" height=\"12\"/><rect x=\"9\" y=\"2\" width=\"4\" height=\"12\"/></svg>\n    </button>\n  </div>\n</div>\n\n<!-- Touch Controls -->\n<div id=\"tc\">\n  <button class=\"b tb\" id=\"bl\" aria-label=\"Kiri\">\n    <svg class=\"ico-svg-lg\" viewBox=\"0 0 16 16\" fill=\"#1a1200\"><polygon points=\"11,2 3,8 11,14\"/></svg>\n  </button>\n  <button class=\"b tb\" id=\"br\" aria-label=\"Kanan\">\n    <svg class=\"ico-svg-lg\" viewBox=\"0 0 16 16\" fill=\"#1a1200\"><polygon points=\"5,2 13,8 5,14\"/></svg>\n  </button>\n  <button class=\"b tb\" id=\"bi\" aria-label=\"Interaksi\">\n    <svg class=\"ico-svg-lg\" viewBox=\"0 0 16 16\" fill=\"#fff\"><path d=\"M3 2h10v9H8l-3 3v-3H3V2zm2 2v5h6V4H5z\"/></svg>\n  </button>\n  <button class=\"b tb\" id=\"bj\" aria-label=\"Lompat\">\n    <svg class=\"ico-svg-lg\" viewBox=\"0 0 16 16\" fill=\"#fff\"><polygon points=\"8,2 14,12 2,12\"/></svg>\n  </button>\n</div>\n\n<!-- 1. LOADING -->\n<div class=\"ov on\" id=\"load\">\n  <div class=\"box box-sm\">\n    <h1>PIXEL ACADEMY</h1>\n    <div class=\"grade-pill\">KELAS 1 SD/MI &bull; GRADES 1</div>\n    <p id=\"ls\" class=\"sm\">Menyiapkan Game...</p>\n    <progress id=\"lp\" max=\"100\" value=\"0\"></progress>\n    <span id=\"ln\" class=\"sub\">0%</span>\n  </div>\n</div>\n\n<!-- 2. MAIN MENU -->\n<div class=\"ov\" id=\"menu\">\n  <div class=\"box box-sm\">\n    <div class=\"grade-pill\">KELAS 1 SD/MI &bull; GRADES 1</div>\n    <h1>PIXEL ACADEMY</h1>\n    <div class=\"sub\">BELAJAR &bull; BERMAIN &bull; JELAJAH</div>\n    <div style=\"display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:4px\">\n      <button class=\"b b-ok\" id=\"play\" style=\"width:min(100%,220px);font-size:12px\">MULAI MAIN</button>\n    </div>\n    <div style=\"display:flex;flex-wrap:wrap;justify-content:center;gap:5px\">\n      <button class=\"b b-blue\" id=\"map1\">PELAJARAN</button>\n      <button class=\"b\" id=\"pf\">PROFIL</button>\n      <button class=\"b\" id=\"set\">PENGATURAN</button>\n      <button class=\"b b-blue b-sm\" id=\"menuFs\" aria-label=\"Fullscreen\">FULLSCREEN</button>\n    </div>\n  </div>\n</div>\n\n<!-- 3. SUBJECTS (KHUSUS KELAS 1) -->\n<div class=\"ov\" id=\"subj\">\n  <div class=\"box box-lg\">\n    <div class=\"box-header\">\n      <button class=\"b b-back\" data-back=\"menu\">\n        <svg class=\"ico-svg\" viewBox=\"0 0 16 16\" fill=\"currentColor\"><polygon points=\"10,2 4,8 10,14\"/></svg>\n        <span>BACK</span>\n      </button>\n      <h2>PILIH PELAJARAN KELAS 1</h2>\n      <div class=\"hdr-spacer\"></div>\n    </div>\n    <div class=\"grade-pill\">MATERI KHUSUS KELAS 1 SD/MI</div>\n    <div id=\"sl\" class=\"subj-grid\"></div>\n  </div>\n</div>\n\n<!-- 4. STAGE SELECT -->\n<div class=\"ov\" id=\"map\">\n  <div class=\"box box-lg\">\n    <div class=\"box-header\">\n      <button class=\"b b-back\" data-back=\"subj\">\n        <svg class=\"ico-svg\" viewBox=\"0 0 16 16\" fill=\"currentColor\"><polygon points=\"10,2 4,8 10,14\"/></svg>\n        <span>BACK</span>\n      </button>\n      <h2 id=\"lt\">PILIH STAGE</h2>\n      <div class=\"hdr-spacer\"></div>\n    </div>\n    <div id=\"ll\" class=\"stage-grid\"></div>\n  </div>\n</div>\n\n<!-- 5. STAGE INTRO -->\n<div class=\"ov\" id=\"intro\">\n  <div class=\"box box-sm\">\n    <div class=\"box-header\">\n      <button class=\"b b-back\" data-back=\"stages\">\n        <svg class=\"ico-svg\" viewBox=\"0 0 16 16\" fill=\"currentColor\"><polygon points=\"10,2 4,8 10,14\"/></svg>\n        <span>BACK</span>\n      </button>\n      <h2 id=\"it\">STAGE</h2>\n      <div class=\"hdr-spacer\"></div>\n    </div>\n    <canvas id=\"introCv\" width=\"160\" height=\"90\" style=\"border:3px solid #131033;background:#fffdf5;margin:4px auto;display:block;max-width:100%\"></canvas>\n    <p id=\"ii\" class=\"sm\"></p>\n    <div>\n      <button class=\"b b-ok\" id=\"go\">MULAI</button>\n    </div>\n  </div>\n</div>\n\n<!-- 6. QUESTION BOARD -->\n<div class=\"ov\" id=\"quiz\">\n  <div class=\"box\">\n    <div class=\"box-header\">\n      <button class=\"b b-back\" id=\"qBackBtn\">\n        <svg class=\"ico-svg\" viewBox=\"0 0 16 16\" fill=\"currentColor\"><polygon points=\"10,2 4,8 10,14\"/></svg>\n        <span>BACK</span>\n      </button>\n      <div class=\"q-meta\" style=\"justify-content:center\">\n        <span id=\"qBadge\">STAGE 1</span>\n        <span id=\"qCount\">SOAL 1/4</span>\n        <span id=\"qStatus\">BELUM DIJAWAB</span>\n      </div>\n      <div class=\"hdr-spacer\" style=\"width:12px\"></div>\n    </div>\n    <div class=\"q-top-row\">\n      <div class=\"q-vis-frame\" id=\"qVisWrap\"><canvas id=\"qp\" width=\"210\" height=\"82\"></canvas></div>\n      <div class=\"q-text\" id=\"qq\"></div>\n    </div>\n    <div class=\"q-warn\" id=\"qWarn\">Pilih jawabanmu, lalu tekan KONFIRMASI JAWABAN.</div>\n    <div id=\"qo\"></div>\n    <div style=\"display:flex;justify-content:center;gap:8px;flex-wrap:wrap\">\n      <button class=\"b b-ok\" id=\"btnConfirm\" disabled>KONFIRMASI JAWABAN</button>\n    </div>\n    <div class=\"q-result-box\" id=\"qResultBox\">\n      <canvas id=\"qResCv\" width=\"48\" height=\"48\"></canvas>\n      <div style=\"flex:1;min-width:160px\">\n        <div class=\"q-res-title\" id=\"qResTitle\">BENAR</div>\n        <div class=\"sm\" id=\"qResExp\"></div>\n      </div>\n      <button class=\"b b-blue\" id=\"btnNextQ\">LANJUTKAN</button>\n    </div>\n  </div>\n</div>\n\n<!-- 7. RESULT -->\n<div class=\"ov\" id=\"result\">\n  <div class=\"box box-sm\">\n    <div class=\"box-header\">\n      <button class=\"b b-back\" data-back=\"stages\">\n        <svg class=\"ico-svg\" viewBox=\"0 0 16 16\" fill=\"currentColor\"><polygon points=\"10,2 4,8 10,14\"/></svg>\n        <span>BACK</span>\n      </button>\n      <h2 id=\"rt\">HASIL</h2>\n      <div class=\"hdr-spacer\"></div>\n    </div>\n    <canvas id=\"resCv\" width=\"110\" height=\"62\" style=\"border:3px solid #131033;background:#fffdf5;margin:2px auto;display:block\"></canvas>\n    <div id=\"ri\" class=\"sm\"></div>\n    <div style=\"display:flex;flex-wrap:wrap;justify-content:center;gap:6px\">\n      <button class=\"b b-blue\" id=\"btnCert\" style=\"display:none\">SERTIFIKAT</button>\n      <button class=\"b b-ok\" id=\"nx\">STAGE BERIKUTNYA</button>\n      <button class=\"b\" id=\"ag\">ULANGI</button>\n    </div>\n  </div>\n</div>\n\n<!-- 8. CERTIFICATE -->\n<div class=\"ov\" id=\"certOv\">\n  <div class=\"box box-sm\">\n    <div class=\"box-header\">\n      <button class=\"b b-back\" id=\"certBack\">\n        <svg class=\"ico-svg\" viewBox=\"0 0 16 16\" fill=\"currentColor\"><polygon points=\"10,2 4,8 10,14\"/></svg>\n        <span>BACK</span>\n      </button>\n      <h2>SERTIFIKAT</h2>\n      <div class=\"hdr-spacer\"></div>\n    </div>\n    <div class=\"cert\" id=\"certBody\"></div>\n  </div>\n</div>\n\n<!-- 9. PROFILE -->\n<div class=\"ov\" id=\"prof\">\n  <div class=\"box box-sm\">\n    <div class=\"box-header\">\n      <button class=\"b b-back\" data-back=\"menu\">\n        <svg class=\"ico-svg\" viewBox=\"0 0 16 16\" fill=\"currentColor\"><polygon points=\"10,2 4,8 10,14\"/></svg>\n        <span>BACK</span>\n      </button>\n      <h2>PROFIL KELAS 1</h2>\n      <div class=\"hdr-spacer\"></div>\n    </div>\n    <canvas id=\"profCv\" width=\"80\" height=\"104\" style=\"border:3px solid #ffd23f;background:#1e174d;margin:2px auto;display:block\"></canvas>\n    <p id=\"pi\" class=\"sm\"></p>\n  </div>\n</div>\n\n<!-- 10. PAUSE -->\n<div class=\"ov\" id=\"pause\">\n  <div class=\"box box-sm\">\n    <h2>PAUSE</h2>\n    <p id=\"pauseInfo\" class=\"sm\"></p>\n    <button class=\"b b-ok\" id=\"r1\">LANJUTKAN</button>\n    <button class=\"b\" id=\"r2\">ULANGI STAGE</button>\n    <button class=\"b b-blue\" id=\"r3\">KEMBALI KE PILIHAN STAGE</button>\n  </div>\n</div>\n\n<!-- 10b. GAME OVER -->\n<div class=\"ov\" id=\"gameover\">\n  <div class=\"box box-sm\">\n    <h2 style=\"color:#ff8a96\">GAME OVER</h2>\n    <p id=\"goInfo\" class=\"sm\">Nyawa PIKO habis. Progres stage lain tetap aman tersimpan.</p>\n    <div style=\"display:flex;flex-wrap:wrap;justify-content:center;gap:6px\">\n      <button class=\"b b-ok\" id=\"goRetry\">ULANGI STAGE</button>\n      <button class=\"b b-blue\" id=\"goMap\">PILIHAN STAGE</button>\n    </div>\n  </div>\n</div>\n\n<!-- 11. EXIT STAGE CONFIRM -->\n<div class=\"ov\" id=\"exitConf\">\n  <div class=\"box box-sm\">\n    <h2>KELUAR DARI STAGE?</h2>\n    <p class=\"sm\">Progres permainan saat ini akan disimpan.</p>\n    <div style=\"display:flex;flex-wrap:wrap;justify-content:center;gap:6px\">\n      <button class=\"b b-ok\" id=\"exStay\">LANJUTKAN BERMAIN</button>\n      <button class=\"b b-red\" id=\"exLeave\">KELUAR</button>\n    </div>\n  </div>\n</div>\n\n<!-- 12. SETTINGS -->\n<div class=\"ov\" id=\"sett\">\n  <div class=\"box box-sm\">\n    <div class=\"box-header\">\n      <button class=\"b b-back\" id=\"sb\">\n        <svg class=\"ico-svg\" viewBox=\"0 0 16 16\" fill=\"currentColor\"><polygon points=\"10,2 4,8 10,14\"/></svg>\n        <span>BACK</span>\n      </button>\n      <h2>PENGATURAN</h2>\n      <div class=\"hdr-spacer\"></div>\n    </div>\n    <div class=\"set-row\"><span>MASTER VOLUME</span><input type=\"range\" id=\"masv\" min=\"0\" max=\"100\"></div>\n    <div class=\"set-row\"><span>MUSIC VOLUME</span><input type=\"range\" id=\"mv\" min=\"0\" max=\"100\"></div>\n    <div class=\"set-row\"><span>SFX VOLUME</span><input type=\"range\" id=\"sv\" min=\"0\" max=\"100\"></div>\n    <div style=\"display:flex;flex-wrap:wrap;justify-content:center;gap:5px\">\n      <button class=\"b b-sm\" id=\"mm\">MUSIC: ON</button>\n      <button class=\"b b-sm\" id=\"mt\">SOUND: ON</button>\n      <button class=\"b b-sm b-blue\" id=\"fst\">FULLSCREEN: OFF</button>\n      <button class=\"b b-sm\" id=\"tcTgl\">TOUCH: AUTO</button>\n      <button class=\"b b-sm\" id=\"rm\">REDUCE MOTION: OFF</button>\n    </div>\n    <button class=\"b b-red b-sm\" id=\"rst\" style=\"align-self:center;margin-top:4px\">RESET PROGRESS</button>\n  </div>\n</div>\n\n<!-- 13. RESET CONFIRM -->\n<div class=\"ov\" id=\"conf\">\n  <div class=\"box box-sm\">\n    <h2>HAPUS SEMUA PROGRES?</h2>\n    <p class=\"sm\">Semua nilai dan progres Kelas 1 yang tersimpan akan direset.</p>\n    <div style=\"display:flex;justify-content:center;gap:6px;flex-wrap:wrap\">\n      <button class=\"b b-red\" id=\"cy\">YA, HAPUS</button>\n      <button class=\"b\" id=\"cn\">BATAL</button>\n    </div>\n  </div>\n</div>\n\n<div id=\"toast\" role=\"status\"></div>\n\n<script src=\"https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js\" onerror=\"void 0\"></script>\n<script src=\"assets/grades_1/js/game.js\"></script>\n</body>\n</html>\n";

  function resolveBaseHref() {
    try {
      const href = window.location.href.split('#')[0].split('?')[0];
      return href.endsWith('/') ? href : href.slice(0, href.lastIndexOf('/') + 1);
    } catch (e) {
      return '';
    }
  }

  function buildSrcdoc() {
    const base = resolveBaseHref();
    const baseTag = base ? `<base href="${base}">` : '';
    if (/<head[^>]*>/i.test(G1_TEMPLATE)) {
      return G1_TEMPLATE.replace(/<head[^>]*>/i, (m) => m + baseTag);
    }
    return baseTag + G1_TEMPLATE;
  }

  function requestFs(el) {
    try {
      const fn = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
      if (fn && !document.fullscreenElement) {
        const p = fn.call(el);
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } catch (e) {}
  }

  function exitFs() {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (e) {}
  }

  const API = {
    grade: 1,
    id: 'grades_1',
    title: 'Kelas 1 SD/MI',
    subtitle: 'PIXEL ACADEMY — PIKO',
    open(container, opts = {}) {
      if (!container) return;
      const onExit = typeof opts.onExit === 'function' ? opts.onExit : (() => {});

      container.innerHTML = `
        <div class="sq-game-shell" id="g1-shell" style="position:relative;width:100%;height:100dvh;background:#0f172a;display:flex;flex-direction:column;">
          <header class="sq-game-bar" style="flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;background:#1e293b;color:#fff;z-index:10;">
            <button class="btn sq-back" type="button" id="g1-exit-btn">← Daftar Kelas</button>
            <strong>STORY QUEST <span>Kelas 1 SD/MI</span></strong>
            <div style="display:flex;align-items:center;gap:6px;">
              <button class="btn s" type="button" id="g1-fs-btn" style="padding:4px 10px;font-size:12px;">Fullscreen</button>
            </div>
          </header>
          <iframe
            id="g1-frame"
            class="sq-game-frame"
            title="Story Quest Kelas 1 SD/MI"
            allow="fullscreen; autoplay"
            loading="eager"
            style="flex:1 1 auto;width:100%;height:100%;border:0;background:#000;"
          ></iframe>
        </div>
      `;

      const shell = container.querySelector('#g1-shell');
      const frame = container.querySelector('#g1-frame');
      frame.srcdoc = buildSrcdoc();

      const fsBtn = container.querySelector('#g1-fs-btn');
      if (fsBtn) fsBtn.addEventListener('click', () => requestFs(shell));

      const exitBtn = container.querySelector('#g1-exit-btn');
      if (exitBtn) exitBtn.addEventListener('click', () => {
        exitFs();
        onExit();
      });

      if (opts.autoFullscreen !== false) {
        requestFs(shell);
      }
    }
  };

  window.G1_CATALOG = { grade: 1, title: 'Kelas 1 SD/MI', mascot: 'PIKO' };
  window.SKILLUP_GRADES_1 = API;
})();

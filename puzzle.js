// ===== PUZZLE (última sección) =====
const FOTO_PUZZLE = "puzzle.jpg";
const COLUMNAS = 5, FILAS = 7;                       // 5 x 7 = 35 piezas
const TITULO_PUZZLE = "Armá nuestro recuerdo";
const MENSAJE_PUZZLE = "Así de bien encajamos ♥";

(() => {
const ref = document.getElementById("cancion") || document.getElementById("cartel");
const sec = document.createElement("section");
sec.id = "puzzle";
sec.hidden = ref ? ref.hidden : true;
sec.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:14px;width:min(100%,520px);margin:56px auto 64px;padding:0 16px;box-sizing:border-box;text-align:center";
const botonSuave = "background:transparent;color:var(--leche);border:1px solid var(--leche);animation:none;font-size:.95rem;padding:10px 20px";
sec.innerHTML = `
  <h2 style="margin:0;font:400 2.4rem Parisienne,cursive"></h2>
  <p style="margin:0;font-size:.95rem">Arrastrá cada pieza hasta su lugar</p>
  <div id="pz-info" style="font:700 .9rem monospace" aria-live="polite"></div>
  <div id="pz-mesa" role="group" aria-label="Puzzle de la foto" style="touch-action:none"></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">
    <button type="button" id="pz-ver" style="${botonSuave}">Ver imagen</button>
    <button type="button" id="pz-mezclar" style="${botonSuave}">Mezclar de nuevo</button>
  </div>
  <p id="pz-final" style="margin:0;font:400 2rem Parisienne,cursive;min-height:1.4em" aria-live="polite"></p>`;
sec.querySelector("h2").textContent = TITULO_PUZZLE;
(ref ? ref.insertAdjacentElement("afterend", sec) : document.body.appendChild(sec));

const mesa = sec.querySelector("#pz-mesa"), info = sec.querySelector("#pz-info"), final = sec.querySelector("#pz-final");
const bVer = sec.querySelector("#pz-ver"), bMezclar = sec.querySelector("#pz-mezclar");
const img = new Image(); img.src = FOTO_PUZZLE;
img.onerror = () => { info.textContent = `Falta agregar la foto ${FOTO_PUZZLE} junto a index.html`; };

const N = COLUMNAS * FILAS;
let armado = false, anchoArmado = 0, bloqueadas = 0, z = 10, verImagen = false, tablero = null;
const azar = (a, b) => a + Math.random() * (b - a);
const signo = () => Math.random() < .5 ? -1 : 1;

let audio = null;
function pop(f) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
    audio = audio || new Ctx(); if (audio.state === "suspended") audio.resume();
    const o = audio.createOscillator(), v = audio.createGain();
    o.type = "triangle"; o.frequency.value = f; v.gain.setValueAtTime(.05, audio.currentTime);
    v.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + .12);
    o.connect(v); v.connect(audio.destination); o.start(); o.stop(audio.currentTime + .12);
  } catch {}
}

// borde de pieza con lengüeta (s = 1 hacia afuera, -1 hacia adentro, 0 liso)
function trazo(c, x1, y1, x2, y2, s) {
  if (!s) { c.lineTo(x2, y2); return; }
  const dx = x2 - x1, dy = y2 - y1;
  const P = (u, v) => [x1 + dx*u + dy*v*s, y1 + dy*u - dx*v*s];
  const B = (a, b, cc, d, e, f) => c.bezierCurveTo(...P(a, b), ...P(cc, d), ...P(e, f));
  c.lineTo(...P(.35, 0));
  B(.40, 0, .33, .09, .36, .15);
  B(.39, .22, .46, .24, .50, .24);
  B(.54, .24, .61, .22, .64, .15);
  B(.67, .09, .60, 0, .65, 0);
  c.lineTo(x2, y2);
}

function anchoIdeal() {
  const disp = sec.clientWidth - 32, prop = img.naturalWidth / img.naturalHeight;
  return Math.floor(Math.max(180, Math.min(460, disp, innerHeight * .55 * prop)));
}

function fondoTablero() {
  const cw = anchoArmado / COLUMNAS, ch = tablero.clientHeight / FILAS;
  const velo = verImagen ? "" : "linear-gradient(rgba(36,9,28,.82),rgba(36,9,28,.82)),";
  tablero.style.background = `linear-gradient(to right,rgba(255,255,255,.13) 1px,transparent 1px) 0 0/${cw}px 100%,` +
    `linear-gradient(to bottom,rgba(255,255,255,.13) 1px,transparent 1px) 0 0/100% ${ch}px,${velo}url(${FOTO_PUZZLE}) center/100% 100%`;
  bVer.textContent = verImagen ? "Ocultar imagen" : "Ver imagen";
}

function armar() {
  if (!img.complete || !img.naturalWidth) return;
  const bw = anchoIdeal(), bh = Math.round(bw * img.naturalHeight / img.naturalWidth);
  const cw = bw / COLUMNAS, ch = bh / FILAS, t = Math.round(Math.min(cw, ch) * .27);
  const tray = Math.round(bh * .7), alto = bh + 12 + tray, dpr = Math.min(devicePixelRatio || 1, 2);
  armado = true; anchoArmado = bw; bloqueadas = 0; verImagen = false; final.textContent = "";
  mesa.innerHTML = ""; mesa.style.cssText = `position:relative;width:${bw}px;height:${alto}px;touch-action:none`;

  tablero = document.createElement("div");
  tablero.style.cssText = `position:absolute;left:0;top:0;width:${bw}px;height:${bh}px;box-shadow:0 0 0 3px var(--leche);border-radius:2px;transition:box-shadow .8s`;
  mesa.appendChild(tablero); fondoTablero();
  const bandeja = document.createElement("div");
  bandeja.style.cssText = `position:absolute;left:0;top:${bh + 12}px;width:${bw}px;height:${tray}px;border:2px dashed rgba(255,242,238,.25);border-radius:10px;box-sizing:border-box`;
  mesa.appendChild(bandeja);

  const Hh = Array.from({ length: FILAS - 1 }, () => Array.from({ length: COLUMNAS }, signo));
  const Vv = Array.from({ length: FILAS }, () => Array.from({ length: COLUMNAS - 1 }, signo));
  const act = () => { info.textContent = `${bloqueadas} / ${N} piezas`; }; act();

  for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLUMNAS; c++) {
    const sT = r ? -Hh[r-1][c] : 0, sB = r < FILAS - 1 ? Hh[r][c] : 0;
    const sL = c ? -Vv[r][c-1] : 0, sR = c < COLUMNAS - 1 ? Vv[r][c] : 0;
    const cnv = document.createElement("canvas"), Wp = cw + 2*t, Hp = ch + 2*t;
    cnv.width = Math.round(Wp * dpr); cnv.height = Math.round(Hp * dpr);
    const x = cnv.getContext("2d"); x.scale(dpr, dpr);
    x.beginPath(); x.moveTo(t, t);
    trazo(x, t, t, t + cw, t, sT); trazo(x, t + cw, t, t + cw, t + ch, sR);
    trazo(x, t + cw, t + ch, t, t + ch, sB); trazo(x, t, t + ch, t, t, sL); x.closePath();
    x.save(); x.clip();
    x.drawImage(img, t - c*cw, t - r*ch, bw, bh);
    x.lineWidth = 3; x.strokeStyle = "rgba(0,0,0,.18)"; x.stroke();
    x.restore();
    x.lineWidth = 1.2; x.strokeStyle = "rgba(255,255,255,.5)"; x.stroke();

    const p = { tx: c*cw - t, ty: r*ch - t, x: azar(-t, bw - cw - t), y: bh + 12 + azar(0, tray - ch) - t/2, ok: false };
    cnv.style.cssText = `position:absolute;width:${Wp}px;height:${Hp}px;cursor:grab;touch-action:none;z-index:${++z};filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))`;
    const pon = () => { cnv.style.left = p.x + "px"; cnv.style.top = p.y + "px"; }; pon();
    let sx = 0, sy = 0, ox = 0, oy = 0, mueve = false;
    cnv.onpointerdown = e => {
      if (p.ok) return; e.preventDefault(); cnv.setPointerCapture(e.pointerId);
      mueve = true; sx = e.clientX; sy = e.clientY; ox = p.x; oy = p.y;
      cnv.style.zIndex = ++z; cnv.style.cursor = "grabbing"; cnv.style.filter = "drop-shadow(0 6px 8px rgba(0,0,0,.55))";
    };
    cnv.onpointermove = e => {
      if (!mueve) return;
      p.x = Math.max(-t, Math.min(bw - cw - t, ox + e.clientX - sx));
      p.y = Math.max(-t, Math.min(alto - ch - t, oy + e.clientY - sy)); pon();
    };
    cnv.onpointerup = cnv.onpointercancel = () => {
      if (!mueve) return; mueve = false;
      cnv.style.cursor = "grab"; cnv.style.filter = "drop-shadow(0 1px 2px rgba(0,0,0,.45))";
      if (Math.hypot(p.x - p.tx, p.y - p.ty) < Math.min(cw, ch) * .32) {
        p.x = p.tx; p.y = p.ty; p.ok = true; pon();
        cnv.style.zIndex = 1; cnv.style.pointerEvents = "none"; cnv.style.filter = "none"; cnv.style.cursor = "default";
        bloqueadas++; act(); pop(520 + bloqueadas * 14);
        if (bloqueadas === N) terminar();
      }
    };
    mesa.appendChild(cnv);
  }
}

function terminar() {
  const velo = document.createElement("div");
  velo.style.cssText = `position:absolute;left:0;top:0;width:${tablero.clientWidth}px;height:${tablero.clientHeight}px;background:url(${FOTO_PUZZLE}) center/100% 100%;opacity:0;transition:opacity 1.2s;pointer-events:none;z-index:5000`;
  mesa.appendChild(velo); requestAnimationFrame(() => requestAnimationFrame(() => { velo.style.opacity = 1; }));
  tablero.style.boxShadow = "0 0 0 3px var(--petalo),0 0 40px 8px rgba(255,79,123,.7)";
  final.textContent = MENSAJE_PUZZLE; pop(784); setTimeout(() => pop(988), 140);
  const r = tablero.getBoundingClientRect(), x = r.left + r.width/2, y = r.top + r.height/2;
  const cols = ["#ff4f7b", "#ffc21f", "#ff9f5a", "#ff8cbb"];
  for (let i = 0; i < 30; i++) {
    const h = document.createElement("span"), a = i / 30 * Math.PI * 2, d = azar(.5, 1.1) * r.width * .7;
    h.className = "corazon"; h.textContent = "♥";
    Object.assign(h.style, { left: x + "px", top: y + "px", fontSize: azar(16, 34) + "px", color: cols[i % 4] });
    document.body.appendChild(h);
    h.animate([{ transform: "translate(-50%,-50%) scale(.2)", opacity: 1 },
      { transform: `translate(${Math.cos(a)*d}px,${Math.sin(a)*d - 50}px) scale(1.2)`, opacity: 0 }],
      { duration: azar(1000, 1700), easing: "cubic-bezier(.15,.7,.3,1)" }).onfinish = () => h.remove();
  }
}

bVer.onclick = () => { if (tablero) { verImagen = !verImagen; fondoTablero(); } };
bMezclar.onclick = () => armar();

setInterval(() => {                                   // aparece cuando aparece la sección anterior
  if (ref) sec.hidden = ref.hidden;
  if (sec.hidden) return;
  if (!armado || (bloqueadas === 0 && Math.abs(anchoIdeal() - anchoArmado) > 8)) armar();
}, 400);
img.onload = () => { if (!sec.hidden && !armado) armar(); };
})();

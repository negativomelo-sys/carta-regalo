// ===== SECCIÓN DE LA CANCIÓN (reproductor + letra animada) =====
(() => {
const ref = document.getElementById("cartel");
const sec = document.createElement("section");
sec.id = "cancion";
sec.hidden = ref ? ref.hidden : true;
sec.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:14px;width:min(100%,640px);margin:56px auto 40px;padding:0 16px;box-sizing:border-box;text-align:center";
sec.innerHTML = `
  <h2 style="margin:0;font:400 2.4rem Parisienne,cursive"></h2>
  <div id="cancion-escena">
    <canvas width="960" height="540" role="img" aria-label="Letra de la canción animada" style="width:100%;aspect-ratio:16/9;border:4px solid var(--leche);border-radius:8px;background:#24091c;display:block"></canvas>
    <button type="button" id="cancion-full" aria-label="Pantalla completa">⛶</button>
  </div>
  <div style="display:flex;align-items:center;gap:12px;width:100%">
    <button type="button" id="cancion-play" style="flex:none;padding:14px 22px;font-size:1rem">▶ Escuchar</button>
    <input type="range" id="cancion-barra" min="0" max="1000" value="0" aria-label="Avance de la canción" style="flex:1;accent-color:var(--petalo)">
    <span id="cancion-tiempo" style="flex:none;font:700 .85rem monospace;min-width:5.5em">0:00</span>
  </div>
  <p id="cancion-aviso" style="font-size:.9rem;margin:0" aria-live="polite"></p>`;
sec.querySelector("h2").textContent = TITULO_CANCION;
(ref ? ref.insertAdjacentElement("afterend", sec) : (document.getElementById("nivel") || document.body).appendChild(sec));

const estilo = document.createElement("style");
estilo.textContent = `
#cancion-escena{position:relative;width:100%}
#cancion-full{position:absolute;right:10px;bottom:10px;padding:6px 11px;font-size:1.15rem;line-height:1;border-radius:8px;background:rgba(36,9,28,.7);color:var(--leche);box-shadow:none;animation:none}
#cancion-escena:fullscreen,#cancion-escena.completa{display:flex;align-items:center;justify-content:center;width:100vw;height:100vh;background:#000}
#cancion-escena.completa{position:fixed;inset:0;z-index:100}
#cancion-escena:fullscreen canvas,#cancion-escena.completa canvas{width:min(100vw,calc(100vh * 16 / 9))!important;border:0!important;border-radius:0!important}`;
document.head.appendChild(estilo);
const cv = sec.querySelector("canvas"), g = cv.getContext("2d");
g.scale(3, 3);                                     // coordenadas lógicas 320x180
const btn = sec.querySelector("#cancion-play"), barra = sec.querySelector("#cancion-barra");
const tiempoTxt = sec.querySelector("#cancion-tiempo"), aviso = sec.querySelector("#cancion-aviso");

const lineas = LETRA.split("\n").map(s => s.trim()).filter(Boolean);
const au = new Audio(); au.preload = "metadata"; au.src = AUDIO;
au.onerror = () => { aviso.textContent = `Falta agregar el archivo ${AUDIO} junto a index.html`; };

const mmss = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2, "0")}`;
const inicioLinea = i => {
  if (TIEMPOS.length === lineas.length) return TIEMPOS[i];
  const d = isFinite(au.duration) ? au.duration : 0;
  return d * .04 + (d * .9) * i / lineas.length;     // reparto parejo si no hay tiempos
};

btn.onclick = () => { if (au.paused) au.play().catch(() => {}); else au.pause(); };
au.onplay = () => { btn.textContent = "❚❚ Pausa"; btn.style.animation = "none"; };
au.onpause = () => { btn.textContent = au.ended ? "↻ Otra vez" : "▶ Escuchar"; };
au.onended = () => { btn.textContent = "↻ Otra vez"; };
let arrastra = false;
barra.onpointerdown = () => arrastra = true;
barra.onchange = () => arrastra = false;
barra.oninput = () => { if (isFinite(au.duration)) au.currentTime = barra.value / 1000 * au.duration; };

// ---------- Pantalla completa ----------
const esc = sec.querySelector("#cancion-escena"), bFull = sec.querySelector("#cancion-full");
const nativa = () => document.fullscreenElement === esc || document.webkitFullscreenElement === esc;
const enFull = () => nativa() || esc.classList.contains("completa");
function actualizaFull() {
  const f = enFull();
  bFull.textContent = f ? "✕" : "⛶";
  bFull.setAttribute("aria-label", f ? "Salir de pantalla completa" : "Pantalla completa");
}
function pantalla() {
  if (enFull()) {
    esc.classList.remove("completa");
    const salir = document.exitFullscreen || document.webkitExitFullscreen;
    if (nativa() && salir) salir.call(document);
  } else {
    const pedir = esc.requestFullscreen || esc.webkitRequestFullscreen;     // iPhone no lo permite: se simula
    if (pedir) { const r = pedir.call(esc); if (r && r.catch) r.catch(() => { esc.classList.add("completa"); actualizaFull(); }); }
    else esc.classList.add("completa");
  }
  actualizaFull();
}
bFull.onclick = pantalla;
cv.onclick = () => { if (enFull()) btn.onclick(); };                          // tocar el video = play o pausa
document.addEventListener("fullscreenchange", actualizaFull);
document.addEventListener("webkitfullscreenchange", actualizaFull);
addEventListener("keydown", e => { if (e.key === "Escape" && esc.classList.contains("completa")) pantalla(); });

// ---------- Modo para marcar los tiempos: abrir la página con ?sync ----------
if (/[?&]sync/.test(location.search)) {
  const marcas = [];
  const caja = document.createElement("div");
  caja.style.cssText = "width:100%;display:flex;flex-direction:column;gap:8px";
  caja.innerHTML = `<button type="button" style="border-radius:12px;padding:14px">Marcar</button>
    <button type="button" style="border-radius:12px;padding:8px;background:transparent;color:var(--leche);border:1px solid var(--leche);animation:none">Deshacer última marca</button>
    <textarea readonly rows="4" style="width:100%;font:12px monospace" placeholder="Acá aparecen los tiempos"></textarea>`;
  sec.appendChild(caja);
  const [marcar, deshacer, salida] = caja.children;
  const pinta = () => {
    marcar.textContent = marcas.length < lineas.length ? `Marcar cuando empieza: «${lineas[marcas.length]}»` : "¡Listo! Copiá el resultado";
    salida.value = `const TIEMPOS = [${marcas.join(", ")}];`;
  };
  marcar.onpointerdown = () => { if (marcas.length < lineas.length) { marcas.push(+au.currentTime.toFixed(2)); pinta(); } };
  deshacer.onclick = () => { marcas.pop(); pinta(); };
  pinta();
}

// ---------- Dibujo ----------
const PI = Math.PI, lim = v => Math.max(0, Math.min(1, v));
const mezcla = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v)*k))})`;
const circ = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, PI*2); g.fill(); };
const COL = ["#ff4f7b", "#ff9f5a", "#ffc21f", "#e11d2e", "#ff8cbb"];
function flor(x, y, r, giro, c) {
  g.save(); g.translate(x, y); g.rotate(giro); g.fillStyle = c;
  for (let i = 0; i < 10; i++) { g.rotate(PI/5); g.beginPath(); g.ellipse(r*.62, 0, r*.5, r*.17, 0, 0, PI*2); g.fill(); }
  g.restore(); circ(x, y, r*.26, "#4d1a07");
}
function corazon(x, y, s, c) {
  g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s*.35);
  g.bezierCurveTo(x - s*.1, y - s*.3, x - s*.9, y - s*.1, x, y + s*.8);
  g.bezierCurveTo(x + s*.9, y - s*.1, x + s*.1, y - s*.3, x, y + s*.35); g.fill();
}
function pareja(x, y, bob) {                       // los dos caminando de la mano
  const o = Math.abs(bob);
  g.fillStyle = "#1d2a4d"; g.fillRect(x - 3, y - 14, 6, 14);
  g.fillStyle = "#1f2d63"; g.beginPath(); g.roundRect(x - 5, y - 28 - o, 10, 15, 2); g.fill();
  circ(x, y - 33 - o, 4.5, "#d39a74"); g.fillStyle = "#1b1311"; g.beginPath(); g.arc(x, y - 34 - o, 4.7, PI, 0); g.fill();
  const u = x + 15;
  g.fillStyle = "#1a1013"; g.beginPath(); g.ellipse(u, y - 28 - o, 5.5, 9, 0, 0, PI*2); g.fill();
  g.fillStyle = "#e0a883"; g.fillRect(u - 2, y - 9, 4, 9);
  g.fillStyle = "#15121a"; g.beginPath(); g.moveTo(u - 4, y - 27 - o); g.lineTo(u + 4, y - 27 - o); g.lineTo(u + 6, y - 9); g.lineTo(u - 6, y - 9); g.fill();
  circ(u, y - 33 - o, 4.2, "#e0a883"); g.fillStyle = "#1a1013"; g.beginPath(); g.arc(u, y - 34 - o, 4.5, PI, 0); g.fill();
  g.strokeStyle = "#d39a74"; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 4, y - 25 - o); g.lineTo(x + 9, y - 15 - o); g.lineTo(u - 4, y - 25 - o); g.stroke();
}
function parrafo(texto, ancho) {
  const res = [""];
  for (const p of texto.split(" ")) {
    const prueba = (res[res.length - 1] + " " + p).trim();
    if (g.measureText(prueba).width <= ancho || !res[res.length - 1]) res[res.length - 1] = prueba; else res.push(p);
  }
  return res;
}
function letra(texto, y, tam, alfa, seg, reveal) {   // seg: segundos desde que empezó; reveal: duración de la aparición
  g.font = `${tam}px Parisienne, cursive`; g.textBaseline = "middle"; g.textAlign = "left";
  const ren = parrafo(texto, 270), alto = tam * 1.25, total = texto.length;
  let n = 0;
  ren.forEach((r, i) => {
    const x0 = 160 - g.measureText(r).width/2, yy = y + (i - (ren.length - 1)/2) * alto;
    for (let c = 0; c < r.length; c++, n++) {
      const a = reveal ? lim((seg - n/total * reveal) / .3) : 1;
      if (!a) continue;
      g.globalAlpha = alfa * a;
      g.fillText(r[c], x0 + g.measureText(r.slice(0, c)).width, yy + (1 - a) * 5);
    }
    n++;
  });
  g.globalAlpha = 1;
}

function cuadro() {
  requestAnimationFrame(cuadro);
  if (ref && ref.hidden !== sec.hidden) sec.hidden = ref.hidden;
  if (sec.hidden) return;
  const now = performance.now()/1000, tc = au.currentTime || 0;
  const dur = isFinite(au.duration) ? au.duration : 0, p = dur ? lim(tc/dur) : 0, suena = !au.paused;

  // cielo que va del anochecer al amanecer a lo largo de la canción
  const cielo = g.createLinearGradient(0, 0, 0, 180);
  cielo.addColorStop(0, mezcla([36, 9, 28], [106, 61, 154], p)); cielo.addColorStop(1, mezcla([74, 18, 56], [255, 190, 140], p));
  g.fillStyle = cielo; g.fillRect(0, 0, 320, 180);
  for (let i = 0; i < 45; i++) {
    g.fillStyle = `rgba(255,244,214,${(1 - p*.8) * (.35 + .35*Math.sin(now*1.5 + i*3))})`;
    g.fillRect((i*71) % 320, (i*37) % 120, 1, 1);
  }
  const luna = g.createRadialGradient(262, 36 + p*10, 2, 262, 36 + p*10, 38);
  luna.addColorStop(0, "rgba(255,244,214,.55)"); luna.addColorStop(1, "rgba(255,244,214,0)");
  g.fillStyle = luna; g.fillRect(200, 0, 120, 100); circ(262, 36 + p*10, 10, "#fff3c9");
  const sol = g.createRadialGradient(160, 170, 4, 160, 170, 40 + p*140);
  sol.addColorStop(0, `rgba(255,226,150,${.15 + p*.6})`); sol.addColorStop(1, "rgba(255,226,150,0)");
  g.fillStyle = sol; g.fillRect(0, 0, 320, 180);

  for (let i = 0; i < 9; i++) {                      // gerberas que suben flotando
    const y = 200 - ((now*9 + i*26) % 230), x = (i*47) % 320 + Math.sin(now*.8 + i)*8;
    g.globalAlpha = .55; flor(x, y, 7 + (i % 3)*2.5, now*.4 + i, COL[i % 5]); g.globalAlpha = 1;
  }
  const colina = g.createLinearGradient(0, 150, 0, 180);
  colina.addColorStop(0, mezcla([60, 40, 90], [70, 150, 80], p)); colina.addColorStop(1, mezcla([30, 18, 50], [40, 100, 60], p));
  g.fillStyle = colina; g.beginPath(); g.moveTo(0, 166); g.quadraticCurveTo(160, 150, 320, 166); g.lineTo(320, 180); g.lineTo(0, 180); g.fill();
  pareja(14 + p*250, 172, suena ? Math.sin(now*7)*.8 : 0);

  // velo suave para que se lea la letra
  const velo = g.createLinearGradient(0, 55, 0, 125);
  velo.addColorStop(0, "rgba(20,5,25,0)"); velo.addColorStop(.5, "rgba(20,5,25,.4)"); velo.addColorStop(1, "rgba(20,5,25,0)");
  g.fillStyle = velo; g.fillRect(0, 55, 320, 70);

  let idx = -1;
  for (let i = 0; i < lineas.length; i++) if (tc >= inicioLinea(i)) idx = i;
  g.shadowColor = "rgba(255,79,123,.9)"; g.shadowBlur = 10; g.fillStyle = "#fff2ee";
  if (idx < 0 || (!suena && tc === 0)) {
    corazon(160, 84 + Math.sin(now*3)*2, 14, "#ff4f7b");
    g.shadowBlur = 0; g.font = "16px Parisienne, cursive"; g.textAlign = "center"; g.fillText("Dale play, mi amor", 160, 118);
  } else {
    const seg = tc - inicioLinea(idx), sig = idx + 1 < lineas.length ? inicioLinea(idx + 1) : dur;
    const reveal = Math.max(.4, Math.min(1.4, (sig - inicioLinea(idx)) * .55));
    letra(lineas[idx], 90, 22, 1, seg, reveal);
    g.shadowBlur = 0;
    if (idx > 0) { g.fillStyle = "#ffd6e2"; letra(lineas[idx - 1], 58, 12, .35 * (1 - lim(seg/1.2)) , 9, 0); }
    if (idx + 1 < lineas.length) { g.fillStyle = "#ffd6e2"; letra(lineas[idx + 1], 128, 12, .4, 9, 0); }
    if (suena && seg < .5) for (let i = 0; i < 5; i++) corazon(110 + i*25, 62 - seg*40 - i*3, 5, `rgba(255,79,123,${1 - seg*2})`);
  }
  g.shadowBlur = 0;

  if (!arrastra) barra.value = p * 1000;
  tiempoTxt.textContent = `${mmss(tc)} / ${mmss(dur)}`;
}
requestAnimationFrame(cuadro);
})();
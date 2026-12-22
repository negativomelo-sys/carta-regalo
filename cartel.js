// ===== CARTEL (SECCIÓN INDEPENDIENTE) =====
const TEXTO_CARTEL = "¿Querés seguir viajando conmigo toda la vida?";
const TEXTO_BOTON = "Apretá aquí ♥";

(() => {
const sec = document.getElementById("cartel");
const cv = document.getElementById("lienzo-cartel");
const boton = document.getElementById("boton-cartel");
const respuestas = document.getElementById("respuestas-cartel");
const btnSi = document.getElementById("btn-si");
const btnNo = document.getElementById("btn-no");
const msg = document.getElementById("respuesta-msg");
if (!sec || !cv || !boton) return;

cv.width = cv.height = 800; // Dibujo nítido: coordenadas lógicas 200x200
const g = cv.getContext("2d");
g.scale(4, 4);
boton.textContent = TEXTO_BOTON;

let inicio = null, escapes = 0, noX = 0, noY = 0;
const frasesNo = [
  "¡Ese botón no funciona!",
  "Ups, se resbaló 😅",
  "Intentá de nuevo...",
  "Sabés que la respuesta es Sí ♥",
  "No te voy a dejar apretar ese"
];

function resetNo() {
  escapes = 0; noX = 0; noY = 0;
  if (btnNo) btnNo.style.transform = "translate(0px, 0px)";
  if (msg) msg.textContent = "";
}

function escaparNo(e) {
  if (!btnNo || !respuestas) return;
  if (e) e.preventDefault();
  escapes++;
  const caja = respuestas.getBoundingClientRect();
  const maxX = Math.max(60, caja.width * 0.42);
  const maxY = 26;
  const dirX = Math.random() < 0.5 ? -1 : 1;
  noX = dirX * (38 + Math.random() * (maxX - 38));
  noY = (Math.random() * 2 - 1) * maxY;
  btnNo.style.transform = `translate(${Math.round(noX)}px, ${Math.round(noY)}px)`;
  if (msg) msg.textContent = frasesNo[(escapes - 1) % frasesNo.length];
}

if (btnNo) {
  btnNo.addEventListener("pointerenter", escaparNo);
  btnNo.addEventListener("pointerdown", escaparNo);
  btnNo.addEventListener("focus", escaparNo);
  btnNo.addEventListener("click", escaparNo);
}

if (btnSi) {
  btnSi.onclick = () => {
    if (msg) msg.textContent = "¡Sabía que ibas a decir que sí! Te amo ♥";
    if (btnNo) btnNo.hidden = true;
  };
}

boton.onclick = cv.onclick = () => {
  if (inicio !== null && performance.now() - inicio < 3500) return;
  inicio = performance.now();
  cv.setAttribute("aria-label", "Cartel: " + TEXTO_CARTEL);
  boton.textContent = "Ver otra vez";
  resetNo();
  if (respuestas) respuestas.hidden = true;
  if (btnNo) btnNo.hidden = false;
  setTimeout(() => {
    if (respuestas && !sec.hidden) respuestas.hidden = false;
  }, 2600);
};

// ---------- Utilidades de dibujo ----------
const PI = Math.PI;
const lim = v => Math.max(0, Math.min(1, v));
const sale = v => 1 - Math.pow(1 - lim(v), 3);
const lin = (x1, y1, x2, y2, w, c) => {
  g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
};
const ell = (x, y, rx, ry, c, rot = 0) => {
  g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, PI * 2); g.fill();
};
function corazon(x, y, s, c) {
  g.fillStyle = c; g.beginPath();
  g.moveTo(x, y + s * 0.35);
  g.bezierCurveTo(x - s * 0.1, y - s * 0.3, x - s * 0.9, y - s * 0.1, x, y + s * 0.8);
  g.bezierCurveTo(x + s * 0.9, y - s * 0.1, x + s * 0.1, y - s * 0.3, x, y + s * 0.35);
  g.fill();
}

// ---------- Personajes rediseñados (estilo vector suave) ----------
function el(x, y, o) {
  const piel = "#d8a07a", sombra = "#b97f5c", pelo = "#1c1514";
  const camisa = "#1f2e63", camisaLuz = "#2f4387", pant = "#1c2642";
  g.save();
  g.translate(x, y - o.bob);

  ell(0, o.bob + 0.5, 16, 3.2, "rgba(25, 15, 35, 0.22)");

  const sw = Math.sin(o.w) * 4 * o.amp;

  g.fillStyle = pant;
  g.beginPath(); g.roundRect(-9.5, -36, 8, 32, 3); g.fill();
  g.beginPath(); g.roundRect(1.5, -36, 8, 32, 3); g.fill();
  g.fillStyle = "rgba(0,0,0,0.18)";
  g.fillRect(-1.5, -36, 3, 10);
  ell(-6 + sw, -2.5, 6.2, 3.2, "#2a1b16");
  ell(6 - sw, -2.5, 6.2, 3.2, "#2a1b16");
  ell(-6 + sw, -3.3, 4.5, 1.2, "#402b24");
  ell(6 - sw, -3.3, 4.5, 1.2, "#402b24");

  if (!o.cartel) {
    lin(-12.5, -60, -16, -47, 6.2, camisa);
    lin(-16, -47, -10.5, -40, 4.5, piel);
  }

  g.save();
  g.beginPath();
  g.moveTo(-13.5, -64);
  g.quadraticCurveTo(0, -67, 13.5, -64);
  g.lineTo(11.5, -35);
  g.lineTo(-11.5, -35);
  g.closePath();
  g.fillStyle = camisa;
  g.fill();
  g.clip();

  g.fillStyle = "rgba(180, 205, 250, 0.55)";
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 7; c++) {
      g.beginPath();
      g.arc(-12 + c * 4 + (r % 2) * 2, -62 + r * 3.8, 0.55, 0, PI * 2);
      g.fill();
    }
  }
  g.fillStyle = "#17224a";
  g.fillRect(-1.1, -60, 2.2, 26);
  g.fillStyle = "#dce6fa";
  for (let by = -55; by <= -41; by += 4.5) {
    g.beginPath(); g.arc(0, by, 0.65, 0, PI * 2); g.fill();
  }
  g.fillStyle = "#a8c0ea";
  g.beginPath(); g.moveTo(-4.5, -66); g.lineTo(4.5, -66); g.lineTo(0, -56); g.closePath(); g.fill();
  g.restore();

  g.fillStyle = camisaLuz;
  g.beginPath(); g.moveTo(-7.5, -65); g.lineTo(0, -56.5); g.lineTo(-2, -65.5); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(7.5, -65); g.lineTo(0, -56.5); g.lineTo(2, -65.5); g.closePath(); g.fill();

  g.fillStyle = "#8c5228";
  g.beginPath(); g.roundRect(-11.5, -37.5, 23, 3.6, 1); g.fill();
  g.fillStyle = "#e5bf62";
  g.beginPath(); g.roundRect(-2.6, -37.8, 5.2, 4.2, 0.8); g.fill();
  g.fillStyle = "#6e3e1c";
  g.fillRect(-1.2, -36.5, 2.4, 1.6);

  if (o.cartel) {
    lin(-12.5, -60, -6, -65, 6, camisa);
    lin(12.5, -60, 6, -65, 6, camisa);
    ell(-5.5, -65, 3.2, 3.2, piel);
    ell(5.5, -65, 3.2, 3.2, piel);
  } else {
    lin(12.5, -60, 15.5, -45, 6, camisa);
    lin(15.5, -47, 15.8, -42.5, 6.4, camisaLuz);
    ell(15.8, -39.5, 2.8, 3.2, piel);
  }

  g.fillStyle = sombra;
  g.beginPath(); g.roundRect(-3.6, -71, 7.2, 7, 2); g.fill();

  ell(-10, -80.5, 2.1, 2.8, sombra);
  ell(10, -80.5, 2.1, 2.8, sombra);
  ell(0, -80.5, 9.8, 10.8, piel);

  g.fillStyle = pelo;
  g.beginPath();
  g.moveTo(-10.2, -81);
  g.quadraticCurveTo(-11.5, -92, -3, -93.5);
  g.quadraticCurveTo(6, -95.5, 10.5, -88.5);
  g.quadraticCurveTo(11.5, -84, 10, -80.5);
  g.quadraticCurveTo(9, -86, 4, -87.5);
  g.quadraticCurveTo(-3, -89, -8.5, -84.5);
  g.closePath();
  g.fill();
  g.strokeStyle = "rgba(255,255,255,0.14)";
  g.lineWidth = 1.2;
  g.beginPath(); g.arc(0, -85, 7, -PI * 0.75, -PI * 0.28); g.stroke();

  ell(-3.6, -80, 1.35, 1.65, "#1a1210");
  ell(3.6, -80, 1.35, 1.65, "#1a1210");
  ell(-3.2, -80.6, 0.45, 0.45, "#fff");
  ell(4.0, -80.6, 0.45, 0.45, "#fff");
  lin(-6, -84.2, -1.8, -84.8, 1.1, pelo);
  lin(1.8, -84.8, 6, -84.2, 1.1, pelo);
  ell(-6.2, -77.2, 1.9, 1, "rgba(235, 115, 105, 0.3)");
  ell(6.2, -77.2, 1.9, 1, "rgba(235, 115, 105, 0.3)");
  g.strokeStyle = "#8a3d3b"; g.lineWidth = 1.2; g.lineCap = "round";
  g.beginPath(); g.arc(0, -77.2, 3.6, 0.18 * PI, 0.82 * PI); g.stroke();

  g.restore();
}

function ella(x, y, o) {
  const piel = "#e4ad89", sombra = "#c98e68", pelo = "#1a1216";
  const vest = "#191520", luz = "#3e374a";
  g.save();
  g.translate(x, y - o.bob);

  ell(0, o.bob + 0.5, 15, 3, "rgba(25, 15, 35, 0.22)");

  g.fillStyle = pelo;
  g.beginPath();
  g.moveTo(-11.5, -83);
  g.bezierCurveTo(-18.5, -68, -16, -50, -12, -41);
  g.quadraticCurveTo(-7, -36, -3, -43);
  g.quadraticCurveTo(0, -39, 3, -43);
  g.quadraticCurveTo(7, -36, 12, -41);
  g.bezierCurveTo(16, -50, 18.5, -68, 11.5, -83);
  g.closePath();
  g.fill();

  const sw = Math.sin(o.w) * 3.8 * o.amp;

  lin(-3.8, -25, -3.8 + sw, -4.5, 4.8, piel);
  lin(3.8, -25, 3.8 - sw, -4.5, 4.8, piel);
  ell(-3.6 + sw, -2.3, 5, 2.6, "#1f1826");
  ell(3.8 - sw, -2.3, 5, 2.6, "#1f1826");

  g.fillStyle = vest;
  g.beginPath();
  g.moveTo(-10.5, -63.5);
  g.lineTo(10.5, -63.5);
  g.quadraticCurveTo(8.5, -50, 14, -24.5);
  g.lineTo(-14, -24.5);
  g.quadraticCurveTo(-8.5, -50, -10.5, -63.5);
  g.closePath();
  g.fill();

  for (let i = -12.5; i <= 12.5; i += 4.2) {
    g.fillStyle = vest;
    g.beginPath(); g.arc(i, -24.5, 2.2, 0, PI); g.fill();
    g.fillStyle = luz;
    g.beginPath(); g.arc(i, -26.5, 0.7, 0, PI * 2); g.fill();
  }
  g.strokeStyle = "rgba(255,255,255,0.08)";
  g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(-4, -56); g.quadraticCurveTo(-6, -42, -7.5, -28); g.stroke();

  ell(-11.5, -60, 4, 4.8, vest);
  ell(11.5, -60, 4, 4.8, vest);

  g.fillStyle = sombra;
  g.beginPath(); g.roundRect(-3.2, -71, 6.4, 7, 2); g.fill();
  g.fillStyle = vest;
  g.beginPath(); g.roundRect(-4.6, -66.5, 9.2, 3.2, 1.2); g.fill();

  if (o.amp > 0) {
    lin(-12.5, -58.5, -15 - sw * 0.5, -42, 4.4, piel);
    lin(12.5, -58.5, 15 + sw * 0.5, -42, 4.4, piel);
  } else {
    g.strokeStyle = piel; g.lineWidth = 4.4; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); g.moveTo(-12.5, -58.5); g.lineTo(-18.5, -48.5); g.lineTo(-11, -44); g.stroke();
    lin(-16.2, -49.8, -14.2, -47.2, 4.8, "#191520");

    const hx = 15.5 + o.ext * 12, hy = -43.5 - o.ext * 3;
    lin(12.5, -58.5, hx, hy, 4.4, piel);
    ell(hx + 0.8, hy, 2.7, 2.7, piel);
  }

  ell(-9.5, -80.5, 1.9, 2.6, sombra);
  ell(9.5, -80.5, 1.9, 2.6, sombra);
  ell(0, -80.5, 9.4, 10.4, piel);

  g.fillStyle = pelo;
  g.beginPath();
  g.moveTo(-10.2, -80.5);
  g.quadraticCurveTo(-10.5, -93, 0, -93.5);
  g.quadraticCurveTo(10.5, -93, 10.2, -80.5);
  g.quadraticCurveTo(5.5, -87.5, 0, -86.2);
  g.quadraticCurveTo(-5.5, -87.5, -10.2, -80.5);
  g.closePath();
  g.fill();

  g.strokeStyle = "#8aa7ba"; g.lineWidth = 0.85;
  ell(-4.4, -93, 3.6, 2.1, "rgba(190, 230, 250, 0.35)");
  ell(4.4, -93, 3.6, 2.1, "rgba(190, 230, 250, 0.35)");
  g.beginPath(); g.ellipse(-4.4, -93, 3.6, 2.1, 0, 0, PI * 2); g.stroke();
  g.beginPath(); g.ellipse(4.4, -93, 3.6, 2.1, 0, 0, PI * 2); g.stroke();
  lin(-0.8, -93, 0.8, -93, 0.85, "#8aa7ba");

  ell(-3.5, -80, 1.45, 1.75, "#1a1013");
  ell(3.5, -80, 1.45, 1.75, "#1a1013");
  ell(-3, -80.7, 0.5, 0.5, "#fff");
  ell(4, -80.7, 0.5, 0.5, "#fff");
  lin(-5.8, -84.2, -1.8, -84.6, 0.95, "#3a2a2a");
  lin(1.8, -84.6, 5.8, -84.2, 0.95, "#3a2a2a");
  ell(-6.2, -77, 1.9, 1.1, "rgba(255, 120, 120, 0.38)");
  ell(6.2, -77, 1.9, 1.1, "rgba(255, 120, 120, 0.38)");
  g.fillStyle = "#fff";
  g.beginPath(); g.arc(0, -78, 3.8, 0.1 * PI, 0.9 * PI); g.closePath(); g.fill();
  g.strokeStyle = "#a93248"; g.lineWidth = 1;
  g.beginPath(); g.arc(0, -78, 3.8, 0.1 * PI, 0.9 * PI); g.closePath(); g.stroke();

  g.restore();
}

// ---------- Escenario con referencias sutiles de Perú y Uruguay ----------
function nube(x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  ell(0, 1.5, 16, 4.2, "rgba(255, 200, 210, 0.35)");
  ell(0, 0, 15.5, 4.5, "rgba(255, 255, 255, 0.85)");
  ell(-6.5, -3.2, 7.5, 5.2, "rgba(255, 255, 255, 0.9)");
  ell(5.5, -4, 8.5, 6, "rgba(255, 255, 255, 0.92)");
  g.restore();
}

function palmeraReal(x, base, alto, giro, colHoja = "#274e42") {
  const tx = x + giro * 1.4, ty = base - alto;
  g.strokeStyle = "#4d3538";
  g.lineWidth = 4.2;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(x, base);
  g.quadraticCurveTo(x + giro, base - alto * 0.5, tx, ty);
  g.stroke();

  const angulos = [-2.8, -2.3, -1.8, -1.1, -0.5, 0.05, 0.45];
  angulos.forEach((a, i) => {
    const largo = i % 2 === 0 ? 18 : 14;
    const ex = tx + Math.cos(a) * largo;
    const ey = ty + Math.sin(a) * largo + 8;
    const cx = tx + Math.cos(a) * (largo * 0.5);
    const cy = ty + Math.sin(a) * (largo * 0.5) - 5;

    g.fillStyle = i % 2 === 0 ? colHoja : "#326353";
    g.beginPath();
    g.moveTo(tx, ty);
    g.quadraticCurveTo(cx, cy - 3, ex, ey);
    g.quadraticCurveTo(cx, cy + 2.5, tx, ty);
    g.fill();
  });
}

// Referencia sutil 1 (izquierda): silueta andina tipo Machu Picchu + andenes
function fondoPeru() {
  g.save();
  g.globalAlpha = 0.72;
  g.fillStyle = "#6e5a8c";
  g.beginPath();
  g.moveTo(0, 165);
  g.lineTo(14, 134);
  g.lineTo(24, 121); // pico principal
  g.lineTo(35, 136);
  g.lineTo(49, 131); // Huayna Picchu sutil
  g.lineTo(66, 158);
  g.lineTo(0, 165);
  g.closePath();
  g.fill();

  // Andenes mínimos en el cerro
  g.strokeStyle = "rgba(255, 232, 198, 0.38)";
  g.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const y = 142 + i * 4.5;
    lin(12 + i * 2, y, 36 + i * 4, y, 1, "rgba(255, 232, 198, 0.35)");
  }
  g.restore();
}

// Referencia sutil 2 (derecha): faro costero + casitas blancas tipo Uruguay
function fondoUruguay(now) {
  g.save();
  g.globalAlpha = 0.82;
  const bx = 173, by = 146;

  // Punta rocosa / bahía suave
  g.fillStyle = "#7a6891";
  g.beginPath();
  g.moveTo(140, 164);
  g.quadraticCurveTo(166, 144, 200, 148);
  g.lineTo(200, 172);
  g.lineTo(140, 172);
  g.closePath();
  g.fill();

  // Casitas blancas discretas
  g.fillStyle = "rgba(255, 250, 245, 0.82)";
  g.fillRect(182, 141, 13, 6);
  g.fillRect(178, 143, 6, 4);

  // Faro
  g.fillStyle = "rgba(255, 252, 248, 0.9)";
  g.beginPath();
  g.moveTo(bx - 2.6, by);
  g.lineTo(bx - 1.4, by - 19);
  g.lineTo(bx + 1.4, by - 19);
  g.lineTo(bx + 2.6, by);
  g.closePath();
  g.fill();

  // Franja roja del faro
  g.fillStyle = "rgba(214, 72, 86, 0.85)";
  g.fillRect(bx - 1.9, by - 12, 3.8, 3.5);

  // Linterna y destello suave
  g.fillStyle = "#ffe599";
  g.fillRect(bx - 1.8, by - 21.5, 3.6, 2.5);
  const pulse = 0.14 + 0.12 * Math.sin(now / 700);
  const haz = g.createRadialGradient(bx, by - 20, 0.5, bx, by - 20, 12);
  haz.addColorStop(0, `rgba(255, 246, 196, ${pulse * 2.2})`);
  haz.addColorStop(1, "rgba(255, 246, 196, 0)");
  g.fillStyle = haz;
  g.beginPath(); g.arc(bx, by - 20, 12, 0, PI * 2); g.fill();
  g.restore();
}

function escena(now) {
  const cielo = g.createLinearGradient(0, 0, 0, 175);
  cielo.addColorStop(0, "#4f347d");
  cielo.addColorStop(0.38, "#c26c9e");
  cielo.addColorStop(0.72, "#ff9e9d");
  cielo.addColorStop(1, "#ffe4b5");
  g.fillStyle = cielo;
  g.fillRect(0, 0, 200, 200);

  for (let i = 0; i < 24; i++) {
    const twinkle = 0.25 + 0.45 * Math.abs(Math.sin(now / 900 + i));
    g.fillStyle = `rgba(255,255,255,${twinkle})`;
    g.beginPath();
    g.arc((i * 47 + 13) % 200, (i * 23 + 8) % 62, i % 4 === 0 ? 0.8 : 0.45, 0, PI * 2);
    g.fill();
  }

  const brillo = g.createRadialGradient(100, 148, 5, 100, 148, 75);
  brillo.addColorStop(0, "rgba(255, 248, 220, 0.95)");
  brillo.addColorStop(0.35, "rgba(255, 210, 165, 0.45)");
  brillo.addColorStop(1, "rgba(255, 180, 150, 0)");
  g.fillStyle = brillo;
  g.fillRect(0, 60, 200, 140);
  ell(100, 148, 20, 20, "#fff6d6");

  nube(((now / 95) % 260) - 30, 32, 0.95);
  nube(((now / 65 + 110) % 260) - 30, 52, 0.72);
  nube(((now / 120 + 200) % 260) - 30, 72, 0.55);

  // Referencias sutiles al fondo (Perú y Uruguay)
  fondoPeru();
  fondoUruguay(now);

  // Colinas en capas para dar profundidad
  g.fillStyle = "#5f3b7d";
  g.beginPath();
  g.moveTo(0, 174);
  g.quadraticCurveTo(38, 146, 92, 166);
  g.quadraticCurveTo(155, 145, 200, 168);
  g.lineTo(200, 200); g.lineTo(0, 200); g.fill();

  palmeraReal(18, 171, 52, 6, "#24473d");
  palmeraReal(184, 173, 46, -6, "#24473d");

  const pasto = g.createLinearGradient(0, 166, 0, 200);
  pasto.addColorStop(0, "#76c963");
  pasto.addColorStop(0.5, "#4da652");
  pasto.addColorStop(1, "#2f7a44");
  g.fillStyle = pasto;
  g.beginPath();
  g.moveTo(0, 173);
  g.quadraticCurveTo(100, 162, 200, 173);
  g.lineTo(200, 200); g.lineTo(0, 200); g.fill();

  g.fillStyle = "rgba(255, 229, 179, 0.5)";
  g.beginPath();
  g.moveTo(52, 200);
  g.quadraticCurveTo(100, 168, 148, 200);
  g.closePath();
  g.fill();

  const flors = ["#ff8cb8", "#ffe066", "#ffffff", "#ffadcc"];
  for (let i = 0; i < 16; i++) {
    const fx = (i * 49 + 11) % 190 + 5;
    const fy = 186 + (i * 13) % 12;
    ell(fx, fy, 1.3, 1.3, flors[i % flors.length]);
  }
}

// ---------- Cartel ----------
function lineas(texto, ancho) {
  const res = [""];
  for (const palabra of texto.split(" ")) {
    const prueba = (res[res.length - 1] + " " + palabra).trim();
    if (g.measureText(prueba).width <= ancho || !res[res.length - 1]) res[res.length - 1] = prueba;
    else res.push(palabra);
  }
  return res;
}

function cartel(k, now) {
  const e = sale(k);
  const PX = 148, PY = 118;
  g.save();
  g.translate(PX, PY);
  g.rotate(k >= 1 ? Math.sin(now / 600) * 0.018 : 0);
  g.scale(e, e);

  lin(0, -40, 0, 10, 4.2, "#734627");

  const x = -126, y = -108, w = 154, h = 66;
  g.fillStyle = "rgba(35, 15, 45, 0.25)";
  g.beginPath(); g.roundRect(x + 3, y + 4, w, h, 8); g.fill();
  g.fillStyle = "#8a5a35";
  g.beginPath(); g.roundRect(x - 3.5, y - 3.5, w + 7, h + 7, 10); g.fill();
  const papel = g.createLinearGradient(0, y, 0, y + h);
  papel.addColorStop(0, "#fffdf7");
  papel.addColorStop(1, "#ffebd6");
  g.fillStyle = papel;
  g.beginPath(); g.roundRect(x, y, w, h, 7); g.fill();
  g.strokeStyle = "#ff8fae"; g.lineWidth = 1; g.setLineDash([3, 3]);
  g.beginPath(); g.roundRect(x + 4, y + 4, w - 8, h - 8, 5); g.stroke();
  g.setLineDash([]);

  corazon(x + 11, y + 11, 5.5, "#ff4f7b");
  corazon(x + w - 11, y + h - 12, 5.5, "#ff4f7b");

  if (e > 0.85) {
    g.globalAlpha = lim((e - 0.85) / 0.15);
    let tam = 23, ren;
    do {
      g.font = `${tam}px Parisienne, cursive`;
      ren = lineas(TEXTO_CARTEL, w - 30);
      tam--;
    } while (tam > 7 && (ren.length * (tam + 4) > h - 14 || ren.some(r => g.measureText(r).width > w - 28)));
    g.fillStyle = "#7a1f4d"; g.textAlign = "center"; g.textBaseline = "middle";
    ren.forEach((r, i) => g.fillText(r, x + w / 2, y + h / 2 + (i - (ren.length - 1) / 2) * (tam + 4)));
    g.globalAlpha = 1;
  }
  g.restore();
}

function confeti(t) {
  if (t < 0) return;
  const cols = ["#ff4f7b", "#ffd94d", "#ff9f5a", "#fff", "#c84b96"];
  for (let i = 0; i < 34; i++) {
    const a = -PI / 2 + Math.sin(i * 2.4) * 1.3, v = 45 + (i * 37) % 55, vida = 1.8;
    if (t > vida) break;
    const px = 100 + Math.cos(a) * v * t, py = 136 + Math.sin(a) * v * t + 70 * t * t;
    g.globalAlpha = 1 - t / vida;
    if (i % 2) corazon(px, py, 3 + i % 3, cols[i % 5]); else ell(px, py, 1.6, 1, cols[i % 5]);
    g.globalAlpha = 1;
  }
}

function cuadro() {
  requestAnimationFrame(cuadro);
  if (sec.hidden) return;
  const now = performance.now();
  const T = inicio === null ? -1 : (now - inicio) / 1000;
  escena(now);

  const camina = T < 0 ? 0 : lim(T / 1.3), anda = T > 0 && T < 1.3;
  const ext = lim((T - 1.2) / 0.2) - lim((T - 1.9) / 0.3);
  const apretado = T > 1.45 && T < 1.85;

  const tx = 100, ty = 185 - 45;
  ell(tx, 186, 10, 2.5, "rgba(25, 15, 35, 0.22)");
  lin(tx, ty + 7, tx, 185, 3.8, "#5d5866");
  ell(tx, 185, 6.5, 2, "#45404d");
  g.fillStyle = "#3a3642";
  g.beginPath(); g.roundRect(tx - 10.5, ty, 21, 8.5, 3); g.fill();
  if (T < 0) {
    g.strokeStyle = `rgba(255, 79, 123, ${0.5 - 0.4 * Math.abs(Math.sin(now / 400))})`;
    g.lineWidth = 1.8;
    g.beginPath(); g.arc(tx, ty - 2, 9 + 3.5 * Math.abs(Math.sin(now / 400)), 0, PI * 2); g.stroke();
  }
  g.fillStyle = "#e11d2e";
  g.beginPath(); g.ellipse(tx, ty - (apretado ? 1 : 3), 7.8, apretado ? 2.2 : 4.6, 0, PI, PI * 2); g.fill();
  g.fillRect(tx - 7.8, ty - (apretado ? 1 : 3), 15.6, apretado ? 1 : 3);
  g.fillStyle = "rgba(255,255,255,0.55)";
  g.beginPath(); g.ellipse(tx - 2.2, ty - (apretado ? 2 : 5), 2.5, 0.8, -0.2, 0, PI * 2); g.fill();

  const k = T < 1.7 ? 0 : lim((T - 1.7) / 1.3);
  if (k > 0) cartel(k, now);
  confeti(T - 1.7);

  const salto = T > 1.7 && T < 2.1 ? Math.sin(lim((T - 1.7) / 0.4) * PI) * 5.5 : 0;
  const respira = Math.abs(Math.sin(now / 700)) * 0.8;
  el(148, 185, { w: 0, amp: 0, bob: salto + respira, cartel: T >= 1.7 });
  ella(30 + 42 * sale(camina), 185, { w: T * 14, amp: anda ? 1 : 0, bob: anda ? Math.abs(Math.sin(T * 14)) * 1.4 : respira * 0.5, ext });

  if (T > 3) {
    for (let i = 0; i < 7; i++) {
      const q = (T * 0.3 + i / 7) % 1;
      g.globalAlpha = Math.sin(q * PI);
      corazon(60 + (i * 29) % 90 + Math.sin(T * 2 + i) * 5, 150 - q * 110, 4.8, "#ff4f7b");
      g.globalAlpha = 1;
    }
  }
}
requestAnimationFrame(cuadro);
})();
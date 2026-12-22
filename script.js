// ===== CAMBIÁ ESTOS TEXTOS =====
const TITULO = "Te amo, mi amor";
const MENSAJE = "Estas gerberas no se marchitan nunca, como las ganas que tengo de estar con vos.";
const FOTOS = [1,2,3,4,5,6].map(i => `fotos/foto${i}.jpg`);
// Un mensaje por foto, en el mismo orden (se ve al darla vuelta)
const FRASES = [
  "Con vos hasta un día común se vuelve especial",
  "Mi lugar favorito es al lado tuyo",
  "Tu sonrisa me arregla cualquier día",
  "Me encanta cómo me mirás",
  "Con vos me río como con nadie",
  "Quiero seguir sumando recuerdos con vos"
];
// ===============================

const $ = id => document.getElementById(id);
$("titulo").textContent = TITULO;
$("mensaje").textContent = MENSAJE;
const cv = $("lienzo"), cx = cv.getContext("2d");
const TAU = Math.PI * 2;
let W, H, flores = [], petalos = [], marco = [], inicio = null, fase = "espera", cambiado = false;

const azar = (a, b) => a + Math.random() * (b - a);
const clamp = v => Math.max(0, Math.min(1, v));
const salida = t => 1 - Math.pow(1 - t, 3);
const rebote = t => { const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const suave = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;

// colores: [sombra, medio, punta]
const TONOS = [
  ["#9c0f45","#f0306a","#ff8fae"],
  ["#c2410c","#ff7a1a","#ffc078"],
  ["#d98a00","#ffc21f","#ffec94"],
  ["#8f0a16","#e11d2e","#ff6f66"],
  ["#c0457c","#ff8cbb","#ffe0ec"],
  ["#e0607a","#ff9f8a","#ffdccb"]
];

function petalo(g, largo, ancho, base, t) {
  const grad = g.createLinearGradient(base, 0, largo, 0);
  grad.addColorStop(0, t[0]); grad.addColorStop(.45, t[1]); grad.addColorStop(1, t[2]);
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(base, 0);
  g.bezierCurveTo(largo*.35, -ancho*.7, largo*.75, -ancho*1.15, largo*.95, -ancho*.55);
  g.quadraticCurveTo(largo*1.02, -ancho*.2, largo*.965, 0);
  g.quadraticCurveTo(largo*1.02, ancho*.2, largo*.95, ancho*.55);
  g.bezierCurveTo(largo*.75, ancho*1.15, largo*.35, ancho*.7, base, 0);
  g.fill();
  g.lineWidth = 1.3; g.strokeStyle = "rgba(90,0,30,.22)";
  for (const k of [-.45, 0, .45]) {
    g.beginPath(); g.moveTo(base + 8, 0);
    g.quadraticCurveTo(largo*.55, ancho*k*1.3, largo*.9, ancho*k*.8); g.stroke();
  }
  g.lineWidth = 1; g.strokeStyle = "rgba(255,255,255,.28)";
  g.beginPath(); g.moveTo(largo*.3, -ancho*.2);
  g.quadraticCurveTo(largo*.6, -ancho*.55, largo*.88, -ancho*.35); g.stroke();
}

function lienzoNuevo() {
  const c = document.createElement("canvas"); c.width = c.height = 640;
  const g = c.getContext("2d"); g.translate(320, 320); g.scale(.8, .8);
  return [c, g];
}
function crearGerbera(t) {
  const capa = (g, n, largo, ancho, giro, sombra) => {
    for (let i = 0; i < n; i++) {
      g.save();
      g.rotate(giro + i / n * TAU + azar(-.04, .04));
      g.shadowColor = "rgba(40,0,20,.35)"; g.shadowBlur = sombra;
      petalo(g, largo * azar(.93, 1.03), ancho * azar(.85, 1.1), 30, t);
      g.restore();
    }
  };
  const [fuera, a] = lienzoNuevo(), [medio, b] = lienzoNuevo(), [centro, g] = lienzoNuevo();
  capa(a, 30, 385, 32, 0, 18);
  capa(a, 30, 350, 30, TAU/60, 14);
  capa(b, 28, 270, 24, .05, 14);
  capa(g, 40, 165, 11, .02, 8);
  capa(g, 46, 128, 7, .09, 6);
  const d = g.createRadialGradient(0, 0, 4, 0, 0, 92);
  d.addColorStop(0, "#2a0b05"); d.addColorStop(.7, "#4d1a07"); d.addColorStop(1, "#8a3b0a");
  g.fillStyle = d; g.beginPath(); g.arc(0, 0, 90, 0, TAU); g.fill();
  for (let i = 1; i < 420; i++) {
    const r = 4.3 * Math.sqrt(i), an = i * 2.39996, polen = r > 60;
    g.fillStyle = polen ? (i % 3 ? "#ffb000" : "#ffe27a") : (i % 4 ? "#6b2a0c" : "#b4791c");
    g.beginPath(); g.arc(Math.cos(an)*r, Math.sin(an)*r, polen ? azar(2.6, 4.6) : 2.2 + r/40, 0, TAU); g.fill();
  }
  return [fuera, medio, centro];
}
const sprites = TONOS.map(crearGerbera);

// ---------- Carrusel de fotos ----------
let actual = 0, reloj = null;
const gerbera = document.createElement("canvas");
gerbera.width = gerbera.height = 320;
sprites[0].forEach(capa => gerbera.getContext("2d").drawImage(capa, 0, 0, 320, 320));
const dibujo = gerbera.toDataURL();

const tarjetas = FOTOS.map((ruta, i) => {
  const b = document.createElement("button");
  b.className = "foto";
  b.innerHTML = `<span class="giro"><span class="cara"><img class="retrato" alt="Foto nuestra ${i + 1}"></span>
    <span class="cara dorso"><img alt="" src="${dibujo}"><span></span></span></span>`;
  b.querySelector(".retrato").src = ruta;
  if (i === 4) b.querySelector(".retrato").style.objectPosition = "38% 50%";
  b.querySelector(".dorso span").textContent = FRASES[i] || "";
  b.onclick = () => {
    if (deslizo) return;
    if (i !== actual) return ir(i);
    if (b.classList.toggle("vuelta")) { corazones(b); clearInterval(reloj); }
    else andar();
  };
  $("fotos").appendChild(b);
  return b;
});

function acomodar() {
  const caja = $("fotos"), w = caja.clientWidth, h = caja.clientHeight, n = tarjetas.length;
  if (!w || !h) return;
  const alto = Math.min(h * .9, w * .68 * 1.36, 520), ancho = alto / 1.36;
  tarjetas.forEach((t, i) => {
    let d = ((i - actual) % n + n) % n;
    if (d > n / 2) d -= n;
    const a = Math.abs(d);
    Object.assign(t.style, { width: ancho + "px", height: alto + "px",
      opacity: a > 2 ? 0 : 1, zIndex: 10 - a, pointerEvents: a > 2 ? "none" : "auto",
      filter: a ? "brightness(.6)" : "none",
      transform: `translate(-50%,-50%) translateX(${d * ancho * .62}px) translateZ(${-a * 170}px) rotateY(${-d * 28}deg) rotate(${d * 3}deg)` });
    t.classList.toggle("activa", !a);
    t.tabIndex = a ? -1 : 0;
  });
}

function ir(i) {
  actual = (i + tarjetas.length) % tarjetas.length;
  tarjetas.forEach(t => t.classList.remove("vuelta"));
  acomodar(); andar();
}
function andar() { clearInterval(reloj); reloj = setInterval(() => ir(actual + 1), 3500); }
$("antes").onclick = () => ir(actual - 1);
$("despues").onclick = () => ir(actual + 1);
addEventListener("keydown", e => {
  if ($("final").hidden || scrollY > innerHeight / 2) return;
  if (e.key === "ArrowLeft") ir(actual - 1);
  if (e.key === "ArrowRight") ir(actual + 1);
});
let desdeX = null, deslizo = false;
$("fotos").onpointerdown = e => { desdeX = e.clientX; deslizo = false; };
addEventListener("pointerup", e => {
  if (desdeX === null) return;
  const dx = e.clientX - desdeX; desdeX = null;
  if (Math.abs(dx) > 40) { deslizo = true; ir(actual + (dx < 0 ? 1 : -1)); }
});

function corazones(t) {
  const r = t.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (let i = 0; i < 24; i++) {
    const c = document.createElement("span"), a = i / 24 * TAU, d = azar(.55, 1) * r.width;
    c.className = "corazon"; c.textContent = "♥";
    Object.assign(c.style, { left: x + "px", top: y + "px", fontSize: azar(16, 36) + "px",
      color: TONOS[i % TONOS.length][1] });
    document.body.appendChild(c);
    c.animate([
      { transform: "translate(-50%,-50%) scale(.2)", opacity: 1 },
      { transform: `translate(${Math.cos(a)*d}px, ${Math.sin(a)*d - 60}px) scale(1.2) rotate(${azar(-40,40)}deg)`, opacity: 0 }
    ], { duration: azar(900, 1500), easing: "cubic-bezier(.15,.7,.3,1)" }).onfinish = () => c.remove();
  }
}

function esconderFotos() {
  clearInterval(reloj); actual = 0;
  tarjetas.forEach(t => {
    t.classList.remove("vuelta", "activa");
    Object.assign(t.style, { opacity: 0, transform: "translate(-50%,-50%) translateY(60vh) rotate(25deg) scale(.5)" });
  });
}
function mostrarFotos() { acomodar(); andar(); }
esconderFotos();

function medir() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function armarCortina() {
  flores = [];
  const R = Math.max(105, Math.min(W, H) * .25);
  const paso = R * .82, alto = paso * .86;
  const lejos = Math.hypot(W, H) / 2;
  const filas = Math.ceil(H / 2 / alto) + 1, cols = Math.ceil(W / 2 / paso) + 1;
  for (let j = -filas; j <= filas; j++) {
    for (let i = -cols; i <= cols; i++) {
      const centro = !i && !j, mueve = centro ? 0 : .08 * R;
      const x = W/2 + i*paso + (Math.abs(j) % 2) * paso/2 + azar(-mueve, mueve);
      const y = H/2 + j*alto + azar(-mueve, mueve);
      const d = Math.min(1, Math.hypot(x - W/2, y - H/2) / lejos);
      flores.push({ x, y, d, r: R * (centro ? 1.4 : azar(.92, 1.18)), s: sprites[Math.random()*sprites.length|0],
        ang: centro ? -Math.PI/2 : Math.atan2(y - H/2, x - W/2),
        giro: azar(0, TAU), sentido: Math.random() < .5 ? -1 : 1, z: (1 - d) + azar(0, .15),
        entra: d * 1.7 + azar(0, .12),
        sale: d * .45 });
    }
  }
  flores.sort((a, b) => a.z - b.z);
  const m = Math.max(45, Math.min(W, H) * .11);
  marco = [[0,0,1.25,0],[m*1.1,-m*.2,.7,2],[-m*.2,m*1.1,.6,4],[W,H,1.25,1],[W-m*1.1,H+m*.2,.7,4],[W+m*.2,H-m*1.1,.6,0],[W,0,.75,5],[0,H,.75,3]]
    .map(([x, y, k, i]) => ({ x, y, r: m*k, s: sprites[i], giro: azar(0, TAU) }));
}

function flor(f, x, y, r, giro, abre = 1) {
  if (r <= 0 || abre <= 0) return;
  const capas = [[.3, -1.6], [.15, 1.3], [0, -.5]];
  cx.save(); cx.translate(x, y); cx.rotate(giro);
  capas.forEach(([retraso, torsion], i) => {
    const p = clamp((abre - retraso) / (1 - retraso));
    if (!p) return;
    const k = r * (i === 2 ? rebote(p) : suave(p));
    cx.save(); cx.rotate((1 - salida(p)) * torsion);
    cx.drawImage(f.s[i], -k, -k, k*2, k*2); cx.restore();
  });
  cx.restore();
}

function nuevoPetalo(arriba) {
  return { x: azar(0, W), y: arriba ? azar(-H, 0) : -30, l: azar(18, 34), v: azar(30, 75),
    a: azar(0, TAU), va: azar(-1.2, 1.2), t: TONOS[Math.random()*TONOS.length|0] };
}

const ABRE = 3.2, FIN = 5.0;
let antes = 0;
function cuadro(ms) {
  const ahora = ms / 1000, dt = Math.min(.05, ahora - antes); antes = ahora;
  if (inicio === null) inicio = ahora;
  const t = ahora - inicio;
  cx.clearRect(0, 0, W, H);

  if (t >= ABRE - .2 && !cambiado) {
    cambiado = true;
    $("inicio").hidden = true; $("final").hidden = false;
    petalos = Array.from({ length: 32 }, () => nuevoPetalo(true));
  }
  if (cambiado) {
    for (let p of petalos) {
      p.y += p.v*dt; p.a += p.va*dt; p.x += Math.sin(p.a)*22*dt;
      if (p.y > H + 40) Object.assign(p, nuevoPetalo(false));
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.scale(1, .35 + Math.abs(Math.cos(p.a*1.7))*.65);
      cx.fillStyle = p.t[1]; cx.beginPath(); cx.ellipse(0, 0, p.l/2, p.l/6, 0, 0, TAU); cx.fill(); cx.restore();
    }
    const k = salida(clamp((t - ABRE - .8) / 1));
    for (const f of marco) flor(f, f.x, f.y, f.r*k, f.giro + Math.sin(ahora*.4 + f.giro)*.08);
  }
  if (t < FIN) {
    const lejos = Math.hypot(W, H) / 2;
    for (const f of flores) {
      const abre = clamp((t - f.entra) / 1.4);
      if (!abre) continue;
      const s = suave(clamp((t - ABRE - f.sale) / 1.35));
      const viaje = s * (lejos + f.r * 1.6);
      flor(f, f.x + Math.cos(f.ang) * viaje, f.y + Math.sin(f.ang) * viaje,
        f.r * (1 + s * .25),
        f.giro + f.sentido * (salida(abre) * 2.8 + t * .12 + s * 2), abre);
    }
  } else if (fase === "cortina") {
    fase = "final"; cv.style.zIndex = 0; mostrarFotos();
    $("nivel").hidden = false; $("cartel").hidden = false;
    document.body.classList.add("abierta");
  }
  requestAnimationFrame(cuadro);
}

let corriendo = false;
function lanzar() {
  medir(); armarCortina(); esconderFotos(); scrollTo(0, 0);
  $("nivel").hidden = true; $("cartel").hidden = true;
  document.body.classList.remove("abierta"); cv.style.zIndex = 10;
  cambiado = false; petalos = []; inicio = null; fase = "cortina";
  $("abrir").disabled = true;
  if (!corriendo) { corriendo = true; antes = performance.now()/1000; requestAnimationFrame(cuadro); }
}
$("abrir").onclick = lanzar;
$("otra").onclick = () => { $("final").hidden = true; $("inicio").hidden = false; lanzar(); };
let anchoAntes = innerWidth;
addEventListener("resize", () => {
  if (fase === "espera") return;
  medir(); if (innerWidth !== anchoAntes || fase !== "final") armarCortina();
  anchoAntes = innerWidth; acomodar();
});
$("bajar").onclick = e => { e.preventDefault(); $("nivel").scrollIntoView({ behavior: "smooth" }); };
medir();
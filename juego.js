// ========== JUEGO: NUESTRO VIAJE ==========
(() => {
const $ = id => document.getElementById(id);
const cv = $("juego"), g = cv.getContext("2d");
const W = 200, H = 200, SUELO = 170, META = 1000;
cv.width = W * 2; cv.height = H * 2;
g.scale(2, 2);
g.imageSmoothingEnabled = false;
const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const lim = v => Math.max(0, Math.min(1, v));

// ---------- Audio opcional (Web Audio API) ----------
let audioCtx = null;
function sonar(freq, dur = 0.08, tipo = "triangle", vol = 0.05) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = audioCtx || new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    const o = audioCtx.createOscillator(), gn = audioCtx.createGain();
    o.type = tipo; o.frequency.value = freq;
    gn.gain.setValueToTime(vol, audioCtx.currentTime);
    gn.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(gn); gn.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch {}
}

// ---------- Outfits inspirados en las fotos ----------
const OUTFITS = {
  noche: {
    elCamisa: "#1f2d52", elPliegue: "#17223f", elPunto: "#8fa3cc", elPant: "#1b2748", elCinto: "#a8692f",
    ellaVestido: "#17141b", ellaLuz: "#3b3445", lentes: true,
  },
  paseo: {
    elCamisa: "#6f8fb8", elPliegue: "#547196", elPunto: "#c9dcf2", elPant: "#1c2029", elCinto: "#2c2a2e",
    ellaVestido: "#f2efe9", ellaLuz: "#ffffff", lentes: true,
  },
  flores: {
    elCamisa: "#e8dc7a", elPliegue: "#c7ba58", elPunto: "#fff6b3", elPant: "#272c38", elCinto: "#8d582b",
    ellaVestido: "#efe37d", ellaLuz: "#fff8bd", lentes: true,
  },
};

// ---------- Personajes (dibujados pixel por pixel) ----------
function lamina(w, h, pintar) {
  const base = document.createElement("canvas"); base.width = w; base.height = h;
  const b = base.getContext("2d");
  pintar((x, y, an, al, c) => { b.fillStyle = c; b.fillRect(x, y, an, al); });
  const sombra = document.createElement("canvas"); sombra.width = w; sombra.height = h;
  const s = sombra.getContext("2d");
  s.drawImage(base, 0, 0); s.globalCompositeOperation = "source-in";
  s.fillStyle = "#2b1020"; s.fillRect(0, 0, w, h);
  const fin = document.createElement("canvas"); fin.width = w; fin.height = h;
  const f = fin.getContext("2d");
  [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx, dy]) => f.drawImage(sombra, dx, dy));
  f.drawImage(base, 0, 0);
  return fin;
}

function pintarRamoPixel(p, ox, oy, lleno = false) {
  const tallo = "#3c7d4d", hoja = "#57a368";
  p(ox + 2, oy + 4, 2, 8, tallo);
  p(ox + 4, oy + 3, 2, 9, tallo);
  p(ox + 6, oy + 5, 2, 7, tallo);
  p(ox + 1, oy + 8, 8, 5, "#d8c7a3");
  p(ox, oy + 10, 10, 3, "#b9a37b");
  p(ox, oy + 7, 3, 2, hoja);
  p(ox + 7, oy + 8, 3, 2, hoja);
  const flor = (fx, fy, c) => {
    p(fx, fy - 2, 2, 6, c);
    p(fx - 2, fy, 6, 2, c);
    p(fx - 1, fy - 1, 4, 4, c);
    p(fx, fy, 2, 2, "#4d1a07");
  };
  flor(ox + 1, oy + 1, "#ff4f7b");
  flor(ox + 5, oy - 1, "#ffd94d");
  flor(ox + 8, oy + 2, "#ff87b2");
  if (lleno) {
    flor(ox + 3, oy - 3, "#ff7b54");
    flor(ox + 7, oy - 2, "#c84b96");
  }
}

function el(p, x, paso, feliz, o = OUTFITS.noche, conRamo = false, ramoLleno = false) {
  const q = (px, y, an, al, c) => p(x + px, y, an, al, c);
  const piel = "#d39a74", sombra = "#b87d5c", pelo = "#1a1311", brillo = "#3d2c24";
  q(14,3,13,4,pelo); q(17,1,11,3,pelo); q(12,6,4,8,pelo); q(26,6,3,7,pelo);
  q(19,3,7,1,brillo); q(17,5,5,1,brillo); q(14,6,8,1,brillo);
  q(14,7,12,13,piel); q(16,20,8,2,piel); q(11,12,2,4,piel); q(27,12,2,4,piel);
  q(15,11,4,1,pelo); q(21,11,4,1,pelo);
  if (feliz) { q(16,13,3,1,pelo); q(22,13,3,1,pelo); }
  else { q(16,13,2,2,pelo); q(22,13,2,2,pelo); q(16,13,1,1,"#fff"); q(22,13,1,1,"#fff"); }
  q(20,14,1,3,sombra); q(17,18,7,1,"#8c3b3b"); q(24,17,1,1,"#8c3b3b");
  q(17,22,6,4,sombra);
  q(11,25,18,23,o.elCamisa); q(8,26,4,8,o.elCamisa); q(28,26,4,8,o.elCamisa);
  q(14,24,5,3,o.elPliegue); q(21,24,5,3,o.elPliegue); q(19,25,2,4,piel); q(19,29,2,19,"#6f8fc4");
  for (let y = 28; y < 46; y += 3) for (let i = 12 + (y % 2) * 2; i < 28; i += 4) q(i,y,1,1,o.elPunto);
  for (let y = 31; y < 47; y += 5) q(20,y,1,1,"#0e1428");
  q(7,32,4,8,o.elCamisa); q(29,32,4,8,o.elCamisa); q(7,39,4,3,o.elPliegue); q(29,39,4,3,o.elPliegue);
  q(8,42,3,8,piel); q(29,42,3,11,piel); q(29,53,3,2,sombra);
  q(9,50,5,3,piel);
  if (conRamo) {
    q(3,38,8,4,o.elCamisa);
    q(1,39,4,4,piel);
    pintarRamoPixel((rx, ry, rw, rh, c) => q(rx, ry, rw, rh, c), -5, 31, ramoLleno);
  }
  q(12,48,17,3,o.elCinto); q(21,48,4,3,"#d9b45c"); q(22,49,2,1,o.elCinto);
  q(12,51,17,5,o.elPant); q(20,53,1,5,o.elPliegue); q(12,52,3,1,o.elPliegue);
  const a = paso === 1 ? -2 : 0, b = paso === 2 ? -2 : 0;
  q(12,56,7,15+a,o.elPant); q(22,56,7,15+b,o.elPant); q(15,58,1,10,"#2b3a63"); q(25,58,1,10,"#2b3a63");
  q(10,71+a,9,3,"#140f0f"); q(22,71+b,9,3,"#140f0f");
}

function ella(p, x, paso, feliz, o = OUTFITS.noche) {
  const q = (px, y, an, al, c) => p(x + px, y, an, al, c);
  const piel = "#dfa680", sombra = "#c4875f", pelo = "#1a1013", brillo = "#4a3030";
  q(13,6,15,6,pelo); q(16,4,10,3,pelo); q(10,9,6,26,pelo); q(26,9,6,28,pelo);
  q(9,22,4,12,pelo); q(29,24,4,11,pelo);
  q(15,11,11,11,piel); q(17,22,7,2,piel); q(15,11,6,2,pelo); q(15,13,2,2,pelo);
  if (feliz) { q(17,16,3,1,pelo); q(22,16,3,1,pelo); }
  else { q(17,15,2,3,pelo); q(22,15,2,3,pelo); q(17,15,1,1,"#fff"); q(22,15,1,1,"#fff"); }
  q(17,14,3,1,brillo); q(22,14,3,1,brillo); q(20,17,1,2,sombra);
  q(16,19,2,1,"#ee8d86"); q(24,19,2,1,"#ee8d86");
  q(18,20,6,2,"#a93248"); q(19,20,4,1,"#fff");
  if (o.lentes) {
    q(14,6,6,3,"#cfe8f5"); q(22,6,6,3,"#cfe8f5"); q(20,7,2,1,"#8a8f99");
    q(14,9,6,1,"#8a8f99"); q(22,9,6,1,"#8a8f99");
  }
  q(18,24,5,3,sombra); q(16,26,9,3,o.ellaVestido);
  q(13,28,15,13,o.ellaVestido); q(10,28,4,7,o.ellaVestido); q(27,28,4,7,o.ellaVestido); q(11,29,2,4,o.ellaLuz);
  q(15,41,11,4,o.ellaVestido); q(15,42,11,1,o.ellaLuz); q(13,45,15,7,o.ellaVestido); q(12,52,17,9,o.ellaVestido); q(14,46,1,14,o.ellaLuz);
  for (let i = 12; i < 29; i += 3) { q(i,61,2,3,o.ellaVestido); q(i+1,59,1,1,o.ellaLuz); }
  q(11,27,4,8,pelo); q(12,34,4,6,pelo); q(27,27,4,9,pelo); q(26,35,4,6,pelo);
  q(12,16,1,9,brillo); q(13,29,1,7,brillo); q(29,18,1,10,brillo); q(28,32,1,6,brillo);
  const swing = paso === 1 ? -1 : paso === 2 ? 1 : 0;
  q(10,35,3,16+swing,piel); q(10,51+swing,3,2,sombra);
  q(28,35,3,16-swing,piel); q(28,51-swing,3,2,sombra);
  const a = paso === 1 ? -2 : 0, b = paso === 2 ? -2 : 0;
  q(15,64,4,7+a,piel); q(22,64,4,7+b,piel);
  q(13,71+a,7,3,"#2a2430"); q(22,71+b,7,3,"#2a2430");
}

function crearSets(outfitKey) {
  const o = OUTFITS[outfitKey] || OUTFITS.noche;
  const elFrames = [0,1,2].map(n => lamina(40, 78, p => el(p, 0, n, false, o, false, false)));
  const elRamoFrames = [0,1,2].map(n => lamina(52, 78, p => el(p, 8, n, false, o, true, outfitKey === "flores")));
  const ellaFrames = [0,1,2].map(n => lamina(40, 78, p => ella(p, 0, n, false, o)));
  const abrazoFrame = lamina(76, 78, p => {
    el(p, 7, 0, true, o, false, false);
    ella(p, 33, 0, true, o);
    p(30,36,20,5,o.elCamisa);
    for (let i = 32; i < 48; i += 4) p(i,38,1,1,o.elPunto);
    p(49,37,5,4,"#d39a74");
    p(22,42,16,4,"#dfa680");
    p(19,41,4,4,"#dfa680");
    pintarRamoPixel(p, 34, 42, outfitKey === "flores");
  });
  return { elFrames, elRamoFrames, ellaFrames, abrazoFrame };
}

const sets = { noche: crearSets("noche"), paseo: crearSets("paseo"), flores: crearSets("flores") };
window.PERSONAJES = { el: sets.noche.elFrames[0], ella: sets.noche.ellaFrames[0] };

const jesus = lamina(70, 84, p => {
  const piel = "#d8a27c", pelo = "#6b3f23", tunica = "#fffaf0", manto = "#c23b45";
  p(22,6,26,26,pelo); p(19,14,32,30,pelo);
  p(27,11,16,22,piel);
  p(29,18,4,1,"#3a2010"); p(37,18,4,1,"#3a2010");
  p(30,21,2,1,"#3a2010"); p(29,22,1,1,"#3a2010"); p(32,22,1,1,"#3a2010");
  p(38,21,2,1,"#3a2010"); p(37,22,1,1,"#3a2010"); p(40,22,1,1,"#3a2010");
  p(34,23,2,3,"#bd8462"); p(28,25,2,1,"#e98a80"); p(40,25,2,1,"#e98a80");
  p(27,27,16,8,pelo); p(30,35,10,3,pelo); p(30,28,10,3,"#fff"); p(31,31,8,1,"#8c3b3b");
  p(22,39,26,45,tunica); p(18,62,34,22,tunica);
  p(9,40,14,11,tunica); p(47,40,14,11,tunica); p(4,45,8,12,tunica); p(58,45,8,12,tunica);
  p(2,40,6,7,piel); p(62,40,6,7,piel); p(2,37,2,4,piel); p(66,37,2,4,piel);
  for (let i = 0; i < 26; i++) p(22 + i, 39 + i, 8, 2, manto);
  p(44,62,8,22,manto); p(30,38,10,4,piel);
});

// ---------- Escenario ----------
const nube = (x, y, s = 1) => { const c = "#fff";
  R(x, y, 30*s, 9*s, c); R(x+6*s, y-5*s, 14*s, 6*s, c); R(x+18*s, y-2*s, 8*s, 4*s, c); };
function corazon(x, y, s, c = "#ff4f7b") {
  ["0110110","1111111","1111111","0111110","0011100","0001000"].forEach((f, j) =>
    [...f].forEach((v, i) => v === "1" && R(x + i*s, y + j*s, s, s, c)));
}
function gerbera(x, y, c = "#ff4f7b") {
  R(x-1,y-5,3,11,c); R(x-5,y-1,11,3,c); R(x-3,y-3,7,7,c); R(x-1,y-1,3,3,"#4d1a07");
}
function persona(img, x, y, dir = 1, sx = 1, sy = 1) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(dir * sx, sy);
  g.drawImage(img, -10, -37, 20, 39); g.restore();
}
const bloques = [[190,135,48],[330,122,32],[470,140,48],[610,126,64],[790,138,32]];
const flores = [[110,158],[214,120],[346,106],[420,158],[494,125],[642,110],[730,158],[806,122],[900,158]]
  .map(([x, y]) => ({ x, y, ok: false }));

// ---------- Estado ----------
let escena = "inicio", t = 0, camX = 0, antes = 0, visible = false, juntadas = 0, fade = 0;
let coyote = 0, jumpBuffer = 0, squash = 1;
const yo = { x: 30, y: SUELO, vy: 0, piso: true, dir: 1, anda: 0 };
const teclas = { izq: false, der: false, salto: false };

function pasar(nueva) {
  escena = nueva; t = 0; fade = 0.35;
  $("comenzar").hidden = nueva !== "inicio";
  $("comenzar").textContent = "Comenzar";
  $("saltar").hidden = !["peru","uruguay","mapa"].includes(nueva);
  $("mandos").style.visibility = nueva === "jugar" ? "visible" : "hidden";
  if (nueva === "jugar") {
    Object.assign(yo, { x: 30, y: SUELO, vy: 0, piso: true, dir: 1, anda: 0 });
    flores.forEach(f => f.ok = false); juntadas = 0; camX = 0; coyote = 0; jumpBuffer = 0; squash = 1;
  }
}
let dicho = "";
function decir(txt) { if (txt !== dicho) { dicho = txt; $("dialogo").textContent = txt; } $("dialogo").hidden = !txt; }

// ---------- Escenas ----------
function vueloVentana(pais) {
  const esPeru = pais === "peru";
  R(0,0,W,H,"#d9d3df"); for (let i = 0; i < W; i += 40) R(i,0,2,H,"#c4bdcc");
  g.save(); g.beginPath(); g.roundRect(78,34,104,108,34); g.clip();
  const sube = lim(t / 5) * 28;
  R(78,34,104,108,"#79c5f2");
  if (esPeru) {
    for (const [x, a, c] of [[66,56,"#7b6a8f"],[104,78,"#5f7d55"],[140,50,"#8a7a9b"]]) {
      for (let i = 0; i < a; i++) R(x + 30 - i*.6, 142 - a + i + sube, Math.max(2, i*1.2), 1, i < 9 && a < 70 ? "#fff" : c);
    }
  } else {
    R(78,118+sube,104,40,"#3f86b5"); R(78,108+sube,60,14,"#e8cf8e"); R(84,100+sube,40,10,"#6fa35a");
    R(126,74+sube,8,36,"#fff"); R(126,86+sube,8,6,"#d64550"); R(124,68+sube,12,7,"#ffd94d");
  }
  R(152,44,16,16,"#ffd94d");
  for (let i = 0; i < 4; i++) nube(200 - ((t*38 + i*47) % 170), 48 + (i*31) % 76, i % 2 ? 1 : .7);
  g.restore();
  g.strokeStyle = "#8d849b"; g.lineWidth = 5; g.beginPath(); g.roundRect(78,34,104,108,34); g.stroke();
  R(0,150,W,50,"#5b4a78"); R(12,112,30,60,"#4a3a66");
  const vaiven = Math.sin(t*3) * 1.5;
  const sprite = esPeru ? sets.paseo.ellaFrames[0] : sets.paseo.elFrames[0];
  persona(sprite, 46, 176 + vaiven, 1, 2.6, 2.6);
  R(0,178,W,22,"#4a3a66");
  corazon(150, 156 + Math.sin(t*4)*3, 3);
}

function mapa() {
  R(0,0,W,H,"#2f6f9f");
  for (let i = 0; i < 40; i++) R((i*53 + t*6) % W, (i*37) % H, 4, 1, "#5b97c4");
  [[34,34,70,20],[24,52,104,30],[40,82,116,28],[62,110,78,24],[70,134,50,24],[78,158,26,26]]
    .forEach(([x,y,w,h]) => R(x,y,w,h,"#7fae62"));
  const a = [42,80], b = [112,152], meta = [146,94], k = lim(t / 4.2);
  [[a,"PERÚ",-12,-14],[b,"URUGUAY",-20,14]].forEach(([p, n, dx, dy]) => {
    R(p[0]-3,p[1]-3,6,6,"#fff"); g.font = "bold 10px monospace"; g.fillStyle = "#fff"; g.fillText(n, p[0]+dx, p[1]+dy);
    for (let i = 0; i < k; i += .07) R(p[0] + (meta[0]-p[0])*i, p[1] + (meta[1]-p[1])*i - Math.sin(i*Math.PI)*24, 2, 2, "#ffd94d");
    const x = p[0] + (meta[0]-p[0])*k, y = p[1] + (meta[1]-p[1])*k - Math.sin(k*Math.PI)*24;
    R(x-7,y-2,14,4,"#fff"); R(x-2,y-8,4,16,"#e8e4ee"); R(x-8,y-5,3,4,"#ff4f7b"); R(x+5,y-1,2,2,"#2f6f9f");
  });
  corazon(meta[0]-10, meta[1]-9, k >= 1 ? 3 : 2);
}

function mundo(camY = 0) {
  const luz = lim(-camY / 220);
  const cielo = g.createLinearGradient(0,0,0,H);
  cielo.addColorStop(0, luz > .5 ? "#8ed0ff" : "#63b8ee"); cielo.addColorStop(1, luz > .5 ? "#fff1c7" : "#cdeeff");
  g.fillStyle = cielo; g.fillRect(0,0,W,H);
  g.save(); g.translate(0, -Math.round(camY));
  for (let i = 0; i < 8; i++) nube((i*90 - camX*.3 + 700) % 720 - 60, 24 + (i*29) % 50);
  for (let i = 0; i < 14; i++) {
    const x = i*110 - camX*.5;
    for (let j = 0; j < 30; j++) R(x - j*2, 140 + j, j*4 + 8, 1, "#9fd08a");
    const p = i*130 + 60 - camX*.8;
    R(p,112,5,58,"#8a5a35");
    R(p-15,108,35,5,"#2f7d45"); R(p-9,102,23,6,"#3a9555"); R(p-18,113,9,5,"#2f7d45"); R(p+14,113,9,5,"#2f7d45");
  }
  g.translate(-Math.round(camX), 0);
  R(camX-2,SUELO,W+4,30,"#8a5a35"); R(camX-2,SUELO,W+4,6,"#5cb85c");
  for (let x = Math.floor(camX/16)*16; x < camX + W + 16; x += 16) { R(x,SUELO+6,1,24,"#6e4527"); R(x,SUELO+18,16,1,"#6e4527"); }
  for (const [x, y, w] of bloques) {
    R(x,y,w,12,"#d9822b"); R(x,y,w,2,"#ffc46b");
    for (let i = 0; i < w; i += 16) R(x+i,y,1,12,"#7a4316");
  }
  for (const f of flores) if (!f.ok) gerbera(f.x, f.y + Math.sin(t*4 + f.x)*2);
  R(META+24,100,3,70,"#eee"); R(META+27,100,22,16,"#ff4f7b"); corazon(META+31,103,2,"#fff");
  g.restore();
}

function mover(dt) {
  const dir = (teclas.der ? 1 : 0) - (teclas.izq ? 1 : 0);
  if (dir) yo.dir = dir;
  yo.x = Math.max(12, Math.min(META - 22, yo.x + dir * 75 * dt));
  yo.anda = dir ? yo.anda + dt * 9 : 0;

  coyote = yo.piso ? 0.09 : Math.max(0, coyote - dt);
  jumpBuffer = teclas.salto ? 0.1 : Math.max(0, jumpBuffer - dt);
  if (jumpBuffer > 0 && coyote > 0) {
    yo.vy = -225; yo.piso = false; coyote = 0; jumpBuffer = 0; squash = 1.15;
    sonar(440, 0.07, "sine", 0.04);
  }

  const yAntes = yo.y, eraPiso = yo.piso;
  yo.vy += 560 * dt; yo.y += yo.vy * dt; yo.piso = false;
  for (const [x, y, w] of bloques)
    if (yo.vy >= 0 && yo.x > x - 6 && yo.x < x + w + 6 && yAntes <= y + .5 && yo.y >= y) { yo.y = y; yo.vy = 0; yo.piso = true; }
  if (yo.y >= SUELO) { yo.y = SUELO; yo.vy = 0; yo.piso = true; }
  if (!eraPiso && yo.piso) squash = 0.85;
  squash += (1 - squash) * Math.min(1, dt * 14);

  for (const f of flores)
    if (!f.ok && Math.abs(f.x - yo.x) < 12 && f.y > yo.y - 42 && f.y < yo.y + 4) {
      f.ok = true; juntadas++; sonar(660 + juntadas * 35, 0.08, "triangle", 0.05);
    }
  camX = Math.max(0, Math.min(META + 70 - W, yo.x - 80));
}
const cerca = () => yo.x > META - 50 && yo.piso;

function cuadro(dt) {
  t += dt;
  const setActual = juntadas === flores.length ? sets.flores : sets.noche;
  if (escena === "inicio") {
    mundo();
    persona(sets.paseo.ellaFrames[0], 55, SUELO, 1, 1.6, 1.6);
    persona(sets.paseo.elRamoFrames[0], 145, SUELO, -1, 1.6, 1.6);
    corazon(89, 112 + Math.sin(t*3)*4, 3); decir("Nuestro viaje");
  } else if (escena === "peru") {
    vueloVentana("peru"); decir("Ella, saliendo de Perú: «¡Ya voy, pe causa!»");
    if (t > 5) pasar("uruguay");
  } else if (escena === "uruguay") {
    vueloVentana("uruguay"); decir("Yo, saliendo de Uruguay: «Che, sha falta poquito para verte»");
    if (t > 5) pasar("mapa");
  } else if (escena === "mapa") {
    mapa(); decir("Dos aviones, un mismo destino");
    if (t > 5.5) pasar("jugar");
  } else if (escena === "jugar") {
    mover(dt); mundo();
    const paso = !yo.piso ? 1 : yo.anda ? 1 + (Math.floor(yo.anda) % 2) : 0;
    const espera = Math.sin(t * 2.5) * 1;
    persona(setActual.elRamoFrames[0], META - camX, SUELO + espera, -1);
    persona(setActual.ellaFrames[paso], yo.x - camX, yo.y, yo.dir, 2 - squash, squash);
    gerbera(12, 190, "#ffd94d"); g.font = "bold 10px monospace"; g.fillStyle = "#fff"; g.fillText(`${juntadas}/${flores.length}`, 21, 194);
    if (cerca()) { corazon(META - camX - 7, 112 + Math.sin(t*6)*3, 2); decir("¡Te traje gerberas! Apretá ♥ para abrazarme"); }
    else decir(t < 4 ? "Caminá hasta encontrarme" : "");
    $("accion").classList.toggle("lista", cerca());
  } else if (escena === "abrazo") {
    mundo();
    const k = lim(t / 1.1);
    if (k < 1) {
      const paso = 1 + (Math.floor(t*9) % 2);
      persona(setActual.ellaFrames[paso], yo.x - camX + (META - 12 - yo.x) * k, SUELO, 1);
      persona(setActual.elRamoFrames[paso], META - camX - 2 * k, SUELO, -1);
    } else {
      const x = META - 7 - camX;
      const respira = t < 2 ? Math.abs(Math.sin(t*6))*3 : Math.sin(t*2.4)*1.2;
      g.drawImage(setActual.abrazoFrame, Math.round(x - 20*1.3), SUELO - Math.round(37*1.3) - respira, 40*1.3, 39*1.3);
      for (let i = 0; i < 9; i++) {
        const q = ((t - 1.1)*.55 + i/9) % 1;
        if (t - 1.1 > i*.12) corazon(x - 4 + Math.sin(i*2.4 + q*3)*38, 120 - q*90, i % 3 ? 1 : 2);
      }
      decir(juntadas === flores.length ? "Por fin juntos — con el ramo completo" : "Por fin juntos");
    }
    if (t > 4.5) pasar("cielo");
  } else {
    const k = lim(t / 3.5), camY = -230 * (k*k*(3 - 2*k));
    mundo(camY);
    g.drawImage(setActual.abrazoFrame, Math.round(META - 7 - camX - 26), Math.round(SUELO - 48 - camY), 52, 51);
    const jy = -200 - camY;
    g.save(); g.translate(100, jy + 80); g.rotate(t * .12);
    g.fillStyle = "rgba(255,226,120,.4)";
    for (let i = 0; i < 14; i++) { g.rotate(Math.PI/7); g.beginPath(); g.moveTo(0,0); g.lineTo(150,-13); g.lineTo(150,13); g.fill(); }
    g.restore();
    const flota = Math.sin(t*1.8) * 3;
    g.strokeStyle = "#ffcf3f"; g.lineWidth = 3; g.beginPath(); g.ellipse(100, jy + 38 + flota, 26, 7, 0, 0, Math.PI*2); g.stroke();
    g.drawImage(jesus, 65, Math.round(jy + 36 + flota));
    for (const [x, y, s] of [[2,112,2],[62,122,2.4],[134,112,2]]) nube(x + Math.sin(t + x)*3, jy + y, s);
    if (k >= 1) for (let i = 0; i < 6; i++) { const q = (t*.3 + i/6) % 1; corazon(16 + (i*67) % 165, jy + 120 - q*110, 1, "#ff4f7b"); }
    decir(k < .8 ? "" : "Jesús sonríe feliz por nosotros dos");
    if (t > 6) pasar("inicio");
  }
  if (fade > 0) {
    fade = Math.max(0, fade - dt);
    R(0, 0, W, H, `rgba(25,16,32,${lim(fade / 0.35) * 0.45})`);
  }
}

function bucle(ms) {
  if (!visible) return;
  const dt = Math.min(.05, (ms - antes) / 1000 || 0); antes = ms;
  cuadro(dt);
  requestAnimationFrame(bucle);
}
new IntersectionObserver(([e]) => {
  const era = visible; visible = e.isIntersecting;
  if (visible && !era) requestAnimationFrame(ms => { antes = ms; bucle(ms); });
}, { threshold: .25 }).observe(cv);

function accionar() {
  if (escena === "jugar" && cerca()) {
    sonar(587, 0.14, "triangle", 0.05);
    pasar("abrazo"); teclas.izq = teclas.der = teclas.salto = false;
  }
}
$("comenzar").onclick = () => pasar("peru");
$("saltar").onclick = () => pasar("jugar");
$("accion").onclick = accionar;
for (const [id, k] of [["izq","izq"],["der","der"],["brinco","salto"]]) {
  const b = $(id);
  b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); teclas[k] = true; };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => teclas[k] = false;
  b.oncontextmenu = e => e.preventDefault();
}
const mapaTeclas = { ArrowLeft: "izq", ArrowRight: "der", ArrowUp: "salto", " ": "salto" };
addEventListener("keydown", e => {
  if (!visible || escena !== "jugar") return;
  if (mapaTeclas[e.key]) { e.preventDefault(); teclas[mapaTeclas[e.key]] = true; }
  if (e.key === "Enter" || e.key.toLowerCase() === "x") { e.preventDefault(); accionar(); }
});
addEventListener("keyup", e => { if (mapaTeclas[e.key]) teclas[mapaTeclas[e.key]] = false; });
addEventListener("blur", () => teclas.izq = teclas.der = teclas.salto = false);
pasar("inicio");
})();
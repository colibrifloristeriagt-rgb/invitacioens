'use strict';

/* ---------- CONFIGURACIÓN ----------
   Número que recibe las confirmaciones: código de país + número, solo dígitos.
   Ejemplo: '50255551234'. Vacío = el invitado elige el contacto en WhatsApp. */
const WHATSAPP = '';
const FIESTA = new Date('2027-01-03T15:00:00-06:00');

const $ = (s) => document.querySelector(s);
const azar = (a, b) => a + Math.random() * (b - a);
const elegir = (l) => l[Math.floor(Math.random() * l.length)];
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Pétalos, luciérnagas y confeti ---------- */
const lienzo = $('#magia');
const ctx = lienzo.getContext('2d');
let ancho, alto, animo = 'nada', cosas = [], cuadro = 0, anterior = 0;

function medir() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  ancho = innerWidth; alto = innerHeight;
  lienzo.width = ancho * dpr; lienzo.height = alto * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', medir);
medir();

function crear(tipo, x, y, fuerza) {
  const ang = azar(0, Math.PI * 2);
  cosas.push({
    tipo, x, y, giro: ang, edad: 0, vida: fuerza ? azar(1.5, 3) : azar(7, 11),
    vx: fuerza ? Math.cos(ang) * azar(50, fuerza) : azar(-15, 25),
    vy: fuerza ? Math.sin(ang) * azar(50, fuerza) - 90 : (tipo === 'luces' ? azar(-25, 8) : azar(30, 60)),
    t: tipo === 'luces' ? azar(2, 4) : azar(6, 11),
    color: tipo === 'petalos' ? elegir(['#ffd9e2', '#ff9db5', '#e8557a'])
      : tipo === 'luces' ? '#fff0a0' : elegir(['#f3bd3e', '#e2557a', '#8cc152', '#fff6de', '#4db6a4'])
  });
}
function estallar(tipo, x, y, n = 45, fuerza = 330) {
  if (calma) return;
  for (let i = 0; i < n; i++) crear(tipo, x, y, fuerza);
  animar();
}
function pintar(ahora) {
  const dt = Math.min((ahora - anterior) / 1000, 0.05);
  anterior = ahora;
  if (animo !== 'nada' && cosas.length < 40 && Math.random() < dt * 4) {
    const tipo = animo === 'ambos' ? elegir(['petalos', 'luces']) : animo;
    crear(tipo, azar(0, ancho), tipo === 'luces' ? azar(alto * 0.2, alto) : -15);
  }
  ctx.clearRect(0, 0, ancho, alto);
  cosas = cosas.filter((c) => (c.edad += dt) < c.vida && c.y < alto + 30);
  for (const c of cosas) {
    if (c.vida < 4) { c.vx *= 1 - dt; c.vy += (c.tipo === 'luces' ? 0 : 130) * dt; }
    c.x += (c.vx + Math.sin(c.edad * 2 + c.giro) * 18) * dt;
    c.y += c.vy * dt;
    const alfa = Math.min(1, c.edad * 4, (c.vida - c.edad) * 1.5);
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.fillStyle = c.color;
    if (c.tipo === 'luces') {
      ctx.globalAlpha = alfa * (0.55 + 0.45 * Math.sin(c.edad * 4 + c.giro));
      ctx.beginPath(); ctx.arc(0, 0, c.t, 0, 7); ctx.fill();
      ctx.globalAlpha *= 0.25;
      ctx.beginPath(); ctx.arc(0, 0, c.t * 3.5, 0, 7); ctx.fill();
    } else {
      ctx.globalAlpha = alfa;
      ctx.rotate(c.giro + c.edad * 1.5);
      if (c.tipo === 'petalos') { ctx.beginPath(); ctx.ellipse(0, 0, c.t, c.t * 0.55, 0, 0, 7); ctx.fill(); }
      else ctx.fillRect(-c.t / 2, -c.t / 3, c.t, c.t * 0.65);
    }
    ctx.restore();
  }
  cuadro = cosas.length || animo !== 'nada' ? requestAnimationFrame(pintar) : 0;
}
function animar() {
  if (calma || cuadro) return;
  anterior = performance.now();
  cuadro = requestAnimationFrame(pintar);
}
const vigia = new IntersectionObserver((es) => {
  for (const e of es) if (e.isIntersecting) { animo = e.target.dataset.animo; animar(); }
}, { rootMargin: '-50% 0px -50% 0px' });
document.querySelectorAll('[data-animo]').forEach((s) => vigia.observe(s));

/* ---------- Música: cajita musical con «Cumpleaños feliz» ---------- */
const MELODIA = [
  [67, .75], [67, .25], [69, 1], [67, 1], [72, 1], [71, 2],
  [67, .75], [67, .25], [69, 1], [67, 1], [74, 1], [72, 2],
  [67, .75], [67, .25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2],
  [77, .75], [77, .25], [76, 1], [72, 1], [74, 1], [72, 3]
];
/* La melodía se genera como archivo WAV y suena en un <audio>: en iPhone, el audio
   web directo se queda mudo cuando el interruptor lateral está en silencio. */
function crearMelodia() {
  const hz = 22050, pulso = 0.48;
  const total = MELODIA.reduce((s, [, d]) => s + d, 0) * pulso + 1.5;
  const onda = new Float32Array(Math.ceil(total * hz));
  let inicio = 0;
  for (const [midi, d] of MELODIA) {
    const w = 2 * Math.PI * 440 * 2 ** ((midi + 12 - 69) / 12) / hz;
    const desde = Math.round(inicio * hz);
    const n = Math.min(Math.round((d * pulso + 0.9) * hz), onda.length - desde);
    for (let i = 0; i < n; i++) {
      const vol = Math.min(1, i / 90) * Math.exp(-4 * i / hz) * Math.min(1, (n - i) / 400);
      onda[desde + i] += vol * (Math.sin(w * i) + Math.sin(3 * w * i) / 6) * 0.3;
    }
    inicio += d * pulso;
  }
  const v = new DataView(new ArrayBuffer(44 + onda.length * 2));
  const txt = (p, s) => { for (let i = 0; i < s.length; i++) v.setUint8(p + i, s.charCodeAt(i)); };
  txt(0, 'RIFF'); v.setUint32(4, 36 + onda.length * 2, true); txt(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, hz, true); v.setUint32(28, hz * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  txt(36, 'data'); v.setUint32(40, onda.length * 2, true);
  onda.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true));
  return URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }));
}
const cancion = new Audio(crearMelodia());
cancion.loop = true;
cancion.preload = 'auto';

let audio, suena = false;
function nota(midi, dur, vol) {
  if (!audio) return;
  const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
  o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.5);
  o.connect(g).connect(audio.destination);
  o.start(t); o.stop(t + dur + 0.6);
}
function marcarMusica(si) {
  suena = si;
  $('#musica').setAttribute('aria-pressed', si);
}
/* Debe llamarse directamente desde un toque: iPhone lo exige para permitir sonido. */
function musica(encender) {
  marcarMusica(encender);
  if (!encender) { cancion.pause(); return; }
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  const p = cancion.play();
  if (p) p.catch(() => { if (cancion.paused) marcarMusica(false); });
  const Contexto = window.AudioContext || window.webkitAudioContext;
  if (!Contexto) return;
  if (!audio) audio = new Contexto();
  if (audio.state !== 'running') audio.resume().catch(() => {});
}
const efecto = (n) => { if (suena) nota(n, 0.3, 0.1); };
$('#musica').onclick = () => musica(!suena);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancion.pause();
  else if (suena) cancion.play().catch(() => marcarMusica(false));
});

/* ---------- Portada (?para=Familia López la personaliza) ---------- */
const para = new URLSearchParams(location.search).get('para')?.trim().slice(0, 60);
if (para) { $('#para').textContent = `Una sorpresa para ${para}`; $('#nombre').value = para; }
$('#contenido').inert = true;
document.body.classList.add('cerrada');
$('#abrir').onclick = () => {
  $('#abrir').disabled = true;
  $('#portada').classList.add('abriendo');
  $('#contenido').inert = false;
  document.body.classList.remove('cerrada');
  musica(true);
  estallar('petalos', ancho * 0.3, alto / 2, 45, 420);
  estallar('luces', ancho * 0.7, alto / 2, 45, 420);
  setTimeout(() => $('#portada').remove(), calma ? 0 : 1600);
};

/* ---------- Princesas y tortuguita ---------- */
const FRASES = {
  petalos: ['¡Las flores más valientes florecen hoy!', '¡Prepárate para la aventura!', '¡Te espero en mi fiesta!'],
  luces: ['¡Hoy brillamos juntas!', '¡Vamos a bailar toda la tarde!', '¡Ven a celebrar conmigo!']
};
function saltar(el) { el.classList.remove('salta'); void el.offsetWidth; el.classList.add('salta'); }
document.querySelectorAll('.personaje').forEach((b) => {
  let i = 0;
  b.onclick = () => {
    const r = b.getBoundingClientRect(), tipo = b.dataset.magia;
    saltar(b);
    estallar(tipo, r.left + r.width * 0.7, r.top + r.height * 0.35, 60, 400);
    b.parentElement.querySelector('.frase').textContent = FRASES[tipo][i++ % 3];
    [72, 76, 79].forEach((n, k) => setTimeout(() => efecto(n), k * 90));
  };
});
let saltos = 0;
$('#tortuga').onclick = () => {
  saltar($('#tortuga'));
  $('#tortuga-voz').textContent = ['¡Hola!', '¡Qué divertido!', '¡Otra vez!', '¡Nos vemos en la fiesta!'][saltos++ % 4];
  efecto(60); setTimeout(() => efecto(67), 120);
};

/* ---------- Cuenta regresiva ---------- */
function contar() {
  const seg = Math.floor((FIESTA - Date.now()) / 1000);
  if (seg <= 0) {
    $('#faroles').hidden = true;
    $('#titulo-cuenta').textContent = seg > -6 * 3600 ? '¡Hoy es la fiesta!' : '¡Gracias por celebrar con nosotras!';
    clearInterval(reloj);
    return;
  }
  $('#d').textContent = Math.floor(seg / 86400);
  $('#h').textContent = Math.floor(seg / 3600) % 24;
  $('#m').textContent = Math.floor(seg / 60) % 60;
  $('#s').textContent = seg % 60;
}
const reloj = setInterval(contar, 1000);
contar();

$('#copiar').onclick = async () => {
  const texto = $('#direccion').innerText.replace(/\s*\n\s*/g, ', ');
  try { await navigator.clipboard.writeText(texto); $('#copiar').textContent = '¡Copiada!'; }
  catch { getSelection().selectAllChildren($('#direccion')); $('#copiar').textContent = 'Selecciona y copia'; }
  setTimeout(() => { $('#copiar').textContent = 'Copiar dirección'; }, 2500);
};

/* ---------- Juego ---------- */
const campo = $('#campo'), jugar = $('#jugar');
let puntos = 0, lanzador;
function lanzar() {
  if (campo.querySelectorAll('.luz').length > 7) return;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'luz';
  const [icono, nombre] = elegir([['🏮', 'Farol'], ['🌸', 'Flor'], ['✨', 'Luciérnaga'], ['🪷', 'Nenúfar']]);
  b.textContent = icono;
  b.setAttribute('aria-label', nombre);
  b.style.left = azar(3, 78) + '%';
  b.style.setProperty('--x', azar(-35, 35) + 'px');
  b.style.animationDuration = azar(4.5, 7) + 's';
  b.onanimationend = () => b.remove();
  b.onclick = () => {
    const r = b.getBoundingClientRect();
    estallar('confeti', r.left + 36, r.top + 36, 14, 180);
    b.remove();
    efecto(72 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][puntos]);
    puntos++;
    $('#marcador').textContent = `Llevas ${puntos} de 10`;
    if (puntos === 10) ganar();
  };
  campo.append(b);
}
function ganar() {
  clearInterval(lanzador);
  campo.querySelectorAll('.luz').forEach((l) => l.remove());
  $('#marcador').textContent = '¡Lo lograste! Las princesas te esperan en la fiesta.';
  jugar.textContent = 'Jugar otra vez';
  jugar.hidden = false;
  const r = campo.getBoundingClientRect();
  estallar('confeti', r.left + r.width / 2, r.top + r.height / 2, 130, 520);
}
jugar.onclick = () => {
  puntos = 0;
  jugar.hidden = true;
  $('#marcador').textContent = 'Llevas 0 de 10';
  clearInterval(lanzador);
  lanzar();
  lanzador = setInterval(lanzar, 750);
};

/* ---------- Confirmación ---------- */
const formulario = $('#formulario');
if (!WHATSAPP) $('#ayuda').textContent = 'Se abrirá WhatsApp para que elijas a quien te invitó.';
formulario.onchange = () => {
  const va = formulario.asiste.value === 'si';
  $('#grupo-personas').hidden = !va;
  $('#personas').disabled = !va;
};
formulario.onsubmit = (e) => {
  e.preventDefault();
  const nombre = $('#nombre').value.trim();
  if (!nombre) { $('#nombre').value = ''; formulario.reportValidity(); return; }
  const va = formulario.asiste.value === 'si';
  const n = Number($('#personas').value);
  const texto = va
    ? `¡Hola! Soy ${nombre}. Confirmo que voy a la fiesta de Victoria y Nathalie el domingo 3 de enero a las 3 de la tarde. ${n === 1 ? 'Va 1 persona' : `Vamos ${n} personas`}. 👑`
    : `¡Hola! Soy ${nombre}. No podré ir a la fiesta de Victoria y Nathalie, pero les deseo un feliz cumpleaños. 💛`;
  if (va) estallar('confeti', ancho / 2, alto / 2, 90, 450);
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
};

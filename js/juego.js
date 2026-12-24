// Las Siete Plumas: a hidden listen-and-repeat game. Loaded only when someone finds it.
// Nobody loses: after a wrong note the same melody is offered again.
const base = new URL('../', import.meta.url).href;

// Traditional ray colors, with a pentatonic scale so any order sounds good.
const FEATHERS = [
  ['Miguel', 'azul', '#9cc0ff', 261.63],
  ['Jofiel', 'dorado', '#ffdc80', 293.66],
  ['Chamuel', 'rosa', '#ffb0cf', 329.63],
  ['Gabriel', 'blanco', '#ffffff', 392],
  ['Rafael', 'verde', '#9fe6b8', 440],
  ['Uriel', 'rubí', '#ff9c85', 523.25],
  ['Zadquiel', 'violeta', '#cda4ff', 587.33],
];
const ROUNDS = FEATHERS.length;

const css = document.createElement('link');
css.rel = 'stylesheet';
css.href = `${base}css/juego.css${new URL(import.meta.url).search}`;
const styled = new Promise((resolve) => { css.onload = css.onerror = resolve; });
document.head.append(css);

const dialog = document.createElement('dialog');
dialog.className = 'juego';
dialog.setAttribute('aria-labelledby', 'juego-titulo');
dialog.innerHTML = `
<div class="juego-caja">
<button class="juego-cerrar" type="button" aria-label="Cerrar el juego"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
<div class="juego-texto"><h2 id="juego-titulo">Las Siete Plumas</h2>
<p>Escucha la melodía y repítela. Cada ronda despierta una pluma más.</p></div>
<div class="abanico" role="group" aria-label="Plumas">${FEATHERS.map(([name, color, hex], i) => `<button class="p7" type="button" style="--c:${hex};--a:${(i - 3) * 25}deg;--n:${i}" aria-label="${i + 1}, ${name}, ${color}"><svg viewBox="0 0 100 260" aria-hidden="true"><path class="cuerpo" d="M54 3C80 22 97 70 93 116L74 128L91 130C89 152 85 168 78 182L62 188L73 193C66 206 58 214 50 218C41 214 32 205 26 192L36 184L22 182C12 160 6 134 8 106L27 104L9 94C12 56 28 18 54 3Z"/><path class="nervio" d="M53 22C49 90 49 160 50 258M51 66L74 40M50 94L84 64M50 122L82 96M50 150L78 146M50 178L70 166M51 72L32 50M50 100L20 78M50 128L20 118M50 156L22 142M50 184L32 170"/></svg><b>${i + 1}</b></button>`).join('')}
<div class="cuenco"><i></i><i></i><i></i><p><b class="ronda">7</b><span class="ronda-texto">plumas</span></p></div></div>
<div class="juego-pie"><p class="juego-aviso" role="status">Toca las plumas para probar su sonido.</p>
<div class="acts"><button class="btn jugar" type="button" autofocus>Comenzar</button><button class="btn alt sonido" type="button" aria-pressed="true">Sonido: sí</button><a class="btn alt premio" href="${base}angelologia" hidden>Conocer la Angelología</a></div></div>
</div>`;
document.body.append(dialog);

const $ = (selector) => dialog.querySelector(selector);
const feathers = [...dialog.querySelectorAll('.p7')];
const fan = $('.abanico');
const status = $('.juego-aviso');
const main = $('.jugar');
const mute = $('.sonido');
const prize = $('.premio');
const mood = (name) => { dialog.dataset.estado = name; };

let audio;
let sound = true;
let melody = [];
let step = 0;
let run = 0; // each new playback cancels the one before

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

// A singing bowl: a low note plus two soft, uneven overtones that fade slowly.
const ring = (note, volume = 1) => {
  if (!sound) return;
  try {
    audio ??= new (window.AudioContext ?? window.webkitAudioContext)();
    audio.resume();
    const now = audio.currentTime;
    for (const [ratio, level, length] of [[1, 0.16, 2.6], [2.71, 0.05, 1.5], [5.18, 0.018, 0.7]]) {
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      tone.frequency.value = FEATHERS[note][3] * ratio;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(level * volume, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
      tone.connect(gain).connect(audio.destination);
      tone.start(now);
      tone.stop(now + length);
    }
  } catch { /* without sound the lights still show the melody */ }
};

const glow = (note, ms = 520) => {
  const feather = feathers[note];
  clearTimeout(feather.timer);
  feather.classList.add('brilla');
  feather.timer = setTimeout(() => feather.classList.remove('brilla'), ms);
};

const showRound = (big, small) => {
  $('.ronda').textContent = big;
  $('.ronda-texto').textContent = small;
};

const listen = async (intro) => {
  const id = ++run;
  mood('escucha');
  step = 0;
  main.textContent = 'Escuchar otra vez';
  fan.setAttribute('aria-busy', 'true');
  showRound(melody.length, `de ${ROUNDS}`);
  // The names help those who cannot see the lights; on screen they would give the melody away.
  const names = document.createElement('span');
  names.className = 'sr';
  names.textContent = ` ${melody.map((note) => FEATHERS[note][0]).join(', ')}.`;
  status.replaceChildren(intro, names);
  await wait(900);
  for (const note of melody) {
    if (id !== run) return;
    ring(note);
    glow(note);
    await wait(760);
  }
  if (id !== run) return;
  fan.removeAttribute('aria-busy');
  mood('repite');
  status.textContent = melody.length === 1 ? 'Tu turno: toca esa pluma.' : `Tu turno: repite las ${melody.length} notas.`;
};

const grow = () => {
  let next;
  do next = Math.floor(Math.random() * ROUNDS); while (next === melody.at(-1));
  melody.push(next);
};

const start = () => {
  melody = [];
  prize.hidden = true;
  feathers.forEach((feather) => feather.classList.remove('despierta'));
  grow();
  listen('Ronda 1. Escucha…');
};

const win = async () => {
  const id = ++run;
  mood('gana');
  showRound(ROUNDS, 'despiertas');
  main.textContent = 'Jugar otra vez';
  prize.hidden = false;
  status.textContent = 'Las siete plumas vibran contigo. Gracias por detenerte un momento a escuchar.';
  await wait(500);
  for (let note = 0; note < ROUNDS; note++) {
    if (id !== run) return;
    ring(note, 0.7);
    glow(note, 1500);
    await wait(170);
  }
};

const touch = async (note) => {
  const state = dialog.dataset.estado;
  if (state === 'escucha' || state === 'pausa') return;
  ring(note);
  glow(note, 380);
  if (state !== 'repite') return;
  const id = run;
  if (note !== melody[step]) {
    mood('pausa');
    status.textContent = 'Respira. Vamos a escucharla otra vez.';
    await wait(1700);
    if (id === run) listen('Escucha…');
    return;
  }
  if (++step < melody.length) return;
  mood('pausa');
  feathers[melody.length - 1].classList.add('despierta');
  if (melody.length === ROUNDS) {
    await wait(700);
    if (id === run) win();
    return;
  }
  status.textContent = 'Muy bien. Una pluma más despierta.';
  await wait(1300);
  if (id !== run) return;
  grow();
  listen(`Ronda ${melody.length}. Escucha…`);
};

const reset = () => {
  run++;
  melody = [];
  mood('libre');
  fan.removeAttribute('aria-busy');
  feathers.forEach((feather) => feather.classList.remove('despierta', 'brilla'));
  prize.hidden = true;
  main.textContent = 'Comenzar';
  showRound(ROUNDS, 'plumas');
  status.textContent = 'Toca las plumas para probar su sonido.';
};

feathers.forEach((feather, note) => feather.addEventListener('click', () => touch(note)));
main.addEventListener('click', () => {
  const state = dialog.dataset.estado;
  if (state === 'libre' || state === 'gana') start();
  else listen('Escucha…');
});
mute.addEventListener('click', () => {
  sound = !sound;
  mute.setAttribute('aria-pressed', sound);
  mute.textContent = `Sonido: ${sound ? 'sí' : 'no'}`;
  if (!sound) audio?.suspend();
});
$('.juego-cerrar').addEventListener('click', () => dialog.close());
dialog.addEventListener('keydown', (event) => {
  const note = Number(event.key) - 1;
  if (feathers[note] && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) touch(note);
});
dialog.addEventListener('close', () => {
  // So the same link works again
  if (location.hash === '#siete-plumas') history.replaceState(null, '', location.pathname + location.search);
  reset();
  audio?.suspend();
});

export const open = async () => {
  await styled;
  if (dialog.open) return;
  reset();
  dialog.showModal();
};

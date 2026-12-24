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

// The card at the end: one message per archangel, in the order of the feathers.
// Title, then the text in two short lines. Change the words here.
const MESSAGES = [
  ['Confía en Tu Fuerza', 'Hoy puedes dar un paso', 'con calma.'],
  ['Mira con Ojos Nuevos', 'También hay belleza', 'en lo sencillo.'],
  ['Trátate con Cariño', 'El amor también', 'empieza en ti.'],
  ['Escucha Tu Voz', 'Di con suavidad', 'lo que es verdad para ti.'],
  ['Respira y Descansa', 'Cuidarte también', 'es avanzar.'],
  ['Vuelve a Tu Centro', 'La paz cabe en', 'un momento de silencio.'],
  ['Suelta lo que Pesa', 'Cada día permite', 'empezar de nuevo.'],
];
const LINK = `${base}#siete-plumas`;
const INHALE = 3000;
const EXHALE = 4000;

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
<div class="cuenco"><i></i><i></i><i></i><p class="cuenta"><b class="ronda">7</b><span class="ronda-texto">plumas</span></p><p class="nombre" aria-hidden="true"></p></div></div>
<img class="tarjeta" width="1080" height="1350" alt="" hidden>
<div class="juego-pie"><p class="juego-aviso" role="status">Toca las plumas para probar su sonido.</p>
<div class="acts"><a class="btn compartir" target="_blank" rel="noopener" hidden>Enviar por WhatsApp<span class="sr"> (se abre en otra pestaña)</span></a><a class="btn alt guardar" hidden>Guardar tarjeta</a><button class="btn jugar" type="button" autofocus>Comenzar</button><button class="btn alt sonido" type="button" aria-pressed="true">Sonido: sí</button><a class="btn alt premio" href="${base}angelologia" hidden>Conocer la Angelología</a></div></div>
</div>`;
document.body.append(dialog);

const $ = (selector) => dialog.querySelector(selector);
const feathers = [...dialog.querySelectorAll('.p7')];
const fan = $('.abanico');
const status = $('.juego-aviso');
const main = $('.jugar');
const mute = $('.sonido');
const prize = $('.premio');
const card = $('.tarjeta');
const share = $('.compartir');
const save = $('.guardar');
const mood = (name) => { dialog.dataset.estado = name; };

let audio;
let sound = true;
let melody = [];
let step = 0;
let misses = 0; // in this round; from the second on, the next feather is lit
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

// The bowl in the center shows the archangel of the feather that sounds, then the round again.
let naming;
const sayName = (note, ms) => {
  clearTimeout(naming);
  $('.nombre').textContent = FEATHERS[note][0];
  $('.cuenco').classList.add('nombra');
  naming = setTimeout(() => $('.cuenco').classList.remove('nombra'), ms);
};
const hush = () => {
  clearTimeout(naming);
  $('.cuenco').classList.remove('nombra');
};

const showRound = (big, small) => {
  $('.ronda').textContent = big;
  $('.ronda-texto').textContent = small;
};

const hint = () => {
  const next = misses > 1 && dialog.dataset.estado === 'repite' ? melody[step] : -1;
  feathers.forEach((feather, note) => feather.classList.toggle('pista', note === next));
  if (next < 0) return;
  const name = document.createElement('span');
  name.className = 'sr';
  name.textContent = ` ${FEATHERS[next][0]}.`;
  status.replaceChildren('Tu turno: sigue la pluma iluminada.', name);
};

const listen = async (intro) => {
  const id = ++run;
  mood('escucha');
  step = 0;
  hint();
  main.textContent = 'Escuchar otra vez';
  fan.setAttribute('aria-busy', 'true');
  showRound(melody.length, `de ${ROUNDS}`);
  // The whole melody by name, for those who cannot see the lights.
  const names = document.createElement('span');
  names.className = 'sr';
  names.textContent = ` ${melody.map((note) => FEATHERS[note][0]).join(', ')}.`;
  status.replaceChildren(intro, names);
  await wait(900);
  for (const note of melody) {
    if (id !== run) return;
    ring(note);
    glow(note);
    sayName(note, 700);
    await wait(820);
  }
  if (id !== run) return;
  fan.removeAttribute('aria-busy');
  mood('repite');
  status.textContent = melody.length === 1 ? 'Tu turno: toca esa pluma.' : `Tu turno: repite las ${melody.length} notas.`;
  hint();
};

const grow = () => {
  let next;
  do next = Math.floor(Math.random() * ROUNDS); while (next === melody.at(-1));
  melody.push(next);
  misses = 0;
};

// One calm breath between rounds. "Continuar" skips it.
let skip;
const breathe = async (id) => {
  hush();
  mood('inhala');
  main.textContent = 'Continuar';
  const skipped = new Promise((resolve) => { skip = resolve; });
  showRound('Inhala', '');
  status.textContent = 'Una pluma más despierta. Inhala despacio…';
  await Promise.race([wait(INHALE), skipped]);
  if (id !== run || !skip) return;
  mood('exhala');
  showRound('Exhala', '');
  status.textContent = 'Exhala despacio…';
  await Promise.race([wait(EXHALE), skipped]);
};

const picture = (src) => new Promise((resolve) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = base + src;
});

// Each game gives a different archangel until all seven have appeared.
let unseen = [];
const chooseNote = () => {
  if (!unseen.length) unseen = FEATHERS.map((_, note) => note);
  return unseen.splice(Math.floor(Math.random() * unseen.length), 1)[0];
};

let shared; // what the share button sends
const drawCard = async (note) => {
  const [name] = FEATHERS[note];
  const [title, ...lines] = MESSAGES[note];
  const [logo, plumage] = await Promise.all([
    picture('images/logo-blanco.png'),
    picture('images/plumas.webp'),
    document.fonts.load('700 80px Cinzel'),
    document.fonts.load('500 40px Figtree'),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const pen = canvas.getContext('2d');
  pen.fillStyle = '#d9c2ec';
  pen.fillRect(0, 0, 1080, 1350);
  if (plumage) {
    pen.globalAlpha = 0.22;
    const width = 1350 * plumage.width / plumage.height;
    pen.drawImage(plumage, (1080 - width) / 2, 0, width, 1350);
    pen.globalAlpha = 1;
    // Keep the texture but only in lilac, without the photo's warm tint
    pen.globalCompositeOperation = 'color';
    pen.fillRect(0, 0, 1080, 1350);
    pen.globalCompositeOperation = 'source-over';
  }
  const [body, veins] = ['.cuerpo', '.nervio'].map((part) => new Path2D($(part).getAttribute('d')));
  FEATHERS.forEach(([, , color], i) => {
    pen.save();
    pen.translate(540, 610);
    pen.rotate((i - 3) * 25 * Math.PI / 180);
    pen.scale(1.42, 1.42);
    pen.translate(-50, -345);
    const mine = i === note;
    pen.shadowColor = '#fff';
    pen.shadowBlur = mine ? 90 : 0;
    pen.fillStyle = mine ? color : '#eadcf5';
    pen.fill(body);
    if (mine) pen.fill(body);
    pen.shadowBlur = 0;
    pen.strokeStyle = mine ? '#5a3778' : '#a88cc0';
    pen.lineWidth = mine ? 3 : 1.6;
    pen.lineCap = pen.lineJoin = 'round';
    pen.stroke(body);
    pen.lineWidth = 1.6;
    pen.stroke(veins);
    pen.restore();
  });
  pen.fillStyle = '#5a3778';
  pen.beginPath();
  pen.arc(540, 610, 84, 0, 7);
  pen.fill();
  pen.textAlign = 'center';
  pen.fillStyle = '#fff';
  pen.font = '700 92px Cinzel, serif';
  pen.fillText(note + 1, 540, 642);
  pen.fillStyle = '#5a3778';
  pen.font = '600 44px Figtree, sans-serif';
  pen.fillText(`Arcángel ${name}`, 540, 780);
  pen.fillStyle = '#2a1535';
  pen.font = '700 80px Cinzel, serif';
  pen.font = `700 ${Math.min(80, Math.floor(80 * 920 / pen.measureText(title).width))}px Cinzel, serif`;
  pen.fillText(title, 540, 874);
  pen.font = '500 46px Figtree, sans-serif';
  lines.forEach((line, i) => pen.fillText(line, 540, 954 + i * 60));
  if (logo) {
    // The logo file is white: paint it purple on its own layer first
    const seal = document.createElement('canvas');
    seal.width = logo.width;
    seal.height = logo.height;
    const ink = seal.getContext('2d');
    ink.drawImage(logo, 0, 0);
    ink.globalCompositeOperation = 'source-in';
    ink.fillStyle = '#5a3778';
    ink.fillRect(0, 0, seal.width, seal.height);
    pen.drawImage(seal, 540 - 95, 1080, 190, 190 * logo.height / logo.width);
  }
  const blob = await new Promise((resolve) => { canvas.toBlob(resolve, 'image/jpeg', 0.92); });
  URL.revokeObjectURL(card.src);
  save.href = card.src = URL.createObjectURL(blob);
  save.download = `pluma-de-${name.toLowerCase()}.jpg`;
  card.alt = `Tarjeta del arcángel ${name}. ${title}. ${lines.join(' ')}`;
  await card.decode().catch(() => {});
  const text = `Mi pluma fue la de ${name}: «${title}». Despierta las tuyas en La Casa de los Arcángeles: ${LINK}`;
  shared = { files: [new File([blob], save.download, { type: 'image/jpeg' })], text };
  share.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
  // Phones can send the picture itself; elsewhere the button opens WhatsApp with the link.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: shared.files })) {
    share.textContent = 'Compartir tarjeta';
    share.removeAttribute('target');
    share.setAttribute('role', 'button');
  }
};
share.addEventListener('click', (event) => {
  if (share.getAttribute('role') !== 'button') return;
  event.preventDefault();
  navigator.share(shared).catch(() => {});
});
share.addEventListener('keydown', (event) => {
  if (event.key !== ' ' || share.getAttribute('role') !== 'button') return;
  event.preventDefault();
  share.click();
});

const showCard = (visible) => {
  const inside = fan.contains(document.activeElement) || document.activeElement === mute;
  for (const item of [card, share, save, prize]) item.hidden = !visible;
  for (const item of [fan, mute, $('.juego-texto')]) item.hidden = visible;
  if (visible && inside) share.focus();
};

const start = () => {
  melody = [];
  showCard(false);
  feathers.forEach((feather) => feather.classList.remove('despierta'));
  grow();
  listen('Ronda 1. Escucha…');
};

const win = async () => {
  const id = ++run;
  mood('gana');
  showRound(ROUNDS, 'despiertas');
  main.textContent = 'Jugar otra vez';
  status.textContent = 'Las siete plumas vibran contigo. Gracias por detenerte un momento a escuchar.';
  await wait(500);
  for (let note = 0; note < ROUNDS; note++) {
    if (id !== run) return;
    ring(note, 0.7);
    glow(note, 1500);
    await wait(170);
  }
  const note = chooseNote();
  try {
    await Promise.all([drawCard(note), wait(1500)]);
  } catch {
    return; // no card, the feathers stay
  }
  if (id !== run) return;
  mood('tarjeta');
  showCard(true);
  dialog.scrollTo(0, 0);
  const words = document.createElement('span');
  words.className = 'sr';
  words.textContent = ` ${MESSAGES[note].join('. ').replace(/\. (?=[^.]*\.$)/, ' ')}`;
  status.replaceChildren(`La pluma de ${FEATHERS[note][0]} es para ti.`, words);
};

const touch = async (note) => {
  const state = dialog.dataset.estado;
  if (!['libre', 'repite', 'gana'].includes(state)) return;
  ring(note);
  glow(note, 380);
  sayName(note, 900);
  if (state !== 'repite') return;
  const id = run;
  if (note !== melody[step]) {
    misses++;
    mood('pausa');
    hint();
    status.textContent = misses > 1 ? 'Respira. Ahora una luz te va a guiar.' : 'Respira. Vamos a escucharla otra vez.';
    await wait(1700);
    if (id === run) listen('Escucha…');
    return;
  }
  if (++step < melody.length) {
    hint();
    return;
  }
  mood('fin');
  hint();
  feathers[melody.length - 1].classList.add('despierta');
  if (melody.length === ROUNDS) {
    await wait(700);
    if (id === run) win();
    return;
  }
  await wait(900);
  if (id !== run) return;
  await breathe(id);
  if (id !== run) return;
  grow();
  listen(`Ronda ${melody.length}. Escucha…`);
};

const reset = () => {
  run++;
  melody = [];
  mood('libre');
  hint();
  fan.removeAttribute('aria-busy');
  feathers.forEach((feather) => feather.classList.remove('despierta', 'brilla'));
  hush();
  showCard(false);
  main.textContent = 'Comenzar';
  showRound(ROUNDS, 'plumas');
  status.textContent = 'Toca las plumas para probar su sonido.';
};

feathers.forEach((feather, note) => feather.addEventListener('click', () => touch(note)));
main.addEventListener('click', () => {
  const state = dialog.dataset.estado;
  if (['libre', 'gana', 'tarjeta'].includes(state)) start();
  else if (state === 'inhala' || state === 'exhala') {
    skip();
    skip = null;
  } else if (state !== 'fin') listen('Escucha…');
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

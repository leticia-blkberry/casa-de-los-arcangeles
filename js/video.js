// Hero video of the inner pages. It starts by itself unless the visitor asked for less
// motion or less data, always has a pause button, and rests while off screen.
const hero = document.querySelector('.cine');
const film = hero.querySelector('video');
const button = hero.querySelector('.pausa');
let wanted = !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;

const show = () => {
  hero.classList.toggle('quieto', !wanted);
  button.querySelector('span').textContent = `${wanted ? 'Pausar' : 'Reproducir'} video de fondo`;
};
const play = () => film.play().catch((error) => {
  if (error.name !== 'NotAllowedError') return;
  wanted = false;
  show();
});

film.muted = true;
button.addEventListener('click', () => {
  wanted = !wanted;
  show();
  if (wanted) play();
  else film.pause();
});
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) film.pause();
  else if (wanted) play();
}).observe(film);
show();

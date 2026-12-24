// Hero video: starts by itself unless the visitor asked for less motion or
// less data, always has a pause button, and rests while off screen.
const sky = document.querySelector('.sky-v');
if (sky) {
  const toggle = document.querySelector('.sky-b');
  let wanted = !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;
  const label = () => {
    toggle.classList.toggle('on', wanted);
    toggle.setAttribute('aria-label', `${wanted ? 'Pausar' : 'Reproducir'} video de fondo`);
  };
  const play = () => sky.play().catch((error) => {
    if (error.name !== 'NotAllowedError') return;
    wanted = false;
    label();
  });
  toggle.addEventListener('click', () => {
    wanted = !wanted;
    label();
    if (wanted) play();
    else sky.pause();
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) sky.pause();
    else if (wanted) play();
  }).observe(sky);
  label();
  toggle.hidden = false;
}

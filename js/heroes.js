// Hero proposals: visitors can stop the slow movement (WCAG 2.2.2).
const pause = document.querySelector('.pausa');
pause.addEventListener('click', () => {
  const still = pause.parentElement.classList.toggle('quieto');
  pause.querySelector('span').textContent = still ? 'Activar movimiento' : 'Pausar movimiento';
});

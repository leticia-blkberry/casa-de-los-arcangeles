const pause = document.querySelector('.pausa');
pause.addEventListener('click', () => {
  const still = pause.parentElement.classList.toggle('quieto');
  pause.querySelector('span').textContent = still ? 'Activar movimiento' : 'Pausar movimiento';
});

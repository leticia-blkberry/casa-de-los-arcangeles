const menu = document.querySelector('.menu');
const nav = document.getElementById('nav');
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', nav.classList.toggle('open'));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});

const notice = document.getElementById('aviso');
for (const button of document.querySelectorAll('.copy')) {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = 'Copiada';
      notice.textContent = 'CLABE copiada';
    } catch {
      button.textContent = 'Cópiala a mano';
      notice.textContent = 'No se pudo copiar. Selecciona la CLABE y cópiala a mano.';
    }
    setTimeout(() => { button.textContent = 'Copiar'; notice.textContent = ''; }, 2500);
  });
}

// The contact form has no server: it opens WhatsApp with the message written.
const form = document.getElementById('wa-form');
if (form) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const text = `Hola, soy ${data.get('nombre')}. Me interesa: ${data.get('tema')}. ${data.get('mensaje')}`.trim();
    window.open(`${form.action}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
}

// Titles rise in once, word by word, when they reach the screen. Without this script, or
// with reduced motion, they are simply visible.
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const seen = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      const box = target.firstElementChild ?? target; // a title may be a link
      const text = box.textContent;
      const words = text.trim().split(/\s+/);
      box.replaceChildren(...words.flatMap((word, i) => {
        const span = document.createElement('span');
        span.textContent = word;
        span.style.setProperty('--i', Math.min(i, 8));
        return i ? [' ', span] : [span];
      }));
      target.classList.add('in');
      setTimeout(() => {
        box.textContent = text;
        target.classList.remove('rise', 'in');
      }, 1400);
    }
  }, { rootMargin: '99999px 0px -6% 0px' });
  for (const title of document.querySelectorAll('h2, h3')) {
    if (title.querySelector(':scope > :not(a), a > *')) continue;
    title.classList.add('rise');
    seen.observe(title);
  }

  // Specialty icons move once when they arrive. The class then comes off, so
  // hovering can play them again.
  const icons = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      icons.unobserve(target);
      target.classList.add('play');
      setTimeout(() => target.classList.remove('play'), 3400);
    }
  }, { threshold: 0.35 });
  for (const list of document.querySelectorAll('.skills ul')) icons.observe(list);
}

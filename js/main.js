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

// The open phone menu covers the page, so it closes when focus moves past it.
document.querySelector('.top').addEventListener('focusout', (event) => {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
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

  // Photos lift into place once, then a streak of light crosses them, like the
  // buttons on hover. An img cannot hold an overlay, so the streak is a
  // temporary element laid over it.
  const glint = (img) => {
    const box = img.getBoundingClientRect();
    const streak = document.createElement('span');
    streak.className = 'glint';
    streak.setAttribute('aria-hidden', 'true');
    Object.assign(streak.style, {
      left: `${box.left + scrollX}px`,
      top: `${box.top + scrollY}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
      borderRadius: getComputedStyle(img.closest('.portrait') ?? img).borderRadius,
    });
    streak.addEventListener('animationend', () => streak.remove());
    document.body.append(streak);
  };
  const photos = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      photos.unobserve(target);
      const show = () => {
        target.classList.replace('lift', 'lifted');
        target.addEventListener('animationend', () => {
          target.classList.remove('lifted');
          glint(target);
        }, { once: true });
      };
      if (target.complete) show();
      else for (const type of ['load', 'error']) target.addEventListener(type, show, { once: true });
    }
  }, { rootMargin: '99999px 0px -8% 0px' });
  for (const img of document.querySelectorAll('main img')) {
    img.classList.add('lift');
    photos.observe(img);
  }
  for (const card of document.querySelectorAll('.cards a')) {
    card.addEventListener('pointerenter', (event) => {
      const img = card.querySelector('img');
      if (event.pointerType === 'mouse' && !img.matches('.lift, .lifted')) glint(img);
    });
  }
}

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

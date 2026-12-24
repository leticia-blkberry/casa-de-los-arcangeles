const menu = document.querySelector('.menu');
const nav = document.getElementById('nav');
const sub = nav.querySelector('.sub');
const wide = () => getComputedStyle(menu).display === 'none';
const setMenu = (open) => {
  nav.classList.toggle('open', open);
  if (!open) sub.open = false;
  menu.setAttribute('aria-expanded', open);
};
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && sub.open) {
    sub.open = false;
    sub.querySelector('summary').focus();
  } else if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

// The open phone menu covers the page, so it closes when focus or a tap lands
// outside it, and when the visitor comes back to the page with the back button.
const header = document.querySelector('.top');
header.addEventListener('focusout', (event) => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener('click', (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
// On wide screens the specialties list floats over the page, so it closes the same way.
sub.addEventListener('focusout', (event) => {
  if (wide() && event.relatedTarget && !sub.contains(event.relatedTarget)) sub.open = false;
});
document.addEventListener('click', (event) => {
  if (wide() && !sub.contains(event.target)) sub.open = false;
});
addEventListener('pagehide', () => setMenu(false));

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
  for (const img of document.querySelectorAll('main img:not(.angel img, .petalo img)')) {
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

// A small secret: the footer logo, typing "angel" or any link to #siete-plumas opens a game.
// Its files load only then.
const openGame = () => import('./juego.js?v=4').then((game) => game.open()).catch(() => {});
const seal = document.querySelector('.foot > img');
if (seal && 'showModal' in HTMLDialogElement.prototype) {
  const secret = document.createElement('button');
  secret.type = 'button';
  secret.className = 'secreto';
  secret.setAttribute('aria-label', 'La Casa de los Arcángeles. Abrir el juego Las Siete Plumas');
  seal.replaceWith(secret);
  secret.append(seal);
  secret.addEventListener('click', openGame);
}
let typed = '';
document.addEventListener('keydown', (event) => {
  if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey || event.target.closest('input, textarea, select, dialog')) return;
  typed = (typed + event.key.toLowerCase()).slice(-5);
  if (typed === 'angel') openGame();
});
const byLink = () => { if (location.hash === '#siete-plumas') openGame(); };
addEventListener('hashchange', byLink);
byLink();

// While the footer is on screen, a feather appears in its corner at random moments, stays 7 seconds and leaves.
// It waits if someone is pointing at it or has reached it with the keyboard.
const footer = document.querySelector('footer');
if (footer) {
  const visit = document.createElement('a');
  visit.className = 'pluma-sola pluma-visita';
  visit.href = '#siete-plumas';
  visit.setAttribute('aria-label', 'Abrir el juego Las Siete Plumas');
  visit.innerHTML = '<svg viewBox="0 0 100 260" aria-hidden="true"><path d="M54 3C80 22 97 70 93 116L74 128L91 130C89 152 85 168 78 182L62 188L73 193C66 206 58 214 50 218C41 214 32 205 26 192L36 184L22 182C12 160 6 134 8 106L27 104L9 94C12 56 28 18 54 3Z"/><path class="n" d="M53 22C49 90 49 160 50 258M51 66L74 40M50 94L84 64M50 122L82 96M50 150L78 146M50 178L70 166M51 72L32 50M50 100L20 78M50 128L20 118M50 156L22 142M50 184L32 170"/></svg>';
  footer.append(visit);
  let timer;
  const later = (action, seconds) => {
    clearTimeout(timer);
    timer = setTimeout(action, seconds * 1000);
  };
  const leave = () => {
    if (visit.matches(':hover, :focus')) return later(leave, 1);
    visit.classList.remove('aqui');
    later(arrive, 10 + Math.random() * 20);
  };
  const arrive = () => {
    visit.classList.add('aqui');
    later(leave, 7.8); // 7 seconds once it has faded in
  };
  new IntersectionObserver(([{ isIntersecting }]) => {
    if (visit.matches('.aqui')) return;
    if (isIntersecting) later(arrive, 2 + Math.random() * 6);
    else clearTimeout(timer);
  }).observe(footer);
}

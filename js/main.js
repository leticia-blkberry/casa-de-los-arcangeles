document.documentElement.classList.add('js');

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

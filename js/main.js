document.documentElement.classList.add('js');

const menu = document.querySelector('.menu');
const nav = document.getElementById('nav');
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', nav.classList.toggle('open'));
});

for (const button of document.querySelectorAll('.copy')) {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = 'Copiada';
    } catch {
      button.textContent = 'Cópiala a mano';
    }
    setTimeout(() => { button.textContent = 'Copiar'; }, 2500);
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

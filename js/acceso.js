{
  const SALT = 'd06d90627cfe37c9f5358a74110a5bd8';
  const HASH = 'ebce6b0a11c408f6c3d223c48a5c8ef6ce0d825029e88c9208ddea26611072b9';
  const KEY = 'acceso-casa-de-los-arcangeles';
  const root = document.documentElement;

  const remembered = () => {
    try {
      return localStorage.getItem(KEY) === HASH;
    } catch {
      return false;
    }
  };

  const derive = async (text) => {
    const salt = Uint8Array.from(SALT.match(/../g), (pair) => parseInt(pair, 16));
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(text), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, key, 256);
    return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, '0')).join('');
  };

  const lock = () => {
    const images = new URL('../images/', document.querySelector('script[src*="acceso.js"]').src).href;
    const gate = document.createElement('main');
    gate.className = 'acceso';
    gate.innerHTML = `<form><img src="${images}logo-blanco.png" width="611" height="640" alt="La Casa de los Arcángeles">
<h1>Acceso Privado</h1><p>Escribe la contraseña para entrar al sitio.</p>
<label for="clave">Contraseña</label>
<input id="clave" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" required aria-describedby="clave-aviso">
<label class="ver"><input type="checkbox"> Mostrar contraseña</label>
<p id="clave-aviso" role="alert"></p>
<button class="btn">Entrar</button></form>`;
    document.body.prepend(gate);
    const form = gate.querySelector('form');
    const field = gate.querySelector('#clave');
    const notice = gate.querySelector('#clave-aviso');
    const reveal = gate.querySelector('.ver input');
    form.noValidate = true;
    reveal.addEventListener('change', () => { field.type = reveal.checked ? 'text' : 'password'; });
    const refuse = (text) => {
      notice.textContent = text;
      field.setAttribute('aria-invalid', 'true');
      field.focus();
      field.select();
    };
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      notice.textContent = '';
      const text = field.value.trim().toLowerCase();
      if (!text) return refuse('Escribe la contraseña.');
      if (await derive(text) !== HASH) return refuse('La contraseña no es correcta. Inténtalo de nuevo.');
      try {
        localStorage.setItem(KEY, HASH);
      } catch {
        gate.remove();
        root.classList.remove('cerrado');
        return;
      }
      location.reload();
    });
  };

  if (remembered()) root.classList.remove('cerrado');
  else document.addEventListener('DOMContentLoaded', lock);
}

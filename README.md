# La Casa de los Arcángeles

Static website, a redesign of https://lacasadelosarcangeles.com.mx/.

## Search engines

The site is **noindex, nofollow**. Every HTML page must include:

```html
<meta name="robots" content="noindex, nofollow">
```

`.htaccess` sends the same rule as a header on Apache hosting. To launch publicly, remove both.

## Pages

- `index.html`, `cursos.html`, `terapias.html`, `pagos.html`, `contacto.html`: plain HTML, no build step.
- `css/styles.css`: design. Colors are the variables at the top.
- `js/main.js`: mobile menu, copy buttons and the contact form, which opens WhatsApp.
- `images/`, `fonts/`: photos and logo from the current site; Cinzel (titles, chosen to match the logo) and Figtree fonts.

The header and footer are repeated in every page, so change them in all five.

## Preview

```bash
python3 -m http.server 8000
```

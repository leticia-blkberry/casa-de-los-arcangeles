# La Casa de los Arcángeles

Static website, a redesign of https://lacasadelosarcangeles.com.mx/.

## Search engines

The site is **noindex, nofollow**. Every HTML page must include:

```html
<meta name="robots" content="noindex, nofollow">
```

`.htaccess` sends the same rule as a header on Apache hosting. To launch publicly:

1. Remove that tag from the eleven pages (keep it in `404.html`) and the rule from `.htaccess`.
2. If the address changes, replace `https://leticia-blkberry.github.io/casa-de-los-arcangeles/` in every HTML file and in `sitemap.xml`, and `/casa-de-los-arcangeles/` in `404.html`.
3. Add `Sitemap: <address>/sitemap.xml` to `robots.txt` and submit the sitemap in Google Search Console.

Each page has its own title, description, canonical link, share preview (`images/compartir.jpg`) and structured data. When a course name, phone or address changes, update the structured data in the page's `<head>` too.

## Pages

- `index.html`, `cursos.html`, `terapias.html`, `pagos.html`, `contacto.html`: plain HTML.
- `manejo-de-energia.html`, `reiki.html`, `radiestesia.html`, `angelologia.html`, `tarologia.html`, `numerologia.html`: one page per specialty. They show no prices and link to `cursos.html` and `terapias.html` instead. Prices are only in those two and in the Mercado Pago list of `pagos.html`.
- `css/styles.css` and `css/heroes.css`: design. Colors are the variables at the top of the first. For speed, both are copied into every page (`<style id="estilos">`), so edit the CSS files, never that copy, and then run the command below.
- `js/main.js`: mobile menu, copy buttons and the contact form, which opens WhatsApp.
- `images/`, `fonts/`: photos and logo from the current site; Cinzel (titles, chosen to match the logo) and Figtree fonts.

After changing any CSS or JS file, run this so every page gets the change and browsers fetch the new version:

```bash
python3 _herramientas/actualizar.py
```

Photos have smaller copies (`-480.webp`, `-800.webp`) that phones download, listed in each `srcset`. Hero images have a phone copy (`video-*-movil.webp`). Each hero image is also named in the `preload` lines of the `<head>`. When replacing a photo, replace its copies too.

When a therapy name, price or description changes, update the list in the `<head>` of `terapias.html` too.

The header and footer are repeated in every page, so change them in all eleven.

## Preview

```bash
python3 -m http.server 8000
```

`_archivo/inicio-2` holds version 2 of the home page, with a sky video behind the hero (https://www.pexels.com/video/view-of-blue-sky-6601415/, Pexels license). GitHub Pages does not publish folders that start with `_`. To bring it back, move `inicio-2.html` and `video` to the root and `cielo.webp` to `images`, and add `sky.css` and `sky.js` to the end of `css/styles.css` and `js/main.js`. Its header, footer and text date from when it was archived.

Links between pages leave out `.html` (`cursos`, and `./` for home); GitHub Pages finds the file. To preview locally, use a server that does the same, such as `npx serve`: opening the files directly breaks the links.

`_archivo/portadas` holds the three old hero drafts with their styles, and `_archivo/imagenes` the photos no page uses. Archived pages expect those photos in `images`.

## Hidden game

`js/juego.js` and `css/juego.css` are Las Siete Plumas, a listen-and-repeat game with one feather per archangel. It opens from the footer logo, by typing `angel` on any page, or from any link to `#siete-plumas` (the zero on the 404 page, the feather on Contacto, the feather that visits the footer corner for 7 seconds at random moments). Adding `#siete-plumas` to any address of the site opens it directly. Its files load only then. After changing either file, raise the number in `juego.js?v=6` at the end of `js/main.js` so visitors get the new version. The seven card messages are at the top of `js/juego.js` (`MESSAGES`), next to the archangel names and colors.

## Password

`js/acceso.js` covers every page with a password screen (`class="cerrado"` on `<html>`, the script in the `<head>` and the `<noscript>` line). It keeps visitors out but is not strong security: images, videos and this repository stay readable. The password itself is not stored here, only a salted hash. Letters are lowercase. To change it, run this with the new password and replace `SALT` and `HASH` with the two values it prints. Everyone will have to enter again.

```bash
python3 -c "import hashlib,secrets,getpass;s=secrets.token_hex(16);print(s,hashlib.pbkdf2_hmac('sha256',getpass.getpass().strip().lower().encode(),bytes.fromhex(s),600000).hex())"
```

To open the site to everyone, remove those three pieces from every page.

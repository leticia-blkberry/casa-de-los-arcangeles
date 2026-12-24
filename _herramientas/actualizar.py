import glob
import hashlib
import os
import re

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def css():
    text = ''.join(open(f'css/{name}.css', encoding='utf-8').read() for name in ('styles', 'heroes'))
    return re.sub(r'\n\s*', '\n', text).strip()


def version(match):
    with open(match[1], 'rb') as file:
        return f'{match[1]}?v={hashlib.sha1(file.read()).hexdigest()[:8]}'


styles = css()
for page in sorted(glob.glob('*.html')):
    with open(page, encoding='utf-8') as file:
        before = file.read()
    root = '/casa-de-los-arcangeles/' if page == '404.html' else ''
    block = '<style id="estilos">\n' + styles.replace('../', root) + '\n</style>'
    after, count = re.subn(r'<style id="estilos">.*?</style>', lambda _: block, before, flags=re.S)
    if count != 1:
        raise SystemExit(f'{page}: falta <style id="estilos"></style>')
    after = re.sub(r'(js/[a-z]+\.js)\?v=\w+', version, after)
    if after != before:
        with open(page, 'w', encoding='utf-8') as file:
            file.write(after)
        print('actualizada', page)

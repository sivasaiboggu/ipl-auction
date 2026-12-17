"""Build one portable game with local artwork, commentary, and credits.

Run python3 tools/export-game.py ../IPL-Mega-Auction.html from the project.
"""
import base64
import json
import mimetypes
import re
import sys
from html import escape
from pathlib import Path

root = Path(__file__).resolve().parent.parent
out = Path(sys.argv[1])
if out.resolve() == root / "index.html":
    raise SystemExit("Choose a separate export path.")


def read(path):
    return (root / path).read_text(encoding="utf-8")


def data(path):
    mime = mimetypes.guess_type(path)[0] or "application/octet-stream"
    payload = base64.b64encode((root / path).read_bytes()).decode("ascii")
    return f"data:{mime};base64,{payload}"


html = re.sub(r'<link rel="preload".*?>', '', read('index.html'))
css = re.sub(r'url\(((?:img|fonts)/[^)]+)\)', lambda m: 'url(' + data(m[1]) + ')',
             read('auction-polish.css'))
html = re.sub(r'<link rel="stylesheet".*?>', lambda _: '<style>' + css + '</style>', html)
assets = {file.relative_to(root).as_posix(): data(file) for directory in ('img', 'voice')
          for file in sorted((root / directory).rglob('*'))
          if file.suffix in {'.mp3', '.json', '.jpg', '.png'}}
credits = read("credits.html").split('<h1>', 1)[1].split('</body>', 1)[0]
credits = '<h1>' + credits
for name in ('Inter', 'Barlow'):
    license_text = escape(read(f'fonts/{name}-OFL.txt'))
    credits = credits.replace(f'fonts/{name}-OFL.txt', f'#license-{name}')
    credits += f'<details id="license-{name}"><summary>{name} font license</summary><p>{license_text}</p></details>'
boot = """
const offlineAssets=ASSETS;
const offlineURL=path=>offlineAssets[path]||path;
document.addEventListener('click',event=>{
 if(!event.target.closest('a[href="credits.html"]'))return;
 event.preventDefault();
 const dialog=document.createElement('dialog');
 dialog.innerHTML='<form method="dialog"><button class="pill">Close</button></form>'+CREDITS;
 dialog.onclose=()=>dialog.remove();
 document.body.append(dialog);dialog.showModal();
});
""".replace('ASSETS', json.dumps(assets)).replace('CREDITS', json.dumps(credits))
html = html.replace('<body>', '<body>\n<script>' + boot + '</script>')


def script(match):
    path = match[1]
    js = read(path)
    if path == 'game.js':
        js = js.replace('img/teams/${t.c.toLowerCase()}.png', "${offlineURL('img/teams/'+t.c.toLowerCase()+'.png')}")
        js = js.replace("'img/'+pkey(p.name)+'.jpg'", "offlineURL('img/'+pkey(p.name)+'.jpg')")
        js = js.replace('href="./"', 'href="?home"')
    if path == 'auction-audio.js':
        js = js.replace("fetch('voice/'+key+'.mp3')", "fetch(offlineURL('voice/'+key+'.mp3'))")
        js = js.replace('await fetch(url)', 'await fetch(offlineURL(url))')
    return '<script>\n' + js.replace('</script', '<\\/script') + '\n</script>'


html = re.sub(r'<script src="([^"?]+)(?:\?[^"]*)?"></script>', script, html)
out.write_text(html, encoding='utf-8')
print(f'Wrote {out} ({out.stat().st_size:,} bytes)')

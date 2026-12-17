"""Build the static Cloudflare Pages upload with index.html at the ZIP root."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json
import re
import sys

root = Path(__file__).resolve().parents[1]
destination = Path(sys.argv[1]) if len(sys.argv)>1 else root.parent / 'iplauction18.zip'
if destination.suffix.lower() != '.zip':
    raise SystemExit('Expected a .zip output path')
files = [root / 'index.html', root / 'credits.html']
files += [root / url for url in re.findall(r'(?:href|src)="([^"?]+\.(?:css|js))', files[0].read_text())]
for folder in ('img', 'voice', 'fonts'):
    files += [p for p in sorted((root/folder).rglob('*')) if p.suffix in
              ('.jpg', '.webp', '.png', '.mp3', '.json', '.woff2', '.txt')]
names = root / 'voice' / 'names'
catalog = json.loads((names / 'catalog.json').read_text())
for key in catalog:
    if not all((names / (key + suffix)).is_file() for suffix in ('.json', '.mp3')):
        raise SystemExit('Missing audio or manifest for ' + key)
if len(files) > 1000 or any(p.stat().st_size > 25 * 1024**2 for p in files):
    raise SystemExit('Check the Cloudflare dashboard upload limits.')
with ZipFile(destination,'w',ZIP_DEFLATED) as archive:
    for p in files:
        archive.write(p, p.relative_to(root))
print(f'{destination}: {len(files)} assets, {destination.stat().st_size:,} bytes')

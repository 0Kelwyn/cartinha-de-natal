"""Lê a pasta fotos/, diminui, apaga dados escondidos (local, aparelho) e gera polaroides/ e fotos.js."""
import re, sys
from pathlib import Path
from PIL import Image, ImageOps
R = Path(__file__).parent
ent = Path(sys.argv[1]) if len(sys.argv) > 1 else R/'fotos'
sai = R/'polaroides'; sai.mkdir(exist_ok=True)
num = lambda p: (int(m[0]) if (m := re.findall(r'\d+', p.stem)) else 9999, p.name)
nomes = []; falhas = []
for p in sorted((p for p in ent.iterdir() if p.is_file()), key=num):
    try:
        i = ImageOps.exif_transpose(Image.open(p)).convert('RGB')
    except Exception as e:
        falhas.append(f'{p.name}: {e}'); continue
    i.thumbnail((800, 800), Image.LANCZOS)
    limpo = Image.new('RGB', i.size); limpo.paste(i)
    n = f'{len(nomes)+1:02d}.jpg'; limpo.save(sai/n, quality=82, optimize=True); nomes.append(n); print(p.name, '->', n)
(R/'fotos.js').write_text('// gerado por preparar_fotos.py; a primeira é a do final\nconst FOTOS = ' + repr(nomes) + ';\n', encoding='utf8')
print(len(nomes), 'fotos'); print('NÃO ABRIRAM:', falhas) if falhas else None

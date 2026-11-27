"""Gera os arquivos web da marca a partir dos PNGs oficiais (manual da marca CondoMaps)."""
import sys
from pathlib import Path
from PIL import Image

src_dir, site = Path(sys.argv[1]), Path(sys.argv[2])
out = site / 'public' / 'images' / 'marca'
out.mkdir(parents=True, exist_ok=True)

horiz = Image.open(src_dir / 'Logos da CondoMaps 01.png').convert('RGBA')
horiz = horiz.crop(horiz.getbbox())

# Símbolo = colunas à esquerda até o primeiro vão totalmente transparente.
alpha = horiz.getchannel('A')
w, h = horiz.size
cols = [any(alpha.getpixel((x, y)) for y in range(0, h, 3)) for x in range(w)]
gap = next(x for x in range(50, w) if not cols[x])
simbolo = horiz.crop((0, 0, gap, h))
simbolo = simbolo.crop(simbolo.getbbox())
assert gap < w * 0.4, gap


def negativo(im):
    """Versão negativa do manual: tudo branco, mesma transparência."""
    branco = Image.new('RGBA', im.size, (255, 255, 255, 255))
    branco.putalpha(im.getchannel('A'))
    return branco


def por_altura(im, altura):
    return im.resize((round(im.width * altura / im.height), altura), Image.LANCZOS)


def salva(im, nome):
    im.save(out / nome, optimize=True)
    print(nome, im.size, (out / nome).stat().st_size // 1024, 'KB')


salva(por_altura(horiz, 132), 'logo-horizontal.png')
salva(por_altura(negativo(horiz), 132), 'logo-horizontal-negativo.png')
salva(por_altura(simbolo, 512), 'simbolo.png')
salva(por_altura(negativo(simbolo), 512), 'simbolo-mascara.png')


def quadrado(lado, margem, fundo=(255, 255, 255, 0)):
    tela = Image.new('RGBA', (lado, lado), fundo)
    s = por_altura(simbolo, round(lado * (1 - 2 * margem)))
    tela.alpha_composite(s, ((lado - s.width) // 2, (lado - s.height) // 2))
    return tela


pub = site / 'public'
quadrado(96, 0.04).save(pub / 'favicon-96x96.png', optimize=True)
quadrado(256, 0.04).save(pub / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
quadrado(180, 0.12, (255, 255, 255, 255)).save(pub / 'apple-touch-icon.png', optimize=True)
# maskable: símbolo dentro da área segura (80%) sobre branco, fundo preferencial do manual
quadrado(192, 0.2, (255, 255, 255, 255)).save(pub / 'web-app-manifest-192x192.png', optimize=True)
quadrado(512, 0.2, (255, 255, 255, 255)).save(pub / 'web-app-manifest-512x512.png', optimize=True)
print('simbolo proporcao', simbolo.size)

"""
Processa a arte do refém (hostage_new.png, fornecida pelo usuário) para uso no jogo.

A fonte tem fundo BRANCO com marca-d'água cinza clara. A remoção usa
flood-fill a partir das bordas: só vira transparente o que está CONECTADO
ao fundo — assim os brilhos claros dentro do personagem são preservados.

Etapas:
  1. Flood-fill: remove fundo branco e marca-d'água.
  2. Recorte no bounding box do personagem.
  3. Redução com filtro BOX e alfa pré-multiplicado (sem halos/franjas),
     centralizado num canvas 64x64 transparente (o jogo desenha em 42x42).
  4. Frame 2 da animação: braço direito erguido acenando (pedindo resgate).

Saídas:
  - src/entities/pixel-art/hostage.png       (frame base)
  - src/entities/pixel-art/hostage_wave.png  (frame acenando)
  - hostage_preview.png                      (os dois frames, ampliados)
"""

from PIL import Image
from collections import deque
import os

DIR = os.path.dirname(__file__)
SRC_PATH = os.path.join(DIR, '..', 'src', 'entities', 'pixel-art', 'hostage_new.png')
OUT_PATH = os.path.join(DIR, '..', 'src', 'entities', 'pixel-art', 'hostage.png')
WAVE_PATH = os.path.join(DIR, '..', 'src', 'entities', 'pixel-art', 'hostage_wave.png')
PREVIEW_PATH = os.path.join(DIR, '..', 'hostage_preview.png')

CANVAS = 64          # canvas final (quadrado, fundo transparente)
TARGET_H = 60        # altura do personagem dentro do canvas


def is_background(r, g, b):
    """Fundo = branco/cinza claro (canais altos e quase iguais)."""
    return min(r, g, b) > 185 and max(r, g, b) - min(r, g, b) < 22


def remove_background_floodfill(img):
    """Flood-fill 4-conectado a partir de todas as bordas da imagem."""
    img = img.convert('RGBA')
    d = img.load()
    w, h = img.size
    seen = [[False] * h for _ in range(w)]
    queue = deque()
    for x in range(w):
        queue.append((x, 0)); queue.append((x, h - 1))
    for y in range(h):
        queue.append((0, y)); queue.append((w - 1, y))
    while queue:
        x, y = queue.popleft()
        if not (0 <= x < w and 0 <= y < h) or seen[x][y]:
            continue
        seen[x][y] = True
        r, g, b, a = d[x, y]
        if not is_background(r, g, b):
            continue
        d[x, y] = (0, 0, 0, 0)
        queue.extend(((x+1, y), (x-1, y), (x, y+1), (x, y-1)))
    return img


def resize_premultiplied(img, new_w, new_h):
    """Reduz com BOX usando alfa pré-multiplicado (sem franjas escuras)."""
    d = img.load()
    pre = Image.new('RGBA', img.size)
    dp = pre.load()
    for y in range(img.height):
        for x in range(img.width):
            r, g, b, a = d[x, y]
            dp[x, y] = (r*a//255, g*a//255, b*a//255, a)
    pre = pre.resize((new_w, new_h), Image.BOX)
    dp = pre.load()
    for y in range(new_h):
        for x in range(new_w):
            r, g, b, a = dp[x, y]
            dp[x, y] = (min(255, r*255//a), min(255, g*255//a), min(255, b*255//a), a) if a else (0, 0, 0, 0)
    return pre


def add_raised_arm(canvas):
    """
    Frame 2 da animação: braço direito erguido acenando (pedindo resgate).
    Desenhado pixel a pixel sobre uma cópia do frame base, com cores
    amostradas do próprio sprite (manga azul, pele, contorno escuro).
    O ombro do personagem fica em ~(44,18) no canvas 64x64.
    """
    img = canvas.copy()
    d = img.load()

    BLUE   = ( 58,  90, 150, 255)   # manga (azul médio do uniforme)
    BLUE_D = ( 45,  54,  99, 255)   # sombra da manga
    BLUE_L = ( 90, 160, 215, 255)   # mancha clara da camuflagem
    SKIN   = (200, 139,  96, 255)   # mão
    SKIN_D = (161,  86,  66, 255)   # sombra da mão
    OUT    = ( 28,  25,  34, 255)   # contorno

    arm = {}

    def put(x, y, c):
        arm[(x, y)] = c

    def rect_put(x0, y0, x1, y1, c):
        for x in range(x0, x1 + 1):
            for y in range(y0, y1 + 1):
                put(x, y, c)

    # Braço: dois segmentos em diagonal saindo do ombro
    rect_put(44, 15, 47, 19, BLUE)          # segmento inferior (ombro)
    for y in range(15, 20):
        put(44, y, BLUE_D)                  # sombra interna
    rect_put(46, 10, 49, 14, BLUE)          # antebraço
    for y in range(10, 15):
        put(46, y, BLUE_D)
    put(48, 11, BLUE_L); put(47, 12, BLUE_L)   # camuflagem

    # Mão aberta acima da cabeça
    rect_put(48, 5, 51, 9, SKIN)
    for y in range(5, 10):
        put(48, y, SKIN_D)
    put(48, 4, SKIN); put(50, 4, SKIN)      # dedos (recortes no topo)

    # Aplica o braço sobre o sprite
    for (x, y), c in arm.items():
        if 0 <= x < CANVAS and 0 <= y < CANVAS:
            d[x, y] = c

    # Contorno de 1px ao redor do braço (só onde havia transparência)
    for (x, y) in list(arm.keys()):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if (nx, ny) not in arm and 0 <= nx < CANVAS and 0 <= ny < CANVAS and d[nx, ny][3] == 0:
                d[nx, ny] = OUT

    return img


def main():
    img = Image.open(SRC_PATH)
    img = remove_background_floodfill(img)

    bbox = img.getbbox()
    img = img.crop(bbox)
    print(f'Personagem recortado: {img.size[0]}x{img.size[1]} px')

    scale = TARGET_H / img.height
    new_w = max(1, round(img.width * scale))
    img = resize_premultiplied(img, new_w, TARGET_H)

    canvas = Image.new('RGBA', (CANVAS, CANVAS), (0, 0, 0, 0))
    canvas.alpha_composite(img, ((CANVAS - new_w) // 2, CANVAS - TARGET_H - 2))

    canvas.save(OUT_PATH)
    print(f'Sprite salvo: {OUT_PATH}')

    # Frame 2: braço erguido acenando
    wave = add_raised_arm(canvas)
    wave.save(WAVE_PATH)
    print(f'Frame acenando salvo: {WAVE_PATH}')

    # Preview: os dois frames lado a lado, ampliados 6x
    preview = Image.new('RGBA', (CANVAS * 12 + 12, CANVAS * 6), (0, 0, 0, 0))
    preview.alpha_composite(canvas.resize((CANVAS * 6, CANVAS * 6), Image.NEAREST), (0, 0))
    preview.alpha_composite(wave.resize((CANVAS * 6, CANVAS * 6), Image.NEAREST), (CANVAS * 6 + 12, 0))
    preview.save(PREVIEW_PATH)
    print(f'Preview salvo: {PREVIEW_PATH}')


if __name__ == '__main__':
    main()

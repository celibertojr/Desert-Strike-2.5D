"""
Remove o fundo verde retangular da imagem tank1_turret_prepped.png
preservando os pixels verdes que fazem parte legitima do shape da torre.

Estrategia: flood fill a partir das 4 bordas da imagem, considerando
pixels proximos a cor de fundo dominante com uma tolerancia. Assim so
pixels conectados a borda viram transparente.

Saida: tank1_turret_prepped_clean.png (para comparacao).
Se aprovado, basta renomear para tank1_turret_prepped.png.
"""

from PIL import Image
from pathlib import Path
from collections import Counter, deque

PROJECT_ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = PROJECT_ROOT / 'src' / 'entities' / 'pixel-art'
SOURCE = ASSETS_DIR / 'tank1_turret_prepped.png'
OUT = ASSETS_DIR / 'tank1_turret_prepped_clean.png'

# Tolerancia de distancia RGB para considerar pixel como fundo (0-441)
# Valores baixos = conservador (pouco removido), alto = agressivo (mais removido)
COLOR_TOLERANCE = 25


def color_distance(c1, c2):
    """Distancia euclidiana entre duas cores RGB."""
    return ((c1[0] - c2[0]) ** 2 + (c1[1] - c2[1]) ** 2 + (c1[2] - c2[2]) ** 2) ** 0.5


def main():
    img = Image.open(SOURCE).convert('RGBA')
    W, H = img.size
    pixels = list(img.getdata())

    # Descobre a cor de fundo: moda entre os pixels da BORDA
    border_colors = Counter()
    for x in range(W):
        for y in (0, H - 1):
            px = pixels[y * W + x]
            if px[3] > 0:
                border_colors[px[:3]] += 1
    for y in range(H):
        for x in (0, W - 1):
            px = pixels[y * W + x]
            if px[3] > 0:
                border_colors[px[:3]] += 1

    if not border_colors:
        print('Nenhum pixel opaco nas bordas. Nada a fazer.')
        return

    bg_color = border_colors.most_common(1)[0][0]
    print(f'Cor de fundo detectada: RGB{bg_color}  ({border_colors.most_common(1)[0][1]} px na borda)')
    print(f'Tolerancia: {COLOR_TOLERANCE}')

    # Flood fill BFS a partir das bordas
    # Pixel e considerado "fundo" se: opaco E cor proxima a bg_color
    visited = [False] * (W * H)
    to_clear = []
    queue = deque()

    def is_bg(idx):
        px = pixels[idx]
        if px[3] == 0:
            return True  # ja transparente
        return color_distance(px[:3], bg_color) <= COLOR_TOLERANCE

    # Semeia com todas as bordas
    for x in range(W):
        for y in (0, H - 1):
            idx = y * W + x
            if not visited[idx] and is_bg(idx):
                visited[idx] = True
                queue.append((x, y))
                to_clear.append(idx)
    for y in range(H):
        for x in (0, W - 1):
            idx = y * W + x
            if not visited[idx] and is_bg(idx):
                visited[idx] = True
                queue.append((x, y))
                to_clear.append(idx)

    # BFS 4-vizinhos
    while queue:
        x, y = queue.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < W and 0 <= ny < H:
                nidx = ny * W + nx
                if not visited[nidx] and is_bg(nidx):
                    visited[nidx] = True
                    queue.append((nx, ny))
                    to_clear.append(nidx)

    print(f'Pixels de fundo identificados via flood fill: {len(to_clear)}')

    # Aplica: zera alpha dos pixels identificados
    new_pixels = pixels[:]
    for idx in to_clear:
        r, g, b, _ = new_pixels[idx]
        new_pixels[idx] = (r, g, b, 0)

    out_img = Image.new('RGBA', (W, H))
    out_img.putdata(new_pixels)
    out_img.save(OUT)
    print(f'Salvo: {OUT.name}')

    # Estatistica final
    new_alphas = [p[3] for p in new_pixels]
    transparent = sum(1 for a in new_alphas if a == 0)
    opaque = sum(1 for a in new_alphas if a == 255)
    print(f'Apos limpeza: {transparent} transparentes ({100*transparent/(W*H):.1f}%), '
          f'{opaque} opacos ({100*opaque/(W*H):.1f}%)')


if __name__ == '__main__':
    main()

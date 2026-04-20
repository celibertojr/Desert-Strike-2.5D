"""
Remove o halo de fundo ao redor da silhueta de um sprite.

Diferente do clean_turret_background.py (que faz flood fill a partir das
bordas da imagem), este script faz flood fill a partir de TODOS os pixels
ja transparentes, crescendo em direcao aos pixels que tem cor proxima
a cor-alvo (halo). Assim funciona quando o halo esta colado na silhueta
mas a borda da imagem ja esta transparente.

Estrategia:
  1. Detecta a cor de halo como a moda entre pixels opacos ADJACENTES
     a pixels transparentes.
  2. Flood fill BFS crescendo desde pixels ja transparentes, aceitando
     como novos transparentes apenas pixels cuja cor esta proxima a
     cor-alvo dentro de COLOR_TOLERANCE.

Uso:
    python tools/clean_sprite_halo.py <nome-do-arquivo-sem-dir>

Saida: <nome>_clean.png no mesmo diretorio.
"""

from PIL import Image
from pathlib import Path
from collections import Counter, deque
import sys

PROJECT_ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = PROJECT_ROOT / 'src' / 'entities' / 'pixel-art'

COLOR_TOLERANCE = 25


def color_distance(c1, c2):
    return ((c1[0] - c2[0]) ** 2 + (c1[1] - c2[1]) ** 2 + (c1[2] - c2[2]) ** 2) ** 0.5


def detect_halo_color(pixels, W, H):
    """Cor mais comum entre pixels opacos que sao vizinhos de transparentes."""
    counter = Counter()
    for y in range(H):
        for x in range(W):
            idx = y * W + x
            px = pixels[idx]
            if px[3] < 200:
                continue
            # Checa se tem vizinho transparente
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < W and 0 <= ny < H:
                    if pixels[ny * W + nx][3] < 32:
                        counter[px[:3]] += 1
                        break
    return counter.most_common(1)[0][0] if counter else None


def main():
    if len(sys.argv) != 2:
        print('Uso: python tools/clean_sprite_halo.py <arquivo.png>')
        sys.exit(1)

    source = ASSETS_DIR / sys.argv[1]
    if not source.exists():
        print(f'Arquivo nao encontrado: {source}')
        sys.exit(1)

    out = source.with_name(source.stem + '_clean' + source.suffix)

    img = Image.open(source).convert('RGBA')
    W, H = img.size
    pixels = list(img.getdata())

    halo = detect_halo_color(pixels, W, H)
    if halo is None:
        print('Nao detectei halo. Abortando.')
        return

    print(f'Cor de halo detectada: RGB{halo}')
    print(f'Tolerancia: {COLOR_TOLERANCE}')

    visited = [False] * (W * H)
    queue = deque()
    to_clear = []

    # Seed: todos os pixels ja transparentes
    for i, px in enumerate(pixels):
        if px[3] < 32:
            visited[i] = True
            x = i % W
            y = i // W
            queue.append((x, y))

    initial_seeds = sum(visited)
    print(f'Seeds iniciais (pixels transparentes): {initial_seeds}')

    # BFS: cresce para vizinhos opacos cuja cor esta proxima do halo
    while queue:
        x, y = queue.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < W and 0 <= ny < H:
                nidx = ny * W + nx
                if visited[nidx]:
                    continue
                px = pixels[nidx]
                if px[3] < 32:
                    visited[nidx] = True
                    queue.append((nx, ny))
                    continue
                if color_distance(px[:3], halo) <= COLOR_TOLERANCE:
                    visited[nidx] = True
                    to_clear.append(nidx)
                    queue.append((nx, ny))

    print(f'Pixels de halo removidos: {len(to_clear)}')

    new_pixels = pixels[:]
    for idx in to_clear:
        r, g, b, _ = new_pixels[idx]
        new_pixels[idx] = (r, g, b, 0)

    out_img = Image.new('RGBA', (W, H))
    out_img.putdata(new_pixels)
    out_img.save(out)
    print(f'Salvo: {out.name}')


if __name__ == '__main__':
    main()

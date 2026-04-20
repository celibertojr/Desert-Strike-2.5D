"""
Prepara um sprite cru de veiculo (base ou torre) para uso no jogo:
  1. Remove o fundo retangular (flood fill das bordas).
  2. Remove o halo colado na silhueta (flood fill crescendo da transparencia).
  3. Centraliza o resultado num canvas quadrado (default 256x256).

Uso:
    python tools/prep_vehicle_sprite.py <arquivo.png> [canvas_size]

Saida: <nome>_prepped.png no mesmo diretorio.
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


def detect_bg_color_borders(pixels, W, H):
    """Cor dominante entre pixels opacos nas bordas."""
    counter = Counter()
    for x in range(W):
        for y in (0, H - 1):
            px = pixels[y * W + x]
            if px[3] > 0:
                counter[px[:3]] += 1
    for y in range(H):
        for x in (0, W - 1):
            px = pixels[y * W + x]
            if px[3] > 0:
                counter[px[:3]] += 1
    return counter.most_common(1)[0][0] if counter else None


def flood_fill_from_borders(pixels, W, H, bg_color, tol):
    """Flood fill BFS a partir das bordas, marcando pixels proximos ao bg."""
    visited = [False] * (W * H)
    queue = deque()
    to_clear = []

    def is_bg(idx):
        px = pixels[idx]
        if px[3] == 0:
            return True
        return color_distance(px[:3], bg_color) <= tol

    # Seeds: bordas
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
    return to_clear


def detect_halo_color(pixels, W, H):
    """Cor mais comum entre opacos adjacentes a transparentes."""
    counter = Counter()
    for y in range(H):
        for x in range(W):
            idx = y * W + x
            px = pixels[idx]
            if px[3] < 200:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < W and 0 <= ny < H:
                    if pixels[ny * W + nx][3] < 32:
                        counter[px[:3]] += 1
                        break
    return counter.most_common(1)[0][0] if counter else None


def flood_fill_halo(pixels, W, H, halo_color, tol):
    """Flood fill crescendo dos pixels ja transparentes pra vizinhos opacos similares ao halo."""
    visited = [False] * (W * H)
    queue = deque()
    to_clear = []

    for i, px in enumerate(pixels):
        if px[3] < 32:
            visited[i] = True
            queue.append((i % W, i // W))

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
                if color_distance(px[:3], halo_color) <= tol:
                    visited[nidx] = True
                    to_clear.append(nidx)
                    queue.append((nx, ny))
    return to_clear


def main():
    if len(sys.argv) < 2:
        print('Uso: python tools/prep_vehicle_sprite.py <arquivo.png> [canvas_size]')
        sys.exit(1)

    source = ASSETS_DIR / sys.argv[1]
    if not source.exists():
        print(f'Arquivo nao encontrado: {source}')
        sys.exit(1)

    canvas_size = int(sys.argv[2]) if len(sys.argv) >= 3 else 256
    out = source.with_name(source.stem + '_prepped' + source.suffix)

    img = Image.open(source).convert('RGBA')
    W, H = img.size
    pixels = list(img.getdata())

    # Passo 1: remove fundo retangular
    bg = detect_bg_color_borders(pixels, W, H)
    if bg:
        print(f'[1/2] Fundo detectado: RGB{bg}')
        to_clear_bg = flood_fill_from_borders(pixels, W, H, bg, COLOR_TOLERANCE)
        for idx in to_clear_bg:
            r, g, b, _ = pixels[idx]
            pixels[idx] = (r, g, b, 0)
        print(f'      Pixels removidos: {len(to_clear_bg)}')
    else:
        print('[1/2] Sem cor de fundo detectada nas bordas (possivelmente ja limpo).')

    # Passo 2: remove halo colado na silhueta
    halo = detect_halo_color(pixels, W, H)
    if halo:
        print(f'[2/2] Halo detectado: RGB{halo}')
        to_clear_halo = flood_fill_halo(pixels, W, H, halo, COLOR_TOLERANCE)
        for idx in to_clear_halo:
            r, g, b, _ = pixels[idx]
            pixels[idx] = (r, g, b, 0)
        print(f'      Pixels removidos: {len(to_clear_halo)}')

    # Constroi imagem com silhueta limpa
    cleaned = Image.new('RGBA', (W, H))
    cleaned.putdata(pixels)

    # Centraliza em canvas quadrado
    bbox = cleaned.getbbox()
    if bbox:
        cropped = cleaned.crop(bbox)
        cw, ch = cropped.size
        final = Image.new('RGBA', (canvas_size, canvas_size), (0, 0, 0, 0))
        off_x = (canvas_size - cw) // 2
        off_y = (canvas_size - ch) // 2
        final.paste(cropped, (off_x, off_y), cropped)
        print(f'Conteudo cropped: {cropped.size}, centralizado em canvas {canvas_size}x{canvas_size} com offset ({off_x}, {off_y})')
    else:
        final = cleaned
        print('Nada opaco para centralizar (abortando).')

    final.save(out)
    print(f'Salvo: {out.name}')


if __name__ == '__main__':
    main()

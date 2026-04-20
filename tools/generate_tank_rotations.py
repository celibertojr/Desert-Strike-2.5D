"""
Gera 16 frames de rotacao da torre do tanque (default-tank.png).

Processo:
  1. Carrega a imagem fonte (1024x1024 RGBA).
  2. Constroi uma mascara que cobre a torre (elipse) + canhao (retangulo rotacionado).
  3. Extrai a torre como camada separada (pixels dentro da mascara).
  4. Inpinta o chassis limpo: pinta a regiao da torre com a cor media do anel
     de pixels ao redor, pra nao deixar o "buraco" aparente quando a torre girar.
  5. Rotaciona a torre em 16 angulos (passos de 22.5 graus) em torno do pivo.
  6. Compoe cada torre rotacionada sobre o chassis e salva como default-tank-rot-NN.png.

Debug outputs:
  - default-tank-debug-mask.png  : mascara sobreposta em vermelho (checar cobertura)
  - default-tank-debug-hull.png  : chassis sem torre (ver se o inpaint ficou ok)
  - default-tank-debug-turret.png: torre isolada (ver se sobrou chassis)
  - default-tank-debug-sheet.png : contact sheet 4x4 com todos os frames

Frame 00 = orientacao original. Frame N = rotacao CW de N*22.5 graus.

Os parametros TURRET_PIVOT / ELLIPSE / CANNON_TIP estao no topo e podem
ser ajustados pra calibrar.
"""

from PIL import Image, ImageDraw, ImageChops, ImageFilter
from pathlib import Path
import math

# === Caminhos ===
SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
ASSETS_DIR = PROJECT_ROOT / 'src' / 'entities' / 'pixel-art'
SOURCE = ASSETS_DIR / 'default-tank.png'

# === Parametros da torre (em coords da imagem 1024x1024, ajustar se preciso) ===
# Centro da torre / pivo de rotacao
TURRET_PIVOT = (560, 380)

# Elipse que cobre o dome da torre (largura, altura)
TURRET_ELLIPSE_SIZE = (300, 240)

# Ponta do canhao na orientacao original
CANNON_TIP = (205, 285)

# Largura do retangulo que cobre o canhao
CANNON_WIDTH = 90

# Offset vertical do canhao relativo ao pivo (canhao nasce um pouco acima do centro)
CANNON_OFFSET_FROM_PIVOT = (0, -25)

# === Saida ===
NUM_FRAMES = 16
OUT_PREFIX = 'default-tank-rot-'


def build_turret_mask(size):
    """Mascara L onde branco = pixels da torre (dome + canhao)."""
    mask = Image.new('L', size, 0)
    draw = ImageDraw.Draw(mask)

    # Elipse cobrindo o dome
    cx, cy = TURRET_PIVOT
    ew, eh = TURRET_ELLIPSE_SIZE
    draw.ellipse(
        [cx - ew / 2, cy - eh / 2, cx + ew / 2, cy + eh / 2],
        fill=255
    )

    # Retangulo rotacionado cobrindo o canhao.
    # Base do canhao = pivo + offset (canhao nasce mais acima que o centro da torre)
    # Extende da base ate a ponta, com um pouco de folga na ponta.
    px, py = TURRET_PIVOT
    ox, oy = CANNON_OFFSET_FROM_PIVOT
    base_x, base_y = px + ox, py + oy
    tx, ty = CANNON_TIP
    dx, dy = tx - base_x, ty - base_y
    length = math.hypot(dx, dy)
    if length > 0:
        # Estende um pouco alem da ponta pra pegar a "boca" do canhao
        ux, uy = dx / length, dy / length
        tip_x = tx + ux * 15
        tip_y = ty + uy * 15
        # Estende um pouco atras da base pra garantir sobreposicao com o dome
        back_x = base_x - ux * 40
        back_y = base_y - uy * 40
        # Vetor perpendicular unitario * meia-largura
        nx, ny = -uy, ux
        w = CANNON_WIDTH / 2
        poly = [
            (back_x + nx * w, back_y + ny * w),
            (back_x - nx * w, back_y - ny * w),
            (tip_x - nx * w, tip_y - ny * w),
            (tip_x + nx * w, tip_y + ny * w),
        ]
        draw.polygon(poly, fill=255)

    # Suaviza um pouco a borda pra nao ficar serrilhada
    mask = mask.filter(ImageFilter.GaussianBlur(radius=1.5))
    # Re-binariza soft: pixels > 128 viram 255, resto zero, mas com 1 pixel de transicao
    return mask


def inpaint_hull(source, mask):
    """
    Preenche a regiao da torre no chassis usando a cor media do anel
    de pixels imediatamente externo a mascara.
    """
    # Anel = dilatada - original
    dilated = mask.filter(ImageFilter.MaxFilter(size=31))
    ring = ImageChops.subtract(dilated, mask)

    pixels = list(source.getdata())
    ring_mask = list(ring.getdata())

    r_sum = g_sum = b_sum = n = 0
    for i, m in enumerate(ring_mask):
        if m > 128:
            px = pixels[i]
            if len(px) == 4 and px[3] < 32:
                continue  # pixel transparente, ignora
            r_sum += px[0]
            g_sum += px[1]
            b_sum += px[2]
            n += 1

    if n == 0:
        avg = (80, 70, 40, 255)
    else:
        avg = (r_sum // n, g_sum // n, b_sum // n, 255)

    print(f'  Cor media do anel (RGB): {avg[:3]}  (amostras: {n})')

    # Mascara de preenchimento: so onde a mascara da torre cobre E a fonte e opaca.
    # Assim nao pintamos marrom em areas transparentes (ex: canhao que se estende
    # alem da silhueta do tanque).
    source_alpha = source.getchannel('A')
    alpha_bin = source_alpha.point(lambda a: 255 if a > 32 else 0)
    fill_mask = ImageChops.multiply(mask, alpha_bin)

    hull = source.copy()
    fill = Image.new('RGBA', source.size, avg)
    hull.paste(fill, (0, 0), fill_mask)
    return hull


def extract_turret(source, mask):
    """Imagem RGBA contendo apenas os pixels da torre; resto transparente."""
    turret = Image.new('RGBA', source.size, (0, 0, 0, 0))
    turret.paste(source, (0, 0), mask)
    return turret


def rotate_around_pivot(image, angle_deg, pivot):
    """Rotaciona em torno do pivo (angulo em graus; positivo = CW na tela)."""
    # PIL.rotate e anti-horario, entao negamos pra ter CW positivo
    return image.rotate(
        -angle_deg,
        resample=Image.BICUBIC,
        center=pivot,
    )


def build_contact_sheet(frames, cols=4):
    """Monta uma grade cols x rows com todos os frames, em tamanho reduzido."""
    rows = (len(frames) + cols - 1) // cols
    thumb = 256
    sheet = Image.new('RGBA', (cols * thumb, rows * thumb), (20, 20, 20, 255))
    for idx, f in enumerate(frames):
        small = f.copy()
        small.thumbnail((thumb, thumb), Image.NEAREST)
        r, c = divmod(idx, cols)
        x = c * thumb + (thumb - small.width) // 2
        y = r * thumb + (thumb - small.height) // 2
        sheet.paste(small, (x, y), small)
        # Numera o frame pra leitura facil
        draw = ImageDraw.Draw(sheet)
        draw.text((c * thumb + 6, r * thumb + 6), f'{idx:02d}', fill=(255, 255, 0, 255))
    return sheet


def main():
    print(f'Carregando {SOURCE.name}...')
    source = Image.open(SOURCE).convert('RGBA')
    print(f'  Tamanho: {source.size}')

    mask = build_turret_mask(source.size)

    # Debug: mascara sobreposta em vermelho + marcadores do pivo e ponta do canhao
    debug_mask = source.copy()
    overlay = Image.new('RGBA', source.size, (255, 0, 0, 128))
    debug_mask.paste(overlay, (0, 0), mask)
    dd = ImageDraw.Draw(debug_mask)
    # Cross no pivo (ciano)
    px, py = TURRET_PIVOT
    dd.line([(px - 30, py), (px + 30, py)], fill=(0, 255, 255, 255), width=4)
    dd.line([(px, py - 30), (px, py + 30)], fill=(0, 255, 255, 255), width=4)
    dd.ellipse([px - 6, py - 6, px + 6, py + 6], fill=(0, 255, 255, 255))
    # Cross na ponta do canhao (amarelo)
    tx, ty = CANNON_TIP
    dd.line([(tx - 30, ty), (tx + 30, ty)], fill=(255, 255, 0, 255), width=4)
    dd.line([(tx, ty - 30), (tx, ty + 30)], fill=(255, 255, 0, 255), width=4)
    dd.ellipse([tx - 6, ty - 6, tx + 6, ty + 6], fill=(255, 255, 0, 255))
    debug_mask_path = ASSETS_DIR / 'default-tank-debug-mask.png'
    debug_mask.save(debug_mask_path)
    print(f'  -> {debug_mask_path.name}')

    # Chassis sem torre (inpaint)
    hull = inpaint_hull(source, mask)
    hull_path = ASSETS_DIR / 'default-tank-debug-hull.png'
    hull.save(hull_path)
    print(f'  -> {hull_path.name}')

    # Torre isolada
    turret = extract_turret(source, mask)
    turret_path = ASSETS_DIR / 'default-tank-debug-turret.png'
    turret.save(turret_path)
    print(f'  -> {turret_path.name}')

    # Gera os 16 frames compostos
    print(f'Gerando {NUM_FRAMES} frames...')
    frames = []
    for i in range(NUM_FRAMES):
        angle = i * (360.0 / NUM_FRAMES)
        rotated_turret = rotate_around_pivot(turret, angle, TURRET_PIVOT)
        frame = hull.copy()
        frame.alpha_composite(rotated_turret)
        out_file = ASSETS_DIR / f'{OUT_PREFIX}{i:02d}.png'
        frame.save(out_file)
        frames.append(frame)
        print(f'  Frame {i:02d}  angulo={angle:6.1f}  -> {out_file.name}')

    # Contact sheet pra analise rapida
    sheet = build_contact_sheet(frames)
    sheet_path = ASSETS_DIR / 'default-tank-debug-sheet.png'
    sheet.save(sheet_path)
    print(f'  -> {sheet_path.name}')

    print('Concluido.')


if __name__ == '__main__':
    main()

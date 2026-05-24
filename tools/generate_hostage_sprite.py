"""
Gera sprite de pixel art do refém (hostage) para Desert Strike.
Canvas de 64x64 pixels com fundo transparente, exibido em ~42x42 no jogo.
"""

from PIL import Image, ImageDraw
import os

OUT_PATH = os.path.join(os.path.dirname(__file__), '..', 'src', 'entities', 'pixel-art', 'hostage.png')
PREVIEW_PATH = os.path.join(os.path.dirname(__file__), '..', 'hostage_preview.png')

SIZE = 64

# Paleta de cores
SKIN       = (220, 175, 130, 255)
SKIN_DARK  = (185, 140, 100, 255)
SKIN_SH    = (160, 115,  80, 255)
HAIR       = ( 60,  35,  15, 255)
SHIRT      = ( 70, 100, 150, 255)
SHIRT_D    = ( 50,  75, 115, 255)
SHIRT_SH   = ( 35,  55,  90, 255)
PANTS      = (130, 115,  70, 255)
PANTS_D    = (100,  88,  50, 255)
SHOE       = ( 40,  28,  15, 255)
SHOE_D     = ( 25,  18,   8, 255)
ROPE       = (140, 100,  30, 255)
ROPE_D     = (100,  70,  20, 255)
WHITE_EYE  = (240, 235, 225, 255)
IRIS       = ( 60,  40,  15, 255)
PUPIL      = ( 10,   8,   5, 255)
BROW       = ( 50,  30,  10, 255)
MOUTH      = (160,  60,  45, 255)
OUTLINE    = ( 20,  15,   8, 200)
T          = (  0,   0,   0,   0)  # transparente

# Grade de pixels — 64×64 — cada célula = 1 pixel
# Construída como lista de strings com códigos de cor

def build_sprite():
    img = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    d = img.load()

    def px(x, y, color):
        if 0 <= x < SIZE and 0 <= y < SIZE:
            d[x, y] = color

    def rect(x0, y0, x1, y1, color):
        for x in range(x0, x1+1):
            for y in range(y0, y1+1):
                px(x, y, color)

    def hline(y, x0, x1, color):
        for x in range(x0, x1+1):
            px(x, y, color)

    def vline(x, y0, y1, color):
        for y in range(y0, y1+1):
            px(x, y, color)

    # --------------- SAPATOS ---------------
    # pé esquerdo
    rect(24, 57, 29, 59, SHOE)
    rect(24, 59, 30, 60, SHOE_D)
    # pé direito
    rect(34, 57, 39, 59, SHOE)
    rect(33, 59, 39, 60, SHOE_D)

    # --------------- PERNAS ---------------
    # perna esquerda
    rect(25, 46, 29, 57, PANTS)
    vline(25, 46, 57, PANTS_D)
    hline(52, 25, 29, PANTS_D)
    # perna direita
    rect(34, 46, 38, 57, PANTS)
    vline(38, 46, 57, PANTS_D)
    hline(52, 34, 38, PANTS_D)
    # cós das calças
    rect(24, 44, 39, 47, PANTS_D)
    hline(44, 24, 39, OUTLINE)

    # --------------- CORPO ---------------
    rect(23, 28, 40, 45, SHIRT)
    # sombra lateral esquerda
    vline(23, 28, 45, SHIRT_SH)
    vline(24, 28, 45, SHIRT_D)
    # sombra lateral direita
    vline(40, 28, 45, SHIRT_SH)
    # highlight
    vline(37, 29, 38, SHIRT)
    # contorno superior
    hline(28, 23, 40, OUTLINE)

    # detalhe da camisa — linha central (botões)
    for y in [31, 35, 39]:
        px(31, y, SHIRT_D)
        px(32, y, SHIRT_D)

    # corda no corpo (horizontal)
    hline(36, 23, 40, ROPE)
    hline(37, 23, 40, ROPE_D)

    # --------------- BRAÇOS ---------------
    # braço esquerdo — levantado
    rect(14, 18, 22, 25, SHIRT)
    vline(14, 18, 25, SHIRT_SH)
    # pulso/mão esquerda
    rect(11, 12, 17, 19, SKIN)
    vline(11, 12, 19, SKIN_SH)
    # corda pulso esquerdo
    rect(10, 15, 17, 17, ROPE)

    # braço direito — levantado
    rect(41, 18, 49, 25, SHIRT)
    vline(49, 18, 25, SHIRT_SH)
    # pulso/mão direita
    rect(46, 12, 52, 19, SKIN)
    vline(52, 12, 19, SKIN_SH)
    # corda pulso direito
    rect(46, 15, 53, 17, ROPE)

    # dedos (esquerda)
    px(10, 11, SKIN); px(11, 10, SKIN); px(13, 10, SKIN); px(15, 10, SKIN)
    px(10, 12, SKIN_DARK); px(12, 10, SKIN_DARK)
    # dedos (direita)
    px(53, 11, SKIN); px(52, 10, SKIN); px(50, 10, SKIN); px(48, 10, SKIN)
    px(53, 12, SKIN_DARK); px(51, 10, SKIN_DARK)

    # --------------- PESCOÇO ---------------
    rect(29, 22, 34, 29, SKIN)
    vline(29, 22, 29, SKIN_DARK)
    vline(34, 22, 29, SKIN_SH)

    # --------------- CABEÇA ---------------
    # base oval
    rect(26, 8, 37, 23, SKIN)
    # arredondar cantos
    for cx, cy in [(26,8),(26,9),(37,8),(37,9)]:
        px(cx, cy, T)
    px(26, 8, T); px(27, 8, T); px(36, 8, T); px(37, 8, T)
    px(26, 22, T); px(27, 22, T); px(36, 22, T); px(37, 22, T)
    # sombra lateral
    vline(26, 10, 21, SKIN_DARK)
    vline(27, 10, 21, SKIN_DARK)
    # highlight esquerdo
    vline(36, 10, 16, SKIN)
    hline(9, 28, 35, SKIN)
    # orelha esquerda
    rect(24, 13, 27, 17, SKIN_DARK)
    # orelha direita
    rect(36, 13, 39, 17, SKIN_DARK)
    px(39, 13, SKIN_SH); px(39, 17, SKIN_SH)

    # --------------- CABELO ---------------
    rect(27, 5, 36, 10, HAIR)
    rect(26, 7, 37, 9, HAIR)
    # topo irregular
    px(28, 4, HAIR); px(29, 4, HAIR); px(31, 3, HAIR); px(33, 4, HAIR); px(35, 4, HAIR)
    px(27, 6, HAIR); px(37, 6, HAIR)

    # sobrancelhas franzidas
    hline(11, 27, 29, BROW)
    hline(11, 33, 35, BROW)
    px(27, 12, BROW); px(35, 12, BROW)  # angulo franzido

    # --------------- OLHOS ---------------
    # olho esquerdo
    rect(27, 13, 30, 16, WHITE_EYE)
    rect(28, 13, 29, 16, IRIS)
    px(28, 14, PUPIL); px(29, 14, PUPIL)
    px(27, 16, SKIN); px(30, 16, SKIN)
    px(27, 13, SKIN); px(30, 13, SKIN)
    # brilho
    px(27, 13, WHITE_EYE); px(28, 13, WHITE_EYE)

    # olho direito
    rect(33, 13, 36, 16, WHITE_EYE)
    rect(34, 13, 35, 16, IRIS)
    px(34, 14, PUPIL); px(35, 14, PUPIL)
    px(33, 16, SKIN); px(36, 16, SKIN)
    px(33, 13, SKIN); px(36, 13, SKIN)
    # brilho
    px(33, 13, WHITE_EYE); px(34, 13, WHITE_EYE)

    # nariz
    px(31, 17, SKIN_DARK); px(32, 17, SKIN_DARK)
    px(30, 18, SKIN_DARK); px(33, 18, SKIN_DARK)

    # boca aberta / gritando
    rect(29, 19, 34, 21, MOUTH)
    hline(19, 29, 34, SKIN_DARK)  # lábio superior
    hline(21, 29, 34, SKIN_DARK)  # lábio inferior
    # dentes
    for x in [29, 30, 31, 32, 33, 34]:
        px(x, 19, (230, 220, 205, 255))

    # --------------- CONTORNO GERAL ---------------
    outline_pixels = [
        # cabeça
        *[(x, 8) for x in range(28, 36)],
        *[(x, 23) for x in range(28, 36)],
        (26, 10), (26, 11), (25, 12), (25, 13),
        (37, 10), (37, 11), (38, 12), (38, 13),
        # pescoço
        (28, 22), (35, 22),
        # ombros
        (22, 27), (22, 28), (41, 27), (41, 28),
        # corpo lateral
        *[(22, y) for y in range(28, 46)],
        *[(41, y) for y in range(28, 46)],
        # cós
        *[(x, 43) for x in range(23, 41)],
        # pernas
        *[(24, y) for y in range(44, 58)],
        *[(30, y) for y in range(44, 58)],
        *[(33, y) for y in range(44, 58)],
        *[(39, y) for y in range(44, 58)],
    ]
    for ox, oy in outline_pixels:
        if 0 <= ox < SIZE and 0 <= oy < SIZE:
            r, g, b, a = d[ox, oy]
            if a > 0:
                d[ox, oy] = OUTLINE

    return img

img = build_sprite()

# Salva sprite final
img.save(OUT_PATH)
print(f"Sprite salvo: {OUT_PATH}")

# Salva preview 8x ampliado
preview = img.resize((SIZE * 8, SIZE * 8), Image.NEAREST)
preview.save(PREVIEW_PATH)
print(f"Preview salvo: {PREVIEW_PATH}")

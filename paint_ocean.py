"""Paint the original, vertically repeating pixel-art flight map."""

import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter


SIZE = (180, 228)
RNG = random.Random(610)
ISLANDS = (
    [(125, 64), (130, 58), (130, 51), (136, 48), (142, 39), (151, 36), (156, 30),
     (169, 30), (179, 34), (184, 42), (192, 46), (197, 58), (200, 74), (187, 89),
     (169, 91), (165, 87), (156, 88), (148, 80), (141, 79), (139, 75), (133, 74), (130, 69)],
    [(-14, 114), (2, 109), (10, 112), (14, 110), (19, 114), (27, 116), (32, 122),
     (41, 126), (42, 135), (53, 141), (55, 152), (52, 157), (54, 164), (45, 171),
     (41, 171), (35, 179), (26, 177), (22, 182), (12, 182), (5, 190), (-7, 197)],
    [(153, 164), (163, 162), (168, 164), (178, 159), (189, 160), (188, 207),
     (180, 205), (175, 200), (163, 201), (160, 194), (152, 194), (149, 187),
     (142, 183), (143, 174), (149, 173)],
    [(54, 29), (56, 26), (58, 26), (60, 29), (61, 33), (58, 34), (54, 32)],
    [(116, 96), (120, 96), (123, 98), (122, 104), (118, 106), (113, 102)],
    [(57, 187), (60, 185), (64, 185), (67, 188), (65, 193), (61, 193), (58, 190)],
    [(139, 206), (144, 206), (146, 209), (145, 212), (140, 212), (137, 210)],
)


def noise_grid(width, height):
    grid = Image.new("L", (width, height + 2))
    pixels = grid.load()
    for y in range(height):
        for x in range(width):
            pixels[x, y + 1] = RNG.randrange(256)
    for x in range(width):
        pixels[x, 0] = pixels[x, height]
        pixels[x, height + 1] = pixels[x, 1]
    step = 12
    whole = grid.resize((SIZE[0], SIZE[1] + step * 2), Image.Resampling.BICUBIC)
    return whole.crop((0, step, SIZE[0], SIZE[1] + step))


def blend(color, tint, weight):
    return tuple(round(base * (1 - weight) + add * weight) for base, add in zip(color, tint))


def paint():
    width, height = SIZE
    ocean = Image.new("RGB", SIZE)
    mask = Image.new("L", SIZE)
    contour = ImageDraw.Draw(mask)
    for island in ISLANDS:
        contour.polygon(island, fill=255)
    land = mask.load()
    near_shore = mask.filter(ImageFilter.MaxFilter(13)).load()
    reef = mask.filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.GaussianBlur(3)).load()
    near_sand = mask.filter(ImageFilter.MaxFilter(5)).load()
    grass = mask.filter(ImageFilter.MinFilter(7)).load()
    core = mask.filter(ImageFilter.MinFilter(15)).load()
    broad, ripple, terrain = (noise_grid(10, 12).load(), noise_grid(40, 119).load(), noise_grid(36, 44).load())
    water_colors = [(15, 77, 122), (16, 81, 130), (17, 86, 138), (17, 91, 143), (21, 100, 149)]
    land_colors = [(36, 100, 89), (43, 120, 94), (54, 139, 98), (72, 155, 101), (95, 171, 109)]
    dst = ocean.load()
    for y in range(height):
        for x in range(width):
            grain = RNG.randrange(-15, 16)
            water = (broad[x, y] * 0.45 + ripple[x, y] * 0.55 + grain) / 51
            shade = max(0, min(4, int(water)))
            color = water_colors[shade]
            if reef[x, y]:
                color = blend(color, (31, 148, 169), reef[x, y] / 510)
            if near_shore[x, y]:
                color = blend(color, (55, 187, 175), .36 + ripple[x, y] / 935)
            if near_sand[x, y]:
                color = blend(color, (167, 232, 193), .52 + ripple[x, y] / 940)
            if land[x, y]:
                inland = terrain[x, y]
                if grass[x, y]:
                    green = int((inland + ripple[x, y] * .22 + grain) / 63)
                    color = land_colors[min(4, max(0, green))]
                    if core[x, y] and inland < 85:
                        color = blend(color, (11, 53, 62), .23)
                else:
                    color = (247, 215, 150) if inland > 119 else (217, 186, 130)
            dst[x, y] = color

    flecks = ImageDraw.Draw(ocean, "RGBA")
    for _ in range(326):
        x, y = RNG.randrange(width - 4), RNG.randrange(height)
        if not land[x, y] and not near_sand[x, y]:
            color = (139, 219, 237, RNG.randrange(19, 82))
            flecks.line((x, y, x + RNG.choice([1, 2, 3, 5]), y), fill=color)
    for _ in range(310):
        x, y = RNG.randrange(2, width - 2), RNG.randrange(2, height - 2)
        if core[x, y]:
            flecks.rectangle((x, y, x + 1, y + 1), fill=(26, 74, 67, 65))
            flecks.point((x, y), fill=(177, 207, 138, 83))

    add_cloud(ocean, [(13, 31, 11, 5), (27, 28, 14, 8), (42, 35, 15, 5), (6, 36, 10, 5)])
    add_cloud(ocean, [(158, 127, 15, 7), (170, 122, 15, 8), (175, 130, 12, 5)])
    add_cloud(ocean, [(21, 195, 15, 6), (12, 191, 12, 5), (30, 199, 12, 5)])
    return ocean


def add_cloud(ocean, lobes):
    for offset_x, offset_y, shade, alpha in (
        (3, 5, (9, 64, 107), .38),
        (0, 1, (148, 215, 229), .70),
        (-1, -1, (216, 246, 240), .81),
    ):
        plume = Image.new("L", SIZE)
        draw = ImageDraw.Draw(plume)
        for x, y, rx, ry in lobes:
            draw.ellipse((x - rx + offset_x, y - ry + offset_y, x + rx + offset_x, y + ry + offset_y), fill=230)
        alpha_mask = plume.filter(ImageFilter.GaussianBlur(1.1)).point(
            lambda opacity: round(opacity / 16) * round(16 * alpha)
        )
        ocean.paste(shade, (0, 0, *SIZE), alpha_mask)


if __name__ == "__main__":
    paint().save(Path(__file__).resolve().parent / "assets" / "flight-route.webp", lossless=True)

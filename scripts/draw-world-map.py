"""Draw the atlas raster in a 1500 × 1020 coordinate plane with Pillow.

The reference supplied with the atlas revision guides the layout of coasts,
settlements and crossings. Place names and routes are checked against
https://mushokutensei.fandom.com/wiki/World_Map.
"""

from math import ceil, hypot
from pathlib import Path
from random import Random

from PIL import Image, ImageChops, ImageDraw, ImageFilter

WIDTH, HEIGHT = 1500, 1020
SIZE = WIDTH, HEIGHT
RNG = Random(417)

LAND = {
    'central': ([(52, 85), (111, 87), (139, 116), (187, 119), (221, 105),
                 (255, 101), (281, 79), (348, 84), (382, 94), (419, 76),
                 (460, 87), (495, 100), (526, 80), (565, 68), (587, 83),
                 (573, 104), (607, 132), (652, 150), (717, 159), (745, 142),
                 (785, 136), (807, 128), (785, 154), (754, 165), (740, 208),
                 (721, 250), (710, 284), (686, 314), (674, 334), (649, 352),
                 (633, 390), (613, 410), (604, 437), (615, 454), (606, 484),
                 (605, 526), (622, 560), (624, 602), (614, 634), (634, 672),
                 (640, 717), (668, 739), (682, 766), (710, 807), (742, 839),
                 (788, 855), (827, 867), (852, 882), (828, 901), (774, 894),
                 (734, 884), (698, 874), (667, 852), (624, 831), (578, 822),
                 (535, 805), (491, 796), (460, 772), (430, 761), (425, 733),
                 (394, 712), (372, 686), (366, 654), (345, 627), (320, 601),
                 (291, 576), (264, 552), (239, 532), (216, 511), (204, 485),
                 (199, 461), (180, 448), (158, 432), (159, 404), (148, 384),
                 (134, 370), (110, 345), (93, 318), (95, 291), (89, 266),
                 (99, 242), (99, 213), (84, 193), (76, 169), (78, 142),
                 (70, 123), (52, 109)], (158, 166, 112)),
    'demon': ([(1068, 124), (1106, 120), (1152, 104), (1192, 111), (1230, 116),
               (1272, 105), (1331, 111), (1375, 133), (1432, 131), (1460, 120),
               (1462, 154), (1447, 179), (1439, 204), (1456, 235), (1431, 279),
               (1435, 319), (1416, 350), (1427, 383), (1415, 426), (1395, 466),
               (1400, 499), (1368, 525), (1356, 550), (1345, 576), (1326, 571),
               (1306, 547), (1282, 529), (1266, 506), (1225, 498), (1209, 479),
               (1200, 445), (1173, 419), (1151, 394), (1158, 374), (1131, 353),
               (1118, 313), (1114, 274), (1101, 241), (1078, 214), (1070, 173),
               (1055, 148)], (190, 138, 99)),
    'millis': ([(1306, 589), (1331, 592), (1338, 614), (1362, 632), (1380, 675),
                (1400, 705), (1431, 729), (1412, 769), (1374, 801), (1340, 831),
                (1302, 836), (1270, 861), (1220, 875), (1191, 869), (1160, 891),
                (1110, 889), (1072, 906), (1027, 899), (986, 919), (957, 901),
                (917, 900), (888, 887), (909, 869), (952, 858), (993, 828),
                (1038, 817), (1070, 785), (1119, 777), (1153, 743), (1198, 734),
                (1229, 702), (1260, 684), (1283, 657), (1303, 643), (1300, 623)],
               (150, 163, 104)),
    'begaritt': ([(74, 584), (102, 590), (127, 615), (160, 625), (181, 665),
                  (198, 694), (220, 735), (244, 765), (288, 796), (310, 822),
                  (347, 828), (370, 848), (413, 866), (467, 868), (511, 889),
                  (556, 890), (597, 904), (622, 923), (576, 930), (539, 933),
                  (484, 949), (450, 953), (410, 973), (365, 960), (315, 974),
                  (273, 963), (231, 968), (183, 957), (157, 932), (128, 915),
                  (125, 886), (109, 855), (100, 825), (108, 796), (92, 756),
                  (72, 729), (65, 693), (56, 668), (67, 626), (55, 605)],
                 (206, 177, 119)),
    'divine': ([(816, 113), (844, 85), (888, 71), (926, 55), (971, 63),
                (1017, 82), (1056, 86), (1075, 102), (1035, 113), (987, 102),
                (943, 106), (912, 103), (860, 116), (836, 129)], (207, 200, 169)),
}

# These outcrops sit at the straits and continental shelves shown in the reference.
ISLANDS = [
    (159, 630, 10, 5), (177, 618, 8, 5), (187, 603, 5, 5), (207, 592, 11, 6),
    (225, 575, 7, 5), (235, 574, 5, 3), (250, 559, 11, 6), (258, 551, 5, 4),
    (724, 253, 8, 5), (736, 246, 5, 4), (747, 237, 10, 6), (753, 231, 4, 4),
    (760, 224, 11, 7), (778, 214, 20, 10), (800, 201, 6, 5), (810, 188, 12, 6),
    (792, 175, 8, 5), (808, 162, 10, 5), (817, 145, 5, 3), (832, 137, 7, 4),
    (1126, 100, 7, 4), (1099, 105, 6, 3),
    (1242, 514, 11, 6), (1257, 522, 6, 4), (1268, 532, 7, 4),
    (1302, 570, 6, 4), (1324, 579, 6, 3), (1336, 584, 4, 2),
    (797, 851, 11, 6), (821, 857, 8, 5), (843, 860, 12, 5), (862, 865, 6, 4),
    (878, 856, 11, 6), (897, 853, 6, 4), (913, 846, 9, 4), (936, 844, 11, 6),
    (646, 894, 9, 11), (660, 905, 5, 7), (673, 891, 6, 6),
]

ROADS = [
    [(170, 347), (188, 369), (207, 387), (214, 424), (224, 450), (245, 481),
     (248, 511), (272, 538), (301, 556), (336, 578), (364, 578), (390, 565),
     (421, 543), (447, 547), (481, 565), (509, 563), (542, 595), (548, 626),
     (567, 653), (594, 683), (619, 715), (649, 753), (681, 801), (717, 831),
     (745, 873), (781, 879), (804, 877), (835, 885)],
    [(170, 347), (190, 330), (217, 319), (239, 295), (248, 279), (258, 274)],
    [(542, 595), (564, 574), (572, 557), (580, 542)],
    [(548, 626), (570, 622), (595, 609)],
    [(594, 683), (615, 681)],
    [(1314, 609), (1322, 635), (1325, 665), (1323, 698), (1311, 722),
     (1301, 750), (1284, 774), (1273, 794), (1256, 824), (1246, 831),
     (1215, 826), (1185, 834), (1150, 835), (1127, 847), (1108, 847),
     (1083, 858), (1058, 851), (1034, 863), (1016, 879), (991, 884),
     (965, 879), (929, 887), (906, 885)],
    [(1325, 665), (1345, 660), (1364, 672)],
]

TRAILS = [
    [(1318, 135), (1344, 134), (1366, 147), (1382, 163), (1387, 191),
     (1377, 223), (1359, 249), (1331, 282), (1316, 311), (1321, 347),
     (1344, 380), (1351, 415), (1356, 451), (1358, 484), (1348, 521), (1341, 557)],
    [(1074, 145), (1097, 156), (1101, 184), (1127, 211), (1145, 212)],
    [(422, 910), (437, 923), (425, 945)],
    [(221, 112), (226, 134), (245, 142), (259, 155), (288, 151), (304, 127), (305, 105)],
]

CROSSINGS = [
    [(835, 885), (852, 890), (881, 891), (906, 885)],
    [(1341, 557), (1341, 578), (1330, 592), (1314, 609)],
    [(242, 532), (224, 558), (207, 582), (179, 604), (139, 624)],
]


def closed(points):
    return [*points, points[0]]


def rugged(points, amplitude):
    result = []
    for start, end in zip(points, closed(points)[1:]):
        dx, dy = end[0] - start[0], end[1] - start[1]
        length = hypot(dx, dy)
        steps = max(1, ceil(length / 8))
        for step in range(steps):
            ratio = step / steps
            offset = RNG.uniform(-amplitude, amplitude) if step else 0
            result.append((start[0] + dx * ratio - dy / length * offset,
                           start[1] + dy * ratio + dx / length * offset))
    return result


def rock_outline(x, y, rx, ry):
    return [(x-rx, y), (x-rx*.53, y-ry*.79), (x+rx*.32, y-ry),
            (x+rx, y-ry*.15), (x+rx*.66, y+ry*.61), (x-rx*.2, y+ry)]


def dashed(draw, points, on, off, color, width):
    remaining = on
    visible = True
    for start, end in zip(points, points[1:]):
        dx, dy = end[0] - start[0], end[1] - start[1]
        length = hypot(dx, dy)
        distance = 0
        while distance < length:
            stop = min(length, distance + remaining)
            if visible:
                draw.line((start[0] + dx * distance / length, start[1] + dy * distance / length,
                           start[0] + dx * stop / length, start[1] + dy * stop / length),
                          fill=color, width=width)
            remaining -= stop - distance
            distance = stop
            if remaining < .001:
                visible = not visible
                remaining = on if visible else off


def paint_terrain(image, land_mask, points, color, fade=14):
    mask = Image.new('L', SIZE)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    mask = ImageChops.multiply(land_mask, mask.filter(ImageFilter.GaussianBlur(fade)))
    image.paste(color, mask=mask)


def ridge(draw, points, snow=False):
    peaks = []
    for start, end in zip(points, points[1:]):
        steps = max(2, ceil(hypot(end[0]-start[0], end[1]-start[1])/9))
        for step in range(steps):
            ratio = step / steps
            x = start[0] + (end[0]-start[0])*ratio + RNG.uniform(-7, 7)
            y = start[1] + (end[1]-start[1])*ratio + RNG.uniform(-8, 8)
            peaks.append((x, y, RNG.uniform(7, 19), RNG.uniform(10, 29)))
    for x, y, width, height in sorted(peaks, key=lambda peak: peak[1]):
        side = [(x-width, y+height*.25), (x-width*.53, y-height*.15), (x, y-height),
                (x+width*.41, y-height*.27), (x+width, y+height*.22), (x+width*.26, y+height*.4)]
        draw.polygon(side, fill=(225, 221, 191, 238) if snow else (210, 182, 129, 226))
        draw.line(closed(side), fill=(60, 58, 43, 215), width=1)
        draw.polygon([side[2], (x+width*.12, y-height*.18), (x-width*.03, y+height*.25), side[-1],
                      side[-2], side[-3]], fill=(93, 82, 60, 201))
        if snow:
            draw.line([side[1], (x-width*.22, y-height*.29), (x+width*.1, y-height*.47), side[3]],
                      fill=(237, 232, 209, 211), width=2)


def woodland(draw, land, x, y, sx, sy, count, conifers=False):
    for _ in range(count):
        px, py = round(RNG.gauss(x, sx)), round(RNG.gauss(y, sy))
        if not (0 <= px < WIDTH and 0 <= py < HEIGHT and land.getpixel((px, py))):
            continue
        radius = RNG.uniform(1.5, 3.7)
        color = (49, 78, 54, RNG.randrange(80, 187))
        if conifers:
            draw.polygon([(px, py-radius*2.4), (px-radius, py), (px+radius, py)], fill=color)
        else:
            draw.ellipse((px-radius, py-radius*1.4, px+radius, py+radius*.3), fill=color)
        draw.line((px, py, px, py+radius*.6), fill=(77, 66, 42, 148))


def lake(draw, points):
    shore = rugged(points, 1.4)
    draw.polygon(shore, fill=(109, 152, 148, 255))
    draw.line(closed(shore), fill=(47, 81, 86, 255), width=2)


def draw_map():
    image = Image.new('RGBA', SIZE)
    land_mask = Image.new('L', SIZE)
    land_draw = ImageDraw.Draw(land_mask)
    ink = ImageDraw.Draw(image)
    shapes = [(rugged(points, 4), color) for points, color in LAND.values()]
    shapes.extend((rugged(rock_outline(*island), 1.3), (168, 153, 113)) for island in ISLANDS)

    for points, _ in shapes:
        land_draw.polygon(points, fill=255)
    for width, color in [(22, (102, 153, 150, 17)), (13, (104, 155, 145, 41)), (6, (119, 162, 146, 92))]:
        for points, _ in shapes:
            ink.line(closed(points), fill=color, width=width, joint='curve')
    for points, color in shapes:
        ink.polygon(points, fill=(*color, 255))

    paint_terrain(image, land_mask, [(36, 52), (670, 39), (814, 122), (695, 231),
                  (590, 271), (509, 241), (436, 284), (354, 264), (286, 250),
                  (226, 216), (150, 193), (64, 182)], (200, 208, 186, 255), 22)
    paint_terrain(image, land_mask, [(346, 354), (449, 320), (552, 345), (600, 391),
                  (584, 472), (604, 522), (532, 526), (463, 501), (420, 518),
                  (361, 487)], (163, 135, 93, 255), 17)
    paint_terrain(image, land_mask, [(398, 615), (532, 644), (631, 760), (729, 881),
                  (530, 849), (422, 783)], (122, 147, 94, 255), 19)
    paint_terrain(image, land_mask, [(1120, 174), (1280, 153), (1405, 202), (1411, 314),
                  (1354, 352), (1386, 481), (1241, 477), (1175, 355)], (162, 114, 79, 255), 21)
    paint_terrain(image, land_mask, [(1111, 720), (1223, 662), (1314, 628), (1396, 677),
                  (1420, 758), (1343, 811), (1221, 829), (1164, 796)], (109, 145, 91, 255), 16)

    details = Image.new('RGBA', SIZE)
    pen = ImageDraw.Draw(details)
    for points, _ in shapes:
        pen.line(closed(points), fill=(51, 60, 48, 241), width=2)
    for x, y, sx, sy, number, conifers in [
        (194, 256, 48, 26, 180, False), (430, 214, 80, 40, 221, True),
        (593, 236, 58, 38, 168, True), (723, 234, 33, 33, 72, True),
        (244, 419, 32, 52, 112, False), (429, 659, 52, 35, 230, True),
        (513, 741, 51, 39, 224, True), (1224, 746, 64, 38, 340, False),
        (1320, 693, 44, 46, 330, True), (1150, 838, 46, 25, 104, False),
        (276, 886, 37, 32, 153, False), (480, 900, 38, 15, 90, False),
        (1177, 231, 25, 39, 84, True), (1356, 347, 32, 38, 133, True),
    ]:
        woodland(pen, land_mask, x, y, sx, sy, number, conifers)

    for points, snow in [
        ([(114, 184), (148, 204), (213, 222), (274, 242), (323, 267), (361, 291)], True),
        ([(299, 129), (325, 157), (324, 187)], True),
        ([(350, 277), (346, 332), (361, 391), (369, 436), (385, 492), (382, 534)], False),
        ([(358, 289), (411, 303), (455, 318), (498, 335), (542, 358), (605, 370)], True),
        ([(647, 211), (660, 247), (660, 277)], True),
        ([(463, 621), (509, 657), (539, 712), (591, 748), (658, 795)], False),
        ([(855, 101), (902, 87), (950, 86), (1034, 100)], True),
        ([(1215, 217), (1260, 232), (1320, 214), (1354, 218)], False),
        ([(1176, 296), (1203, 334), (1231, 372), (1249, 411)], False),
        ([(1362, 309), (1380, 344), (1392, 375)], False),
        ([(1300, 445), (1316, 472), (1313, 505)], False),
        ([(1150, 780), (1184, 794), (1219, 807), (1242, 817), (1296, 825), (1330, 842)], True),
        ([(145, 735), (167, 750), (203, 773), (230, 807), (246, 834)], False),
        ([(129, 815), (162, 832), (213, 857), (248, 854)], False),
        ([(362, 860), (403, 880), (440, 893)], False),
    ]:
        ridge(pen, points, snow)

    for points in [
        [(1238, 284), (1260, 277), (1282, 291), (1286, 311), (1302, 325), (1300, 334),
         (1282, 332), (1262, 311), (1246, 308)],
        [(153, 798), (174, 789), (197, 802), (190, 821), (163, 820), (147, 809)],
        [(1102, 819), (1124, 807), (1145, 815), (1137, 827), (1108, 832)],
        [(1058, 861), (1076, 857), (1086, 869), (1072, 880), (1052, 876)],
    ]:
        lake(pen, points)

    for road in ROADS:
        pen.line(road, fill=(81, 64, 40, 226), width=6, joint='curve')
        pen.line(road, fill=(242, 212, 147, 255), width=3, joint='curve')
    for trail in TRAILS:
        pen.line(trail, fill=(95, 65, 44, 173), width=3, joint='curve')
        dashed(pen, trail, 7, 4, (231, 192, 127, 222), 2)
    for crossing in CROSSINGS:
        dashed(pen, crossing, 5, 4, (155, 216, 222, 249), 2)

    for _ in range(740):
        x, y = RNG.randrange(16, WIDTH-26), RNG.randrange(21, HEIGHT-21)
        if not land_mask.getpixel((x, y)):
            pen.arc((x, y, x+RNG.randrange(5, 17), y+4), 190, 350, fill=(123, 176, 173, 34))

    image.alpha_composite(details)
    pixels = image.load()
    for y in range(HEIGHT):
        for x in range(WIDTH):
            r, g, b, alpha = pixels[x, y]
            if alpha == 255:
                tone = RNG.randrange(-10, 11)
                pixels[x, y] = (max(0, min(255, r+tone)), max(0, min(255, g+tone)),
                                max(0, min(255, b+tone)), alpha)
    output = Path(__file__).resolve().parents[1] / 'src' / 'assets' / 'world-map.webp'
    image.save(output, 'WEBP', quality=90, method=6)
    land = Image.new('RGBA', SIZE, (255, 255, 255, 0))
    land.putalpha(land_mask)
    land.save(output.with_name('world-land-mask.png'), optimize=True)


if __name__ == '__main__':
    draw_map()

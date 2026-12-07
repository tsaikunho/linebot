# 產生兩張 Rich Menu 圖片（卡通腳踏車 + 手繪風 YouBike 字樣）
# 執行方式：python scripts/generate-richmenu-images.py   （需要 Pillow）
# 產生後再執行 node scripts/setup-richmenu.js 上傳到 LINE
import math
from PIL import Image, ImageDraw, ImageFont

S = 2  # 超取樣倍率，最後縮回 2500x843 讓線條平滑
W, H = 2500 * S, 843 * S
INK = '#23233B'
FONT_BOLD = 'C:/Windows/Fonts/msjhbd.ttc'


def font(size):
    return ImageFont.truetype(FONT_BOLD, int(size * S))


def p(x, y):
    return (x * S, y * S)


def line(d, pts, color, width, ink=True):
    pts = [p(*q) for q in pts]
    if ink:
        d.line(pts, fill=INK, width=(width + 14) * S, joint='curve')
        for q in pts:
            r = (width + 14) * S / 2
            d.ellipse([q[0] - r, q[1] - r, q[0] + r, q[1] + r], fill=INK)
    d.line(pts, fill=color, width=width * S, joint='curve')
    for q in pts:
        r = width * S / 2
        d.ellipse([q[0] - r, q[1] - r, q[0] + r, q[1] + r], fill=color)


def circle(d, c, r, fill, outline=INK, w=8):
    x, y = p(*c)
    d.ellipse([x - r * S, y - r * S, x + r * S, y + r * S], fill=fill, outline=outline, width=w * S)


def cloud(d, x, y, s, color):
    for dx, dy, r in [(0, 0, 38), (45, -18, 48), (95, 0, 38), (45, 14, 40)]:
        circle(d, (x + dx * s, y + dy * s), r * s, color, outline=color, w=0)


def star(d, x, y, r, color):
    pts = []
    for i in range(8):
        a = math.pi / 4 * i
        rr = r if i % 2 == 0 else r * 0.35
        pts.append(p(x + rr * math.sin(a), y - rr * math.cos(a)))
    d.polygon(pts, fill=color)


def wheel(d, c, r, tire):
    x, y = c
    circle(d, c, r, None, outline=INK, w=30)
    circle(d, c, r, None, outline=tire, w=18)
    for i in range(6):
        a = math.pi / 3 * i + 0.3
        line(d, [(x, y), (x + (r - 14) * math.cos(a), y + (r - 14) * math.sin(a))], '#FFFFFF', 4, ink=False)
    circle(d, c, 17, '#FFFFFF', w=7)
    # 高光
    d.arc([p(x - r + 12, y - r + 12)[0], p(x - r + 12, y - r + 12)[1],
           p(x + r - 12, y + r - 12)[0], p(x + r - 12, y + r - 12)[1]],
          200, 250, fill='#FFFFFF', width=7 * S)


def bike(d, cx, cy, frame, tire, scale=1.0):
    """卡通腳踏車，(cx, cy) 為兩個車輪中心連線的中點"""
    k = scale
    R = (cx - 150 * k, cy)
    F = (cx + 150 * k, cy)
    B = (cx - 10 * k, cy)
    Sd = (cx - 55 * k, cy - 125 * k)
    Hd = (cx + 100 * k, cy - 135 * k)
    wheel(d, R, 92 * k, tire)
    wheel(d, F, 92 * k, tire)
    # 籃子
    bx, by = Hd[0] + 20 * k, Hd[1] - 30 * k
    d.rounded_rectangle([p(bx, by)[0], p(bx, by)[1], p(bx + 90 * k, by + 62 * k)[0], p(bx + 90 * k, by + 62 * k)[1]],
                        radius=12 * S, fill='#FFF3C4', outline=INK, width=7 * S)
    for i in (1, 2):
        xx = bx + i * 30 * k
        d.line([p(xx, by + 6), p(xx, by + 56 * k)], fill=INK, width=4 * S)
    # 車架
    line(d, [R, B, Sd, R], frame, 16)
    line(d, [B, Hd], frame, 16)
    line(d, [Sd, Hd], frame, 16)
    line(d, [Hd, F], '#C9CED6', 12)
    # 座墊、龍頭
    line(d, [Sd, (Sd[0] - 4 * k, Sd[1] - 38 * k)], '#C9CED6', 10)
    d.rounded_rectangle([p(Sd[0] - 50 * k, Sd[1] - 62 * k)[0], p(Sd[0] - 50 * k, Sd[1] - 62 * k)[1],
                         p(Sd[0] + 36 * k, Sd[1] - 36 * k)[0], p(Sd[0] + 36 * k, Sd[1] - 36 * k)[1]],
                        radius=13 * S, fill=INK)
    line(d, [Hd, (Hd[0] - 12 * k, Hd[1] - 52 * k), (Hd[0] + 26 * k, Hd[1] - 60 * k)], '#C9CED6', 10)
    circle(d, (Hd[0] + 30 * k, Hd[1] - 60 * k), 11 * k, INK, w=0)
    # 踏板
    circle(d, B, 24 * k, '#FFFFFF', w=8)
    line(d, [(B[0] - 30 * k, B[1] + 34 * k), (B[0] + 30 * k, B[1] - 34 * k)], INK, 8, ink=False)
    # 車燈（有點可愛的小眼睛）
    circle(d, (Hd[0] + 56 * k, Hd[1] - 4 * k), 15 * k, '#FFE45C', w=6)


def wordmark(d, cx, y, size, fill, shadow):
    """YouBike 手繪風字樣：每個字母高低、傾斜不同，加粗描邊與立體陰影"""
    f = font(size)
    text = 'YouBike'
    cols = [fill, fill, fill, '#FFFFFF', '#FFFFFF', '#FFFFFF', '#FFFFFF']
    bounce = [0, -10, 6, -6, 8, -8, 4]
    tilt = [-6, 5, -4, 4, -5, 5, -3]
    widths = [d.textlength(ch, font=f) for ch in text]
    total = sum(widths) - 6 * S
    x = cx * S - total / 2
    for ch, wd, c, b, t in zip(text, widths, cols, bounce, tilt):
        tile = Image.new('RGBA', (int(wd + 80 * S), int(size * 2 * S)), (0, 0, 0, 0))
        td = ImageDraw.Draw(tile)
        ox, oy = 40 * S, 30 * S
        td.text((ox + 6 * S, oy + 8 * S), ch, font=f, fill=shadow, stroke_width=9 * S, stroke_fill=shadow)
        td.text((ox, oy), ch, font=f, fill=c, stroke_width=9 * S, stroke_fill=INK)
        tile = tile.rotate(t, resample=Image.BICUBIC, center=(ox + wd / 2, oy + size * S / 2))
        d._image.alpha_composite(tile, (int(x - ox), int(y * S + b * S - oy))) if False else \
            IMG.alpha_composite(tile, (int(x - ox), int(y * S + b * S - oy)))
        x += wd - 2 * S


def label(d, cx, y, text, size):
    f = font(size)
    tw = d.textlength(text, font=f)
    x = cx * S - tw / 2
    d.text((x + 5 * S, y * S + 6 * S), text, font=f, fill=INK, stroke_width=10 * S, stroke_fill=INK)
    d.text((x, y * S), text, font=f, fill='#FFFFFF', stroke_width=10 * S, stroke_fill=INK)


def pin(d, cx, cy, color, mark):
    """卡通定位針，帶一張小臉；mark='ok' 或 'x'"""
    r = 52
    pts = [p(cx - r * 0.86, cy + r * 0.5), p(cx, cy + r * 2.0), p(cx + r * 0.86, cy + r * 0.5)]
    d.polygon(pts, fill=INK)
    circle(d, (cx, cy), r + 7, INK, outline=INK, w=0)
    d.polygon([p(cx - r * 0.75, cy + r * 0.55), p(cx, cy + r * 1.75), p(cx + r * 0.75, cy + r * 0.55)], fill=color)
    circle(d, (cx, cy), r, color, outline=color, w=0)
    if mark == 'ok':
        circle(d, (cx, cy - 2), 26, '#FFFFFF', outline='#FFFFFF', w=0)
        for dx in (-9, 9):
            circle(d, (cx + dx, cy - 8), 5, INK, outline=INK, w=0)
        d.arc([p(cx - 12, cy - 8)[0], p(cx - 12, cy - 8)[1], p(cx + 12, cy + 12)[0], p(cx + 12, cy + 12)[1]],
              20, 160, fill=INK, width=4 * S)
    else:
        line(d, [(cx - 18, cy - 18), (cx + 18, cy + 18)], '#FFFFFF', 11, ink=False)
        line(d, [(cx + 18, cy - 18), (cx - 18, cy + 18)], '#FFFFFF', 11, ink=False)


def question(d, cx, cy):
    """對話泡泡裡的問號"""
    r = 56
    circle(d, (cx, cy), r, '#FFE45C', w=8)
    d.polygon([p(cx - 30, cy + 40), p(cx - 52, cy + 82), p(cx + 2, cy + 52)], fill=INK)
    d.polygon([p(cx - 28, cy + 38), p(cx - 44, cy + 68), p(cx - 2, cy + 48)], fill='#FFE45C')
    f = font(78)
    tw = d.textlength('?', font=f)
    d.text((cx * S - tw / 2, (cy - 52) * S), '?', font=f, fill=INK)


def half(d, x0, bg, deco, frame, tire, word_fill, word_shadow, text, road):
    d.rectangle([x0 * S, 0, (x0 + 1250) * S, H], fill=bg)
    cx = x0 + 625
    cloud(d, x0 + 70, 120, 1.0, deco)
    cloud(d, x0 + 1020, 215, 0.8, deco)
    cloud(d, x0 + 130, 470, 0.6, deco)
    star(d, x0 + 1130, 80, 26, '#FFE45C')
    star(d, x0 + 90, 300, 20, '#FFE45C')
    star(d, x0 + 1160, 470, 16, '#FFFFFF')
    # 路面
    d.rounded_rectangle([p(x0 + 140, 548)[0], p(x0 + 140, 548)[1], p(x0 + 1110, 564)[0], p(x0 + 1110, 564)[1]],
                        radius=8 * S, fill=road)
    wordmark(d, cx, 28, 118, word_fill, word_shadow)
    bike(d, cx, 395, frame, tire, 1.0)
    label(d, cx, 628, text, 128)


def build(path, right_text, mark):
    global IMG
    IMG = Image.new('RGBA', (W, H), '#000000')
    d = ImageDraw.Draw(IMG)
    half(d, 0, '#00A650', '#33BD73', '#FFD23F', '#FF7A59', '#FFD23F', '#D9822B', '使用說明', '#0B7A3E')
    half(d, 1250, '#0D1F4A', '#233B7A', '#FF8A3D', '#4CC9F0', '#FFB703', '#A8530F', right_text, '#4A6FB5')
    # 分隔線
    d.rectangle([1247 * S, 0, 1253 * S, H], fill='#FFFFFF')
    question(d, 1010, 270)
    pin(d, 1250 + 1010, 270, '#FF4D6D' if mark == 'ok' else '#8D99AE', mark)
    IMG.resize((2500, 843), Image.LANCZOS).convert('RGB').save(path)
    print('已產生', path)


build('../richmenu/menu-default.png', '我的定位', 'ok')
build('../richmenu/menu-located.png', '清除定位', 'x')

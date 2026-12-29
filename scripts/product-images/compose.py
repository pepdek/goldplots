"""Compose storefront product images from the rendered sample certificate.

Usage (needs poppler's pdftoppm and Pillow):
  npx tsx scripts/product-images/sample-pdf.ts /tmp/sample.pdf
  pdftoppm -png -r 220 -singlefile /tmp/sample.pdf /tmp/sample
  python3 scripts/product-images/compose.py /tmp/sample.png public/images/product

Re-run after the Claim Holder name is filled in: the disclaimer on the certificate
image includes it.
"""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageOps
import random

src, outdir = sys.argv[1], sys.argv[2]
cert = Image.open(src).convert('RGB')
MIST = (237, 241, 238)
SPRUCE = (30, 58, 51)
S = 1600


def noise_bg(color, amount=6, seed=1):
    random.seed(seed)
    base = Image.new('RGB', (S, S), color)
    n = Image.effect_noise((S, S), 40).convert('L')
    n = ImageOps.autocontrast(n).point(lambda v: (v - 128) * amount / 128 + 128)
    tint = Image.merge('RGB', [n, n, n])
    return Image.blend(base, Image.composite(tint, base, Image.new('L', (S, S), 18)), 0.5)


def place(bg, img, width, center, angle=0.0, shadow=40, offset=(0, 24), blur=38):
    w = width
    h = int(img.height * w / img.width)
    im = img.resize((w, h), Image.LANCZOS)
    pad = 120
    layer = Image.new('RGBA', (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
    sh = Image.new('L', layer.size, 0)
    ImageDraw.Draw(sh).rectangle([pad + offset[0], pad + offset[1], pad + w + offset[0], pad + h + offset[1]], fill=shadow * 255 // 100)
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    shadow_rgba = Image.new('RGBA', layer.size, (10, 20, 17, 0))
    shadow_rgba.putalpha(sh)
    layer = Image.alpha_composite(layer, shadow_rgba)
    layer.paste(im, (pad, pad))
    if angle:
        layer = layer.rotate(angle, resample=Image.BICUBIC, expand=True)
    x = center[0] - layer.width // 2
    y = center[1] - layer.height // 2
    out = bg.convert('RGBA')
    out.alpha_composite(layer, (x, y))
    return out.convert('RGB')


def save(img, name):
    for size in (1600, 800):
        im = img.resize((size, size), Image.LANCZOS) if size != S else img
        im.save(f'{outdir}/{name}-{size}.webp', 'WEBP', quality=82, method=5)
        im.save(f'{outdir}/{name}-{size}.jpg', 'JPEG', quality=84, optimize=False, progressive=True)


# 1. Certificate on mist (the hero image)
save(place(noise_bg(MIST, seed=1), cert, 1320, (S // 2, S // 2), angle=0), 'certificate-mist')

# 2. Certificate on spruce linen, slight angle
save(place(noise_bg(SPRUCE, amount=10, seed=2), cert, 1240, (S // 2, S // 2 + 10), angle=-3.5, shadow=70, offset=(10, 30), blur=45), 'certificate-spruce')

# 3. Detail: dedication, name, date and message
cw, ch = cert.size
crop = cert.crop((int(cw * 0.2), int(ch * 0.36), int(cw * 0.8), int(ch * 0.605)))
detail = Image.new("RGB", (S, S), cert.getpixel((cw // 2, int(ch * 0.12))))
c2 = crop.resize((S, int(crop.height * S / crop.width)), Image.LANCZOS)
detail.paste(c2, (0, (S - c2.height) // 2))
save(detail, 'certificate-detail')

# 4. Digital delivery: the certificate on a phone
bg = noise_bg(MIST, seed=4)
d = ImageDraw.Draw(bg)
pw, ph = 620, 1240
px, py = (S - pw) // 2, (S - ph) // 2
shadow = Image.new('L', (S, S), 0)
ImageDraw.Draw(shadow).rounded_rectangle([px + 10, py + 30, px + pw + 10, py + ph + 30], 90, fill=110)
shadow = shadow.filter(ImageFilter.GaussianBlur(40))
bg = Image.composite(Image.new('RGB', (S, S), (20, 34, 30)), bg, shadow)
d = ImageDraw.Draw(bg)
d.rounded_rectangle([px, py, px + pw, py + ph], 90, fill=(22, 36, 31))
sx, sy, sw, sh_ = px + 26, py + 26, pw - 52, ph - 52
screen = Image.new('RGB', (sw, sh_), (255, 255, 255))
r = cert.resize((sw - 32, int(cert.height * (sw - 32) / cert.width)), Image.LANCZOS)
screen.paste(r, (16, (sh_ - r.height) // 2))
mask = Image.new('L', (sw, sh_), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, sw, sh_], 66, fill=255)
bg.paste(screen, (sx, sy), mask)
save(bg, 'certificate-phone')
print('done')

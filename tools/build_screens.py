"""Convert the canvas screens (src/*.html) into standalone prototype pages (public/screens/*.html)."""
import re, pathlib, json

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "src", ROOT / "public" / "screens"
OUT.mkdir(parents=True, exist_ok=True)

BLOBS = {
    "8da38af83f2ce192bf83d9557604f911": "candles.jpg",
    "d7dcae08094523e894e8ff82a76cc74a": "bag.jpg",
    "d4f7168197157d5beb760c6dc9f10029": "pumpkins.jpg",
    "f7d48862cb4f0142e5576c325256327c": "embroidery.jpg",
    "56f24ee632a4043cc2ed115c57d43fc0": "wreath.jpg",
    "a049120fa3b6c5a1422a8b7abffa699c": "dog.jpg",
}

def balanced_div(s, start):
    """Return the end index of the <div> element starting at `start`."""
    depth, i = 0, start
    for m in re.finditer(r"<(/?)div\b[^>]*>", s[start:]):
        depth += -1 if m.group(1) else 1
        if depth == 0:
            return start + m.end()
    raise ValueError("unbalanced")

def convert(name):
    s = (SRC / f"{name}.html").read_text()
    title = re.search(r"<title>(.*?)</title>", s).group(1)
    helmet = re.search(r"<helmet>(.*?)</helmet>", s, re.S).group(1)
    body = re.search(r"</helmet>(.*?)</x-dc>", s, re.S).group(1).strip()
    for k, v in BLOBS.items():
        body = body.replace(f"/_blob/{k}", f"../img/{v}")
    body = re.sub(r'href="(\w+)\.dc\.html"', r'href="\1.html"', body)
    return title, helmet, body

head_extra = """<meta name="viewport" content="width=390">
<link rel="stylesheet" href="screen.css">"""

def page(title, helmet, body, extra=""):
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
{head_extra}
{helmet.strip()}
</head>
<body>
{body}
{extra}
<script src="screen.js"></script>
</body>
</html>
"""

names = [p.stem for p in SRC.glob("*.html")]
for n in names:
    title, helmet, body = convert(n)
    extra = ""
    if n == "Product":
        # Pull the scrolled-state header and sticky bottom bar from 02a and make them appear on scroll.
        _, _, sticky = convert("ProductSticky")
        parts = []
        for marker in ['background: #FFFFFF; box-shadow: 0 1px 0 #E9EAEA', 'bottom: 0; background: #FFFFFF; box-shadow: 0 -4px 16px']:
            i = sticky.find(marker)
            i = sticky.rfind("<div", 0, i)
            parts.append(sticky[i:balanced_div(sticky, i)])
        header, bar = parts
        header = header.replace('position: absolute', 'position: fixed', 1)
        bar = bar.replace('position: absolute', 'position: fixed', 1)
        extra = (f'<div class="scroll-state" data-state="header">{header}</div>\n'
                 f'<div class="scroll-state" data-state="bar">{bar}</div>')
    (OUT / f"{n}.html").write_text(page(title, helmet, body, extra))
print("built", len(names), "screens")

"""Generate value art with an image model on OpenRouter, from the prompts in prompts.json.

Each piece is redrawn from its pixel-art reference (the first image, taken from git at REF) in the
style of the second image: a toon render from scripts/art/toon/out for the first piece, and that
piece's result (style_ref in prompts.json, kept as refs/style.png) for every other. The raw image is kept in
out/, and the published webp has its white ground removed and is centred on a 512 square.

  OPENROUTER_API_KEY=... python3 scripts/art/gpt-image/generate.py care-ethics [more ids]
"""
import base64, io, json, os, subprocess, sys
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
REF = os.environ.get("REF", "56c7fe2")  # the last commit with the pixel-art originals
SPEC = json.loads((HERE / "prompts.json").read_text())
TOON = {"valuearena": "arena"}  # toon render names that differ from the piece id

def data_url(img):
    buf = io.BytesIO()
    img.convert("RGBA").save(buf, "PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()

def on_white(img):
    bg = Image.new("RGBA", img.size, (255, 255, 255, 255))
    bg.alpha_composite(img.convert("RGBA"))
    return bg.convert("RGB")

def prompt_for(pid):
    p = SPEC["pieces"][pid]
    lead = SPEC["instruction"] if p.get("ref", True) else SPEC["new_instruction"]
    return f"{lead}\n\nSubject: {p['subject']}\n\nStyle: {SPEC['style']}"

def generate(pid):
    piece = SPEC["pieces"][pid]
    # A piece with "ref": false is a new picture, drawn from its description and the style alone.
    if piece.get("ref_file"):  # an earlier version kept beside the prompts, e.g. from another site
        pixel = Image.open(HERE / piece["ref_file"])
    elif piece.get("ref", True):
        pixel = Image.open(io.BytesIO(subprocess.check_output(["git", "-C", str(ROOT), "show", f"{REF}:{piece['out']}"])))
    else:
        pixel = None
    # The first piece was drawn against a toon render; the rest follow that first result, so the set matches.
    ref = SPEC.get("style_ref")
    style = HERE / "refs" / "style.png" if ref and pid != ref else HERE.parent / "toon" / "out" / f"{TOON.get(pid, pid)}.png"
    toon = Image.open(style)
    body = {
        "model": SPEC["model"],
        "modalities": ["image", "text"],
        "messages": [{"role": "user", "content": [
            {"type": "text", "text": prompt_for(pid)},
            *([{"type": "image_url", "image_url": {"url": data_url(on_white(pixel))}}] if pixel else []),
            {"type": "image_url", "image_url": {"url": data_url(on_white(toon))}},
        ]}],
    }
    # curl copes better than urllib with the large image responses.
    (HERE / "out").mkdir(exist_ok=True)
    req, resp = HERE / "out" / f"{pid}.request.json", HERE / "out" / f"{pid}.response.json"
    req.write_text(json.dumps(body))
    subprocess.run(["curl", "-sS", "--fail-with-body", "--retry", "2", "-o", str(resp), "https://openrouter.ai/api/v1/chat/completions",
                    "-H", "Content-Type: application/json", "-H", "@-", "--data-binary", f"@{req}"],
                   input=f"Authorization: Bearer {os.environ['OPENROUTER_API_KEY']}\n", text=True, check=True)
    res = json.loads(resp.read_text())
    req.unlink()
    resp.unlink()
    if "choices" not in res:
        sys.exit(f"{pid}: no image returned: {json.dumps(res.get('error', res))[:500]}")
    msg = res["choices"][0]["message"]
    url = msg["images"][0]["image_url"]["url"]
    raw = Image.open(io.BytesIO(base64.b64decode(url.split(",", 1)[1]))).convert("RGBA")
    (HERE / "out").mkdir(exist_ok=True)
    raw.save(HERE / "out" / f"{pid}.png")
    return raw, res.get("usage", {})

def cut_out(img, tol=18):
    """Make the white ground transparent, flood-filling from the edges so whites inside objects stay."""
    from PIL import ImageDraw
    rgb = img.convert("RGB")
    mask = Image.new("L", img.size, 0)
    w, h = img.size
    seeds = [(x, 0) for x in range(0, w, 8)] + [(x, h - 1) for x in range(0, w, 8)] + [(0, y) for y in range(0, h, 8)] + [(w - 1, y) for y in range(0, h, 8)]
    marked = rgb.copy()
    for s in seeds:
        if sum(marked.getpixel(s)) >= 3 * (255 - tol):
            ImageDraw.floodfill(marked, s, (255, 0, 255), thresh=tol)
    px, mp = marked.load(), mask.load()
    for y in range(h):
        for x in range(w):
            mp[x, y] = 0 if px[x, y] == (255, 0, 255) else 255
    out = img.convert("RGBA")
    out.putalpha(mask)
    return clear_holes(out, img)

def clear_holes(out, img, max_share=0.02):
    """Clear gaps the edge fill cannot reach, such as between a stool's legs: enclosed patches of the
    background's own white, each smaller than max_share of the image. Larger whites (a chapel wall)
    and off-whites (cream paper) stay."""
    import numpy as np
    from scipy import ndimage
    a = np.array(img.convert("RGB")).astype(int)
    o = np.array(out)
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(edge, axis=0)
    near = (np.abs(a - bg).max(-1) <= 6) & (o[..., 3] > 0)
    lab, n = ndimage.label(near)
    if n:
        sizes = ndimage.sum(near, lab, range(1, n + 1))
        keep = np.zeros(n + 1, bool)
        keep[1:] = (sizes >= 30) & (sizes <= max_share * a.shape[0] * a.shape[1])
        hole = keep[lab]
        # take the soft fringe of each hole with it
        hole |= ndimage.binary_dilation(hole) & (a.min(-1) >= 225)
        o[hole, 3] = 0
    return Image.fromarray(o)

def publish(pid, raw):
    cut = cut_out(raw)
    share = SPEC["pieces"][pid].get("holes_max_share")
    if share:  # a piece with large enclosed gaps (the strings of a scale) and no white of its own
        cut = clear_holes(cut, raw, share)
    c = cut.crop(cut.getbbox())
    side = int(max(c.size) * 1.08)
    sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    sq.alpha_composite(c, ((side - c.size[0]) // 2, (side - c.size[1]) // 2))
    dest = ROOT / SPEC["pieces"][pid]["out"]
    sq.resize((512, 512), Image.LANCZOS).save(dest, "WEBP", quality=92, method=6)
    return dest

if __name__ == "__main__":
    if sys.argv[1:2] == ["--publish"]:  # re-cut published pictures from the raw images kept in out/
        for pid in sys.argv[2:]:
            print(pid, "->", publish(pid, Image.open(HERE / "out" / f"{pid}.png").convert("RGBA")).relative_to(ROOT))
        sys.exit()
    for pid in sys.argv[1:]:
        raw, usage = generate(pid)
        dest = publish(pid, raw)
        print(pid, "->", dest.relative_to(ROOT), usage.get("cost", ""))

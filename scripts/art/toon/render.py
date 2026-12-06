"""Render toon still lifes from scenes.js and write them into public/art.

  cd scripts/art/toon
  npm install --no-save three@0.170.0
  python3 render.py remorse care-ethics utilitarianism power-seeking arena

Needs Python with playwright (and its Chromium) and Pillow. Set CHROME to use another Chromium build.
"""
import os, subprocess, sys, time
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ART = HERE.parents[2] / "public" / "art"
# Where each scene is published. The arena scene is ValueArena's picture on the research page.
TARGET = {"arena": ART / "research" / "constitution-notebook.webp"}

def square(im, pad=1.08):
    """Crop to the drawing, centre it on a transparent square and size it to 512."""
    c = im.crop(im.getbbox())
    side = int(max(c.size) * pad)
    s = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    s.alpha_composite(c, ((side - c.size[0]) // 2, (side - c.size[1]) // 2))
    return s.resize((512, 512), Image.LANCZOS)

def main(names):
    (HERE / "out").mkdir(exist_ok=True)
    srv = subprocess.Popen([sys.executable, "-m", "http.server", "4391", "--bind", "127.0.0.1"], cwd=HERE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
            for n in names:
                pg = b.new_page(viewport={"width": 1400, "height": 1400})
                pg.goto(f"http://127.0.0.1:4391/render.html?scene={n}")
                pg.wait_for_function("window.done === true", timeout=30000)
                err = pg.evaluate("window.err || ''")
                if err:
                    raise SystemExit(f"{n}: {err}")
                png = HERE / "out" / f"{n}.png"
                pg.locator("canvas").screenshot(path=str(png), omit_background=True)
                pg.close()
                dest = TARGET.get(n, ART / "values" / f"{n}.webp")
                square(Image.open(png).convert("RGBA")).save(dest, "WEBP", quality=92, method=6)
                print("wrote", dest.relative_to(HERE.parents[2]))
            b.close()
    finally:
        srv.terminate()

if __name__ == "__main__":
    main(sys.argv[1:])

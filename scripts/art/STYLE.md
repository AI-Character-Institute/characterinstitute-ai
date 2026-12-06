# Picture style

Every constitution has one picture, a small still life of objects that stand for it, and the research page has one for each publication. They are drawn in one style so that the case of tiles reads as a set.

## The look

- **Toon-shaded 3D, seen from above at three-quarters.** Objects look modelled, but shading is flat: three tones per surface (shadow, mid, lit) and no gradients, texture or noise.
- **Ink outlines.** Every object has a clean dark outline (`#182020`) of even weight, like an inked drawing.
- **Soft matte palette.** Paper cream `#f1e8d4`, celadon `#5f8a6c`, deep green `#3f5f4a`, brass `#d2a043`, terracotta `#c06848`, wood `#a8683a`, with a little lilac, sky and red where an object calls for it.
- **A still life, not a scene.** Two to four objects, no figures or faces except where a piece has always had one (a screen face, the winking mask of sarcasm), no ground plane, no shadow, no text or letters.
- **On a clear ground.** The picture is cut out on transparency and centred on a 512 px square, filling about 80% of it. The tile's pigment ground comes from the page, not the picture.

## The prompt

Each prompt has three parts, assembled by `gpt-image/generate.py` from `gpt-image/prompts.json`:

1. **Instruction.** For a piece that already exists: *"Redraw the first reference image (pixel art) as described: keep the same objects, the same arrangement and the same viewpoint, but render it in the style of the second reference image."* For a new piece: *"Draw the subject described below as a new picture, in the style of the reference image."*
2. **Subject.** One or two sentences naming each object, its colour and where it sits, e.g. *"A low wooden tea tray on short legs. On it a round cream teapot tilted, pouring a thin amber stream of tea into a small green cup, a second green cup of tea beside it. Next to the tray a folded green blanket, three soft layers with a short fringe."*
3. **Style.** The same paragraph for every piece:

> Toon-shaded 3D isometric still life, like a small diorama render: flat three-tone cel shading, clean dark ink outlines of even weight around every object, soft matte colours from this palette — paper cream #f1e8d4, celadon green #5f8a6c, deep green #3f5f4a, brass #d2a043, terracotta #c06848, wood #a8683a, ink #182020. No texture noise, no gradients, no pixel art, no text or letters. The objects float on a plain, flat, pure white background with no ground plane, no shadow and nothing else. Centred, filling about 80% of a square frame, three-quarter view from above.

The images sent with it are the piece's earlier version (for its objects and layout), then the style reference. The first piece, care ethics, was drawn against a toon render made in code (`toon/`). Every other piece uses that result as its style reference (`style_ref`, kept as `gpt-image/refs/style.png`), which keeps line weight, palette and shading consistent across the set.

## Making or changing a piece

1. Add or edit the piece in `gpt-image/prompts.json`: `out` is where it is published and `subject` is the description. The earlier version it follows is read from git at `56c7fe2`, the last commit with the pixel-art originals, or from `ref_file` (a file in `gpt-image/refs/`, such as the ValueArena contribute picture). `"ref": false` marks a new picture with nothing to follow.
2. Run it with the OpenRouter key in the environment:

   ```sh
   OPENROUTER_API_KEY=... python3 scripts/art/gpt-image/generate.py <id> [<id> ...]
   ```

   The model is `openai/gpt-5.4-image-2`, about $0.25 a picture. The raw image is kept in `gpt-image/out/<id>.png` (not committed). The published webp has its white ground removed by a flood fill from the edges, so white inside an object (a teapot, a page) stays solid. Small enclosed gaps of the same white, such as between a stool's legs, are cleared too. A piece with larger gaps and no white of its own (the strings of the utilitarian scale) sets `holes_max_share`. To re-cut from the raw images without calling the model again, run `generate.py --publish <id> ...`.
3. Look at it on the page, in the case and at tile size, and on a dark ground, before committing. Redraw rather than accept a picture with text, a ground plane, a cast shadow or a figure the piece did not have.

`pixel/` and `toon/` hold the code that drew earlier versions, kept for reference.

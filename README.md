<div align="center">

# 🐼 paper panda

**A panda rides a bicycle through a notebook world. Every word along the way is Sai's.**

**Hosted version:** https://saitec.github.io/paper-panda/

[**▶ Take the ride**](https://saitec.github.io/paper-panda/demo/) &nbsp;·&nbsp;
[**How it was made**](https://saitec.github.io/paper-panda/) &nbsp;·&nbsp;
[Original by Andrew Woan](https://github.com/andrewwoan/mr-pandas-psychologically-safe-portfolio)

<img src="media/ride.gif" width="760" alt="The panda rides from the welcome note through the cherry temple, the pirate sea, the desert and the haunted house" />

</div>

---

This is my portfolio. It is also a fork of one of the loveliest portfolios on the internet:
[**Mr. Panda's Psychologically Safe Portfolio**](https://www.mr-pandas-psychologically-safe-portfolio.com/)
by **Andrew Woan** (MIT). I kept everything in it: the models, the panda, the scenes, the scroll,
the loop. I only changed the words.

That turned out to be the interesting part, because **none of the words are text.**
They are pixels painted into GPU-compressed texture atlases. Changing a sentence meant
decoding a 16-megapixel compressed texture, erasing handwriting without leaving a smudge,
writing new handwriting in a matching hand at the right angle (sometimes mirrored,
sometimes upside down), and packing it all back into the exact format the GPU expects.

This README is the long version. The [showcase page](https://saitec.github.io/paper-panda/)
is the short, animated one.

```
 ┌──────────────────────────────────────────────────────────────────────┐
 │  repo                                                                │
 │  ├── index.html     the animated "how it was made" page (Stageshow)  │
 │  ├── demo/          the built 3D site, served by GitHub Pages        │
 │  ├── source/        the fork: React + three.js + R3F, Vite           │
 │  ├── tools/         decode, edit, encode, diff, film, GIF            │
 │  ├── showcase/      source of index.html                             │
 │  └── media/         stills, GIFs, before/after crops                 │
 └──────────────────────────────────────────────────────────────────────┘
```

## Contents

1. [What the original is made of](#1-what-the-original-is-made-of)
2. [Where the words live](#2-where-the-words-live)
3. [Unpacking KTX2 into pixels](#3-unpacking-ktx2-into-pixels)
4. [Erasing handwriting](#4-erasing-handwriting)
5. [Writing it back, at every angle](#5-writing-it-back-at-every-angle)
6. [The 12-megapixel wall](#6-the-12-megapixel-wall)
7. [Two copies of one note](#7-two-copies-of-one-note)
8. [Making it run anywhere](#8-making-it-run-anywhere)
9. [Filming a WebGPU scene headlessly](#9-filming-a-webgpu-scene-headlessly)
10. [Run it yourself](#10-run-it-yourself)
11. [Credits](#11-credits)

---

## 1. What the original is made of

<img src="media/scene-temple.jpg" width="49%" alt="Cherry temple and waterfall" /> <img src="media/scene-pirate.jpg" width="49%" alt="Pirate sea" />

The site is a single long diorama of paper cut-outs standing on a notebook page. You scroll
(or drag), and the camera slides along a spline while the panda pedals, sails and rides a camel
through five worlds: a cherry-blossom park, a pagoda with a dragon, a pirate sea, a desert
with pyramids and a haunted house. When it reaches the end it quietly loops.

| Layer | What it uses |
|---|---|
| UI | React 19, Vite 6, SCSS, GSAP |
| 3D | three.js 0.182 with the **WebGPU renderer** (`three/webgpu`, falls back to WebGL 2), `@react-three/fiber` 9, `drei` 10 |
| Camera | a `CatmullRomCurve3` path with rotation targets; wheel input through `normalize-wheel` |
| Loop | the world shifts by `SHIFT_X_AMOUNT` every lap, so the ride never ends |
| Geometry | 10 GLB models, all **Draco**-compressed |
| Textures | 17 **KTX2** atlases (Basis Universal, ETC1S + BasisLZ, sRGB, 13 mip levels, mostly 4096 × 4096) |
| Materials | unlit `MeshBasicMaterial` with alpha-tested maps: the light and shadows are painted in |

The art is baked. Light, shadow, paper grain and lettering all live inside the textures, and
the materials just show them. That makes it fast and gorgeous, and it means a sentence on a
sign is exactly as editable as the shading on a palm tree.

```
           scroll / drag
                │
                ▼
   ┌─────────────────────────┐     progress 0 ─────────────────────────▶ 1
   │  normalize-wheel        │        │                                  │
   │  + lerped progress      │        ▼                                  ▼
   └───────────┬─────────────┘    ╭──────╮   ╭──────╮   ╭──────╮   ╭──────╮
               │                  │ park │───│ sea  │───│desert│───│haunt │── loop ─┐
               ▼                  ╰──────╯   ╰──────╯   ╰──────╯   ╰──────╯         │
   CatmullRom camera curve  ──▶   camera.position = curve.getPointAt(t)             │
   + rotation targets             world.x += SHIFT_X_AMOUNT × lap   ◀───────────────┘
```

## 2. Where the words live

Every note on the page is a region of an atlas. Four of the seventeen atlases hold words:

| Atlas | Words in it | How they're mapped |
|---|---|---|
| `not_waterfall` | the welcome note, the p.s., the About paragraph | upright |
| `Moving_extras` | the airline name on the flying plane | rotated 90° **and mirrored** |
| `scene_3` | two Work Experience cards | one upright, one rotated 90° |
| `scene_4` | two Featured Work cards, the contact line, **and a second copy of the contact line** | upright, rotated 90°, and the copy at 180° and a different scale |

I kept the poster labels (*About me*, *Work Experience*, *Featured Work*) and the tiny RIP
on the tombstone. Everything that described Andrew now describes me.

<img src="media/atlas-welcome-wipe.gif" width="49%" alt="Welcome note: original wiping to new" /> <img src="media/atlas-cards-wipe.gif" width="49%" alt="Work cards: original wiping to new" />

## 3. Unpacking KTX2 into pixels

KTX2 with Basis Universal is a *supercompressed* GPU format. It isn't an image you can open
in Preview. At runtime the browser's `KTX2Loader` sends the file to a WASM transcoder in a Web
Worker, which turns it into whatever block format the GPU speaks (BC7, ASTC, ETC2…). To edit it I
needed the opposite: plain RGBA.

[`tools/decode.js`](tools/decode.js) loads the same `basis_transcoder.wasm` the site ships, in
Node, and transcodes level 0 of each atlas to `RGBA32` (format 13), then writes a PNG:

```js
const k = new M.KTX2File(bytes)
k.startTranscoding()
const size = k.getImageTranscodedSizeInBytes(0, 0, 0, 13)   // level, layer, face, RGBA32
k.transcodeImage(dst, 0, 0, 0, 13, 0, -1, -1)
```

```
 textures/*.ktx2 ──▶ basis_transcoder.wasm (Node) ──▶ png/*.png   (4096², RGBA, 64 MB each in memory)
                         ▲
                         └── one gotcha: the package is "type": "module", and the Emscripten
                             glue is CommonJS. Requiring it from inside the repo fails with
                             "BASIS is not a function". A copy outside the package works.
```

Seventeen atlases came out. I made 1400 px previews of each, read them like a map, and listed
every patch of handwriting.

## 4. Erasing handwriting

The notes sit on ruled paper, with faint blue lines, a red margin, paper grain and soft
shading. A flat fill would leave a white rectangle. A blur would leave a smudge. Instead
[`inpaint()`](tools/edit.html) borrows paper from right beside each stroke:

```
  1. mask      every pixel where isInk(r,g,b,a) — e.g. luma < 110
  2. dilate    grow the mask by 3 px so anti-aliased edges go too
  3. fill      for each masked pixel, walk outward along ONE axis
               until the first unmasked pixel, and copy it

        direction 'h' (rows)              direction 'v' (columns)
        ───────────────────               ───────────────────────
        paper ◀── ████ ──▶ paper          paper
                                            ▲
                                           ████
                                            ▼
                                          paper
```

The axis matters. Ruled lines are horizontal, so filling along rows (`'h'`) carries each blue
line straight through the hole and it stays continuous. For lettering that runs *across* the
lines, such as the sideways cards, filling along columns (`'v'`) keeps the margin and shading
intact instead. One axis per region, chosen by looking at what the paper does there.

Card outlines, dividers and little icons had to survive while the text inside them went. For
those I ran connected components on the ink mask and only erased components whose bounding
boxes sat inside the text area, so a doodle in a corner stayed put.

The plane needed something else. Its name sits on a blue stripe with vertical seams, and the
nearest "clean" pixels were in the wrong place. So I took a 64-pixel band of the same columns
just above the text, where the stripe is clean, and tiled it down over the lettering
(`row = j % 64`). Same columns, so every seam lines up.

## 5. Writing it back, at every angle

New words are drawn with Canvas 2D `fillText` in handwriting fonts that match each note's
hand: **Gochi Hand** for the big welcome, **Shadows Into Light** for the About note and the
featured cards, **Patrick Hand** for the work cards, **Reenie Beanie** for the scrawled
contact line. Colors are sampled from the original ink (the welcome is `rgb(108,109,102)`,
not black, which is why it looks like pencil and not print).

Each region has its own transform, and getting one wrong is very visible:

```
   upright note           sideways card            plane (atlas)            on the plane
   ┌────────────┐         ┌──────┐                 ┌──────┐
   │ Welcome to │         │ C  - │                 │ s  ┃ │   UV flips V      ┌──────────────────┐
   │ my port... │         │ r  B │  rotate(90°)    │ y  ┃ │  ───────────▶     │  5aitec Airways  │
   └────────────┘         │ e  r │                 │ a  ┃ │                   └──────────────────┘
   rotate(-4°)            └──────┘                 └──────┘
                                                   rotate(90°) · scale(1,-1)?
```

The welcome note sits at −4° to match the original's tilt. The cards are rotated 90°. The
plane was the trap. Its original lettering was mirrored in the atlas, so I mirrored mine too.
In the live scene it came out upside down: that patch of UVs is mapped flipped, so the
mirror was already accounted for. The fix was a plain `rotate(90°)` with no mirror. The
only way to know was to look at the running scene, so every edit got checked in 3D.

<img src="media/atlas-plane-sbs.jpg" width="300" alt="Plane stripe before and after" />

Size was the other constraint. Words have to fit inside the space the old words used,
because the card outline or paper edge is right there. "Reach out anytime!! I won't ghost
you" became "DM @5aitec anytime!! I won't ghost you ;)". The first attempt was 596 px long
against an original 315, so the font came down and the lines were re-broken until it fit.

## 6. The 12-megapixel wall

Re-encoding is where the original quality is won or lost. The site expects ETC1S with
BasisLZ, sRGB transfer and a full mip chain, so that's what the new files had to be: same
memory, same look, nothing else changes. I used [`ktx2-encoder`](https://www.npmjs.com/package/ktx2-encoder)
(Basis Universal compiled to WASM) from Node:

```js
await encodeToKTX2(png, {
  isUASTC: false,                    // ETC1S + BasisLZ, like the originals
  isSetKTX2SRGBTransferFunc: true,   // colour data, not normals
  generateMipmap: true,              // 4096 → 1: 13 levels
  qualityLevel: 200, compressionLevel: 2, isPerceptual: true,
  imageDecoder,                      // Node has no <img>: pngjs → raw RGBA
})
```

The first run stopped dead:

```
Error: Total source texels 16777216 exceed the encoder limit of 12582912
       (~12 Mpix across all 1 slice(s)). A single 4096x4096 image alone is over this limit.
```

Version 0.6 ships the Basis Universal 2.5 WASM, which caps total source pixels at 12 Mpix
(`BASISU_ENCODER_MAX_SOURCE_IMAGE_PIXELS_HIGHER_LIMIT`). Every atlas here is 16.8 Mpix.
Downscaling was not an option, because that's exactly where the text would blur.
**Version 0.5.1** uses the older encoder with no cap, and it encodes a 4096² atlas in about
30 seconds.

Then a second wall: encoding four atlases in one Node process died with a bare
`Aborted()` from Emscripten. The WASM heap doesn't come back between runs. The answer is
one process per texture:

```bash
for n in not_waterfall Moving_extras scene_3 scene_4; do
  node tools/encode.mjs out/ ktx2/ "$n"      # ~30 s each, ~1.2–1.9 MB out
done
```

Every result was decoded again with the same transcoder to confirm: `4096 4096 mips 13
hasAlpha true`, same as the originals.

## 7. Two copies of one note

<img src="media/atlas-contact-sbs.jpg" width="300" alt="Contact note on the wall, before and after" /> <img src="media/atlas-decal-sbs.jpg" width="300" alt="Decal copy before and after" />

After the swap, the contact line in the haunted-house scene was *doubled*, with a grey ghost
a few pixels off the ink. The scene draws that note twice: once painted into the wall, and
once as a separate transparent decal layered over it. My two copies didn't line up.

Rather than nudge by eye, I measured the original. Bounding boxes of the ink in both places:

```
 wall  (ink, luma < 110)        x 1147 … 1339   y 2631 … 3168     192 × 537
 decal (alpha > 60)             x 2427 … 2680   y 3309 … 4058     253 × 749

 The wall text reads top-to-bottom with line 1 on the right.
 The decal reads bottom-to-top with line 1 on the left.
 Both axes flipped = a 180° rotation (not a mirror), plus a scale:

      sx = 253 / 192 = 1.318        sy = 749 / 537 = 1.395

      decal.x = 2427 + sx · (1339 − wall.x)
      decal.y = 4058 − sy · (wall.y − 2631)
```

In Canvas terms that's `translate(2427 + sx·1339, 4058 + sy·2631)` then `scale(−sx, −sy)`,
then the *exact same* `fillText` calls that drew the wall copy. The decal became a
transformed replay of the wall text, so it lands in register by construction, whatever the
words say. The ghost was gone.

## 8. Making it run anywhere

The original is deployed at a domain root, so it loads `/models/…`, `/textures/…` and
`/basis/`. On GitHub Pages it lives under `/paper-panda/demo/`, and in a sandboxed embed it
lives somewhere else again. Three changes made it portable:

```
  vite.config.js         base: './'
  every useGLTF / KTX    "/models/x.glb"  ──▶  "./models/x.glb"
  KTX2 transcoder        setTranscoderPath("/basis/")  ──▶  "./basis/"
```

The fourth was hidden. All ten models are Draco-compressed, and drei's `useGLTF` fetches
the Draco decoder from **Google's CDN** by default
(`www.gstatic.com/draco/versioned/decoders/1.5.5/`). That's fine on the open web and fatal
behind a strict Content-Security-Policy. The decoder now ships with the site:

```js
useGLTF("./models/scene_1.glb", "./draco/")   // three/examples/jsm/libs/draco/gltf → public/draco
```

```
  Network, before                         Network, after
  ─────────────────────────────────       ─────────────────────────────────
  scene_1.glb            ./models  200    scene_1.glb            ./models  200
  draco_wasm_wrapper.js  gstatic   ✗      draco_wasm_wrapper.js  ./draco   200
  draco_decoder.wasm     gstatic   ✗      draco_decoder.wasm     ./draco   200
  basis_transcoder.wasm  ./basis   200    basis_transcoder.wasm  ./basis   200
```

**Bonus: KTX2 inside a GLB.** One host I tried accepts `.glb` uploads but refuses `.ktx2`.
glTF has a standard way to carry KTX2: the `KHR_texture_basisu` extension. So
[`tools/wrap.cjs`](tools/wrap.cjs) writes each texture into a minimal GLB, and the texture loader
unwraps it if it sees the `glTF` magic. Plain `.ktx2` still works exactly as before:

```
  GLB container
  ┌─────────────┬──────────────────────────────┬─────────────────────────────┐
  │ header 12 B │ JSON chunk                   │ BIN chunk                   │
  │ "glTF" v2   │ images[0]: bufferView 0,     │ the untouched .ktx2 bytes   │
  │ length      │   mimeType "image/ktx2"      │ (4-byte aligned)            │
  │             │ textures[0].extensions.      │                             │
  │             │   KHR_texture_basisu.source  │                             │
  └─────────────┴──────────────────────────────┴─────────────────────────────┘
```

```js
const unwrapGLB = (buffer) => {
  const view = new DataView(buffer)
  if (view.getUint32(0, true) !== 0x46546c67) return buffer          // not "glTF": raw KTX2
  const jsonLen = view.getUint32(12, true)
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, jsonLen)))
  const bv = json.bufferViews[json.images[0].bufferView]
  const start = 20 + jsonLen + 8 + (bv.byteOffset || 0)
  return buffer.slice(start, start + bv.byteLength)
}
class KTX2OrGLBLoader extends KTX2Loader {
  parse(buffer, onLoad, onError) { return super.parse(unwrapGLB(buffer), onLoad, onError) }
}
```

Same bytes, so the GPU memory profile is identical: still ETC1S, still ~1/8 the size of raw
RGBA. Converting to PNG or WebP would have been easier and would have cost about
**up to 1.5 GB of VRAM** for seventeen uncompressed 4096² textures with mips.

## 9. Filming a WebGPU scene headlessly

Every still and GIF in this README was filmed by script, not screen-grabbed by hand.

```
  Playwright (playwright-core) ──▶ Chrome for Testing, headless
      args: --use-angle=metal --enable-gpu --ignore-gpu-blocklist
      ▼
  page.goto(dev server) → wait for textures → hide the intro screen
      ▼
  for i in 0…120:  window.__jump(i / 120)   ← dev-only hook: sets scroll progress
                   wait 450 ms               (camera, panda and props settle)
                   page.screenshot()
      ▼
  sips (resize) ──▶ gifenc (quantize, palette, LZW) ──▶ media/ride.gif
```

`window.__jump` exists only in development (`import.meta.env.DEV`), so production builds
never see it. A 390 × 844 sweep gave the phone stills:

<img src="media/phone-welcome.jpg" width="24%" alt="Phone, welcome" /> <img src="media/phone-pirate.jpg" width="24%" alt="Phone, pirate" /> <img src="media/phone-work.jpg" width="24%" alt="Phone, desert" /> <img src="media/phone-haunted.jpg" width="24%" alt="Phone, haunted house" />

The before/after wipes come from [`tools/diff.mjs`](tools/diff.mjs) and
[`tools/wipe.mjs`](tools/wipe.mjs). Finding *what changed* between an original and an
edited atlas sounds trivial, but the first diff lit up the whole texture. Canvas 2D stores
pixels **premultiplied**, so a PNG round trip through a canvas shifts the RGB of every
semi-transparent pixel, even untouched ones. Comparing premultiplied values
(`rgb × alpha`) makes the noise vanish and leaves exactly the edited regions:

```
  naive diff (straight RGBA):   [[0,0,4096,4096], …]        ← everything "changed"
  premultiplied diff:           [[1600,512,2688,1408],       ← welcome note
                                 [0,64,1088,1088]]           ← About paragraph
```

<img src="media/atlas-featured-wipe.gif" width="760" alt="Featured Work cards: original wiping to new" />

## 10. Run it yourself

```bash
git clone https://github.com/saitec/paper-panda && cd paper-panda/source
pnpm install          # or npm install
pnpm dev              # http://localhost:5173
pnpm build            # → dist/, works from any sub-path
```

The texture tools want Node 20+ and `pngjs`, plus `ktx2-encoder@0.5.1` for encoding:

```bash
cd tools && npm i pngjs ktx2-encoder@0.5.1 gifenc
node decode.js ../source/public/basis ../source/public/textures ./png     # KTX2 → PNG
python3 server.py                                                          # editor at :8795/edit.html
node encode.mjs ./out ./ktx2 scene_4                                       # PNG → KTX2, one per process
```

In the editor's console, `await load('scene_4')`, then `inpaint`, `write`, `bboxA` and
`save('scene_4')`. The showcase page is in [`showcase/`](showcase); it uses the Stageshow
React kit (`kit/`, from [benjitaylor/skills](https://github.com/benjitaylor/skills)), which
you copy in before `pnpm build`.

## 11. Credits

- **Original site, models, textures, art and code:** [Andrew Woan](https://github.com/andrewwoan),
  [Mr. Panda's Psychologically Safe Portfolio](https://github.com/andrewwoan/mr-pandas-psychologically-safe-portfolio),
  MIT. His license is kept in [`LICENSE`](LICENSE) and [`source/LICENSE.md`](source/LICENSE.md).
  If you like this, go see his: it's the real thing.
- **New words and the texture pipeline:** Sai ([@5aitec](https://x.com/5aitec)).
- **Showcase page:** built with [Stageshow](https://github.com/benjitaylor/skills) by Benji Taylor (MIT).
- **Fonts:** Gochi Hand, Shadows Into Light, Patrick Hand, Reenie Beanie (Google Fonts, OFL).
- **Libraries:** three.js, React Three Fiber, drei, Basis Universal, Draco, ktx2-encoder, gifenc, Playwright.

**Guides:** [How to change something](CONTRIBUTING.md) · [notes for agents](AGENTS.md) · [whose work we use](THIRD-PARTY.md)

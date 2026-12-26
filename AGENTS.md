# For agents

A panda on a bicycle, forked from Andrew Woan's portfolio. Three separate things live here:

- `source/`: the 3D site. React, three.js, Vite.
- `demo/`: the **built** copy of `source/`, which visitors get. Never edit it by hand.
- `showcase/`: source of the root `index.html`, also built.
- `tools/`: unpack, edit and repack the textures.

```bash
cd source && pnpm install && pnpm build       # writes source/dist
```

Then replace what's in `demo/` with `source/dist`, and keep `demo/LICENSE.md`.

## Rules

1. **The words are pixels.** They're painted inside KTX2 textures, so searching the code won't find them. README sections 2 to 7 explain how to change one.
2. Some notes exist twice, and some are mirrored or upside down. Change every copy.
3. Encode one texture per process.
4. Paths stay relative. It runs at `/paper-panda/demo/`.
5. Andrew's credit and licence files stay.
6. Every word on the notes is Sai's own. Don't write new ones for them.

## Done means

You rode the whole loop, past the point where it starts again, on a laptop and at phone width. No smudges where old handwriting was, clean console. GitHub Pages serves `main` from the root, with no check first.

# showcase

Source of the animated page at the repo root (`../index.html`): nine scroll-snapped
scenes, each a small mock UI built with the [Stageshow](https://github.com/benjitaylor/skills)
React kit by Benji Taylor (MIT).

```bash
git clone --depth 1 https://github.com/benjitaylor/skills /tmp/skills
cp -R /tmp/skills/stageshow/kit ./kit
ln -s ../media media && ln -s ../demo demo     # images and the 3D site, for dev
pnpm install && pnpm dev
pnpm build && cp dist/index.html ../index.html # one self-contained file
```

- `src/scenes.tsx`: one `Stage` per scene, each with a short script that plays once.
- `src/main.tsx`: the page, scroll-in motion and the reading-progress bar.
- `src/page.css`: ruled-paper ground, type, and every stage's layout (wide and compact).

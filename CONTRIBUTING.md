# Changing something

## Which part?

| I want to | Go to |
|---|---|
| Fix the README | The pencil on GitHub |
| Change words on a sign or a note | The textures. Read sections 2 to 7 of the [README](README.md) first |
| Change how it moves | `source/src/` |
| Change the "how it was made" page | `showcase/`, see its README |
| Change a model or the art | That's [Andrew's](https://github.com/andrewwoan/mr-pandas-psychologically-safe-portfolio). Please leave it |

## Run it

```bash
cd source && pnpm install
```

```bash
pnpm dev
```

When it's right:

```bash
pnpm build
```

Copy `source/dist` over `demo/`, keep `demo/LICENSE.md`, and commit both. Skip this and visitors see the old one.

Check the built copy too:

```bash
python3 -m http.server 8000
```

Open http://localhost:8000/demo/ and ride one full lap.

A push to `main` is live in a minute or two.

## If a bad version goes live

`git revert <commit>` and push. The old version comes back the same way the bad one arrived.

## You see this, do that

| You see | Do |
|---|---|
| Your change works locally and not online | `demo/` is still the old build |
| A sign still has the old words | There's a second copy of it in another texture |
| A smudge behind new words | Erase again before writing. Section 4 |

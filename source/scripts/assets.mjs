// The heavy assets (models, textures, decoders, fonts) are stored once, in ../demo.
// This copies them into public/ before dev or build. Safe to run again.
import { cpSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const demo = join(root, '..', 'demo')
for (const dir of ['models', 'textures', 'basis', 'draco', 'fonts']) {
  const to = join(root, 'public', dir)
  if (existsSync(to)) continue
  cpSync(join(demo, dir), to, { recursive: true })
  console.log('assets: copied', dir)
}
if (!existsSync(join(root, 'public', 'LICENSE.md'))) cpSync(join(demo, 'LICENSE.md'), join(root, 'public', 'LICENSE.md'))

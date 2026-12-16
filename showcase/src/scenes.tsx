import { Stage, Window, Prompt, Caret, Badge, Count, Roll, Meter, Toggle, Phone, type Act } from '../kit'

// Every stage plays once as its scene arrives and holds its payoff.
// Wide stages are 620 × 440; under 560px of container they switch to a
// 358-wide compact design built as a tighter crop, never a squeeze.
const W = 620
const H = 440
const COMPACT = { below: 560, width: 358, height: 420 }
const M = './media/'

/* ───────────── 1 · The ride ───────────── */

const RIDE = [
  { src: 'scene-welcome.jpg', name: 'Welcome' },
  { src: 'scene-temple.jpg', name: 'Cherry temple' },
  { src: 'scene-pirate.jpg', name: 'Pirate sea' },
  { src: 'scene-work.jpg', name: 'Desert' },
  { src: 'scene-haunted.jpg', name: 'Haunted house' },
]
type Ride = { i: number }
const ride = async (a: Act<Ride>) => {
  await a.wait(900)
  for (let i = 1; i < RIDE.length; i++) {
    a.put({ i })
    await a.wait(1700)
  }
}
export function RideStage() {
  return (
    <Stage<Ride> width={W} height={H} compact={COMPACT} initial={{ i: 0 }} poster={{ i: 0 }} script={ride} play="once" className="pp pp-ride">
      {(s) => (
        <>
          <Window className="pp-ride__win" url="saitec.github.io/paper-panda/demo" urlShape="pill" nav>
            <div className="pp-shots">
              {RIDE.map((r, k) => (
                <img key={r.src} src={M + r.src} alt="" data-on={k === s.i || undefined} />
              ))}
            </div>
          </Window>
          <div className="pp-card pp-ride__card">
            <div className="pp-card__row">
              <span className="pp-strong"><Roll>{RIDE[s.i].name}</Roll></span>
              <span className="pp-muted pp-num"><Count value={(s.i / (RIDE.length - 1)) * 100} format={(n) => `${Math.round(n)}%`} duration={900} /></span>
            </div>
            <Meter value={0.04 + (s.i / (RIDE.length - 1)) * 0.96} />
          </div>
        </>
      )}
    </Stage>
  )
}

/* ───────────── 2 · Words are pixels ───────────── */

type Wipe = { p: number }
const wipe = async (a: Act<Wipe>) => {
  await a.wait(1100)
  a.put({ p: 1 })
  await a.wait(2400)
}
export function AtlasStage() {
  return (
    <Stage<Wipe> width={W} height={H} compact={COMPACT} initial={{ p: 0 }} poster={{ p: 1 }} script={wipe} play="once" className="pp pp-atlas">
      {(s) => (
        <Window
          className="pp-atlas__win"
          title="not_waterfall.ktx2"
          toolbar={<span className="pp-tools"><span className="pp-chip pp-mono">4096² · ETC1S · 13 mips</span><Badge tone={s.p ? 'accent' : 'neutral'}><Roll>{s.p ? 'Sai' : 'Original'}</Roll></Badge></span>}
        >
          <div className="pp-wipe" data-p={s.p || undefined}>
            <img src={M + 'welcome-a.jpg'} alt="" />
            <img className="pp-wipe__after" src={M + 'welcome-b.jpg'} alt="" />
            <span className="pp-wipe__line" />
          </div>
        </Window>
      )}
    </Stage>
  )
}

/* ───────────── 3 · Unpack ───────────── */

const DECODED = [
  { f: 'scene_1.ktx2', words: false },
  { f: 'not_waterfall.ktx2', words: true },
  { f: 'Moving_extras.ktx2', words: true },
  { f: 'scene_2.ktx2', words: false },
  { f: 'scene_3.ktx2', words: true },
  { f: 'scene_4.ktx2', words: true },
]
type Unpack = { n: number }
const unpack = async (a: Act<Unpack>) => {
  await a.wait(700)
  for (let n = 1; n <= DECODED.length + 2; n++) {
    a.put({ n })
    await a.wait(n <= DECODED.length ? 260 : 600)
  }
  await a.wait(1500)
}
export function UnpackStage() {
  return (
    <Stage<Unpack> width={W} height={H} compact={COMPACT} initial={{ n: 0 }} poster={{ n: DECODED.length + 2 }} script={unpack} play="once" className="pp pp-unpack">
      {(s) => (
        <>
          <Window chrome="terminal" title="ktx — zsh" className="pp-term pp-unpack__term">
            <Prompt path="~/ktx">node decode.js basis/ textures/ png/</Prompt>
            {DECODED.map((d, k) => (
              <div key={d.f} className="pp-line" data-in={s.n > k || undefined}>
                <span className={d.words ? 'pp-hl' : 'dim'}>{d.f.padEnd(20, ' ')}</span>
                <span className="dim">4096×4096  13 mips  alpha</span>
              </div>
            ))}
            <div className="pp-line dim" data-in={s.n > DECODED.length || undefined}>… and 11 more</div>
            <div className="pp-line ok" data-in={s.n > DECODED.length + 1 || undefined}>✓ 17 atlases → png/</div>
            <Prompt path="~/ktx"><Caret /></Prompt>
          </Window>
          <div className="pp-card pp-unpack__card" data-in={s.n > DECODED.length + 1 || undefined}>
            <div className="pp-card__title">Atlases with words</div>
            {DECODED.filter((d) => d.words).map((d) => (
              <div key={d.f} className="pp-card__row">
                <span className="pp-mono">{d.f.replace('.ktx2', '')}</span>
                <Badge tone="accent">edit</Badge>
              </div>
            ))}
          </div>
        </>
      )}
    </Stage>
  )
}

/* ───────────── 4 · Erase and write ───────────── */

type Ink = { b: number; a: number }
const ink = async (a: Act<Ink>) => {
  await a.wait(800)
  a.put({ b: 1 })
  await a.wait(1300)
  a.put({ b: 2 })
  await a.wait(1100)
  a.put({ a: 1 })
  await a.wait(1300)
  a.put({ a: 2 })
  await a.wait(1800)
}
export function InkStage() {
  return (
    <Stage<Ink> width={W} height={H} compact={COMPACT} initial={{ a: 0, b: 0 }} poster={{ a: 2, b: 2 }} script={ink} play="once" className="pp pp-ink">
      {(s) => (
        <Window className="pp-ink__win" title="edit.html — scene_3" lead={<span className="pp-chip">Patrick Hand · 50px</span>}>
          <div className="pp-ink__canvas">
            <img src={M + 'cards-a.jpg'} alt="" />
            <img className="pp-ink__new pp-ink__new--b" data-on={s.b >= 2 || undefined} src={M + 'cards-b.jpg'} alt="" />
            <img className="pp-ink__new pp-ink__new--a" data-on={s.a >= 2 || undefined} src={M + 'cards-b.jpg'} alt="" />
            <span className="pp-marquee pp-marquee--b" data-on={s.b === 1 || undefined} />
            <span className="pp-marquee pp-marquee--a" data-on={s.a === 1 || undefined} />
          </div>
        </Window>
      )}
    </Stage>
  )
}

/* ───────────── 5 · The encoder wall ───────────── */

const ENCODED = [
  ['not_waterfall', '1.23 MB'],
  ['Moving_extras', '1.26 MB'],
  ['scene_3', '1.89 MB'],
  ['scene_4', '1.76 MB'],
]
type Wall = { n: number }
const wall = async (a: Act<Wall>) => {
  const steps = [700, 900, 900, 800, 900, 500, 450, 450, 450, 1600]
  for (let n = 1; n <= steps.length; n++) {
    await a.wait(steps[n - 1])
    a.put({ n })
  }
}
export function WallStage() {
  return (
    <Stage<Wall> width={W} height={H} compact={COMPACT} initial={{ n: 0 }} poster={{ n: 10 }} script={wall} play="once" className="pp pp-wall">
      {(s) => (
        <>
          <Window chrome="terminal" title="ktx — zsh" className="pp-term pp-wall__term">
            <Prompt path="~/ktx">node encode.mjs out/ ktx2/ not_waterfall</Prompt>
            <div className="pp-line err" data-in={s.n >= 1 || undefined}>Error: 16,777,216 texels exceed the limit of 12,582,912</div>
            <div className="pp-line" data-in={s.n >= 2 || undefined}><Prompt path="~/ktx">pnpm add ktx2-encoder@0.5.1</Prompt></div>
            <div className="pp-line ok" data-in={s.n >= 3 || undefined}>+ ktx2-encoder 0.5.1</div>
            <div className="pp-line" data-in={s.n >= 4 || undefined}><Prompt path="~/ktx">for n in $EDITED; do node encode.mjs … $n; done</Prompt></div>
            {ENCODED.map(([f, mb], k) => (
              <div key={f} className="pp-line" data-in={s.n >= 5 + k || undefined}>
                <span className="ok">✓ </span><span>{f.padEnd(15, ' ')}</span><span className="dim">{mb}</span>
              </div>
            ))}
            <div className="pp-line dim" data-in={s.n >= 10 || undefined}>one process each: the WASM heap won't take four in a row</div>
          </Window>
          <div className="pp-card pp-wall__card">
            <div className="pp-card__row">
              <span className="pp-strong">Source texels</span>
              <Badge tone={s.n >= 3 ? 'success' : s.n >= 1 ? 'danger' : 'neutral'}><Roll>{s.n >= 3 ? 'no cap' : 'cap 12.6M'}</Roll></Badge>
            </div>
            <div className="pp-card__big pp-num">16.8M</div>
            <Meter value={s.n >= 3 ? 0.62 : 1} tone={s.n >= 3 ? 'success' : s.n >= 1 ? 'danger' : 'ink'} />
          </div>
        </>
      )}
    </Stage>
  )
}

/* ───────────── 6 · Upside down ───────────── */

type Flip = { on: boolean }
const flip = async (a: Act<Flip>) => {
  await a.wait(900)
  await a.click({ at: 'flip' })
  a.put({ on: true })
  await a.wait(1400)
  await a.move('flip-rest')
  await a.wait(1200)
}
export function FlipStage() {
  return (
    <Stage<Flip> width={W} height={H} compact={COMPACT} initial={{ on: false }} poster={{ on: true }} script={flip} play="once" cursor={{ at: 'flip-rest' }} className="pp pp-flip">
      {(s) => (
        <Window className="pp-flip__win" title="Moving_extras · plane">
          <div className="pp-flip__body">
            <div className="pp-flip__panel">
              <div className="pp-flip__label">In the atlas</div>
              <div className="pp-plane pp-plane--atlas"><span>5aitec Airways</span></div>
              <div className="pp-flip__note pp-mono">rotate 90° · mirror y</div>
            </div>
            <div className="pp-flip__panel">
              <div className="pp-flip__label">On the plane</div>
              <div className="pp-plane" data-on={s.on || undefined}><span>5aitec Airways</span></div>
              <div className="pp-flip__ctl">
                <span className="pp-strong">Flip V</span>
                <Toggle on={s.on} data-target="flip" data-cursor="pointer" />
                <Badge tone={s.on ? 'success' : 'danger'}><Roll>{s.on ? 'reads right' : 'upside down'}</Roll></Badge>
              </div>
            </div>
          </div>
          <span data-target="flip-rest" className="pp-rest" />
        </Window>
      )}
    </Stage>
  )
}

/* ───────────── 7 · Two layers ───────────── */

type Reg = { on: boolean }
const reg = async (a: Act<Reg>) => {
  await a.wait(1100)
  a.put({ on: true })
  await a.wait(2600)
}
export function RegisterStage() {
  return (
    <Stage<Reg> width={W} height={H} compact={COMPACT} initial={{ on: false }} poster={{ on: true }} script={reg} play="once" className="pp pp-reg">
      {(s) => (
        <>
          <Window className="pp-reg__win" title="scene_4 · contact note">
            <div className="pp-paper">
              <div className="pp-reg__ink">
                <div>DM @5aitec anytime!!</div>
                <div className="pp-reg__l2">I won’t ghost you ;)</div>
              </div>
              <div className="pp-reg__ink pp-reg__decal" data-on={s.on || undefined}>
                <div>DM @5aitec anytime!!</div>
                <div className="pp-reg__l2">I won’t ghost you ;)</div>
              </div>
            </div>
          </Window>
          <div className="pp-card pp-reg__card">
            <div className="pp-card__row">
              <span className="pp-strong">Decal map</span>
              <Badge tone={s.on ? 'success' : 'danger'}><Roll>{s.on ? 'in register' : 'ghosting'}</Roll></Badge>
            </div>
            <div className="pp-kv"><span className="pp-muted">scale x</span><span className="pp-num"><Count value={s.on ? 1.318 : 1} format={(n) => n.toFixed(3)} /></span></div>
            <div className="pp-kv"><span className="pp-muted">scale y</span><span className="pp-num"><Count value={s.on ? 1.395 : 1} format={(n) => n.toFixed(3)} /></span></div>
            <div className="pp-kv"><span className="pp-muted">rotate</span><span className="pp-num"><Count value={s.on ? 180 : 0} format={(n) => `${Math.round(n)}°`} /></span></div>
          </div>
        </>
      )}
    </Stage>
  )
}

/* ───────────── 8 · No CDN ───────────── */

const REQ = [
  { f: 'scene_1.glb', from: './models', fix: false },
  { f: 'draco_wasm_wrapper.js', from: 'gstatic.com/draco', fix: true },
  { f: 'draco_decoder.wasm', from: 'gstatic.com/draco', fix: true },
  { f: 'basis_transcoder.wasm', from: './basis', fix: false },
  { f: 'not_waterfall.ktx2', from: './textures', fix: false },
  { f: 'Panda.glb', from: './models', fix: false },
  { f: 'scene_4.ktx2', from: './textures', fix: false },
  { f: 'waterfall.glb', from: './models', fix: false },
]
type Net = { n: number; fixed: boolean }
const net = async (a: Act<Net>) => {
  for (let n = 1; n <= REQ.length; n++) {
    await a.wait(n === 1 ? 700 : 200)
    a.put({ n })
  }
  await a.wait(1100)
  a.put({ fixed: true })
  await a.wait(2000)
}
export function NetStage() {
  return (
    <Stage<Net> width={W} height={H} compact={COMPACT} initial={{ n: 0, fixed: false }} poster={{ n: REQ.length, fixed: true }} script={net} play="once" className="pp pp-net">
      {(s) => (
        <Window className="pp-net__win" title="Network" toolbar={<Badge tone={s.fixed ? 'success' : s.n >= 2 ? 'danger' : 'neutral'}><Roll>{s.fixed ? '0 blocked' : s.n >= 2 ? '2 blocked' : 'loading'}</Roll></Badge>}>
          <div className="pp-net__head"><span>Name</span><span>From</span><span>Status</span></div>
          {REQ.map((r, k) => {
            const bad = r.fix && !s.fixed
            return (
              <div key={r.f} className="pp-net__row" data-in={s.n > k || undefined}>
                <span className="pp-mono pp-strong">{r.f}</span>
                <span className="pp-mono pp-muted"><Roll>{r.fix && s.fixed ? './draco' : r.from}</Roll></span>
                <span><Badge tone={bad ? 'danger' : 'success'}><Roll>{bad ? 'blocked' : '200'}</Roll></Badge></span>
              </div>
            )
          })}
        </Window>
      )}
    </Stage>
  )
}

/* ───────────── 9 · Close ───────────── */

export function CloseStage() {
  return (
    <Stage width={W} height={H} compact={COMPACT} className="pp pp-close">
      {() => (
        <>
          <Window className="pp-close__win" url="saitec.github.io/paper-panda/demo" urlShape="pill" nav>
            <img className="pp-close__shot" src={M + 'scene-haunted.jpg'} alt="" />
          </Window>
          <Phone className="pp-close__phone" width={250} wallpaper={`url(${M}phone-welcome.jpg) center 62% / cover`} />
        </>
      )}
    </Stage>
  )
}

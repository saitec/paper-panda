import { StrictMode, useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '../kit/stageshow.css'
import './page.css'
import { RideStage, AtlasStage, UnpackStage, InkStage, WallStage, FlipStage, RegisterStage, NetStage, CloseStage } from './scenes'

const REPO = 'https://github.com/saitec/paper-panda'
const DEMO = './demo/'
const ORIGINAL = 'https://github.com/andrewwoan/mr-pandas-psychologically-safe-portfolio'

type SceneProps = { title: ReactNode; line: ReactNode; extra?: ReactNode; flip?: boolean; children: ReactNode; id?: string }

function Scene({ title, line, extra, flip, children, id }: SceneProps) {
  const ref = useRef<HTMLElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <section ref={ref} id={id} className="scene" data-flip={flip || undefined} data-in={seen || undefined}>
      <div className="scene__copy">
        <h2>{title}</h2>
        <p>{line}</p>
        {extra}
      </div>
      <div className="scene__pic">{children}</div>
    </section>
  )
}

function Progress() {
  const [p, setP] = useState(0)
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      setP(max > 0 ? scrollY / max : 0)
    }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return <span className="topbar__progress" style={{ transform: `scaleX(${p})` }} />
}

function App() {
  return (
    <>
      <header className="topbar">
        <a className="topbar__mark" href="#top">paper panda</a>
        <nav>
          <a href={DEMO}>Live demo</a>
          <a href={`${REPO}#readme`}>Build notes</a>
          <a href={REPO}>GitHub</a>
        </nav>
        <Progress />
      </header>
      <main>
        <Scene
          id="top"
          title="A panda rides through my work."
          line="Andrew Woan's paper world, kept whole. Only the words are mine now."
          extra={
            <div className="cta">
              <a className="btn btn--primary" href={DEMO}>Take the ride</a>
              <a className="btn" href={`${REPO}#readme`}>Read the build notes</a>
            </div>
          }
        >
          <RideStage />
        </Scene>
        <Scene flip title="Every word is painted on paper." line="The notes aren't HTML. They're pixels inside 4096² compressed textures.">
          <AtlasStage />
        </Scene>
        <Scene title="First, unpack the atlases." line="Seventeen KTX2 files decode to PNG. Four of them hold words.">
          <UnpackStage />
        </Scene>
        <Scene flip title="Borrow the paper, then write." line="Ink is erased with clean paper from right beside it. New words go on in a matching hand.">
          <InkStage />
        </Scene>
        <Scene title="The encoder hit a wall." line="The newest encoder caps input at 12 megapixels. An older build doesn't.">
          <WallStage />
        </Scene>
        <Scene flip title="Some words ride upside down." line="The plane's texture is mapped flipped, so its words are painted mirrored.">
          <FlipStage />
        </Scene>
        <Scene title="Two layers, one line." line="The contact note is drawn twice. The second copy is turned 180° and scaled to sit exactly on the first.">
          <RegisterStage />
        </Scene>
        <Scene flip title="Nothing loads from a CDN." line="Draco and Basis decoders ship with the site, so it runs inside any sandbox.">
          <NetStage />
        </Scene>
        <Scene
          title="Take the ride."
          line="Scroll or drag on any screen. The world loops forever."
          extra={
            <div className="cta">
              <a className="btn btn--primary" href={DEMO}>Open the live demo</a>
              <a className="btn" href={REPO}>See the repo</a>
            </div>
          }
        >
          <CloseStage />
        </Scene>
      </main>
      <footer className="foot">
        <span>Built on <a href={ORIGINAL}>Mr. Panda's Psychologically Safe Portfolio</a> by Andrew Woan (MIT).</span>
        <span>Page made with <a href="https://github.com/benjitaylor/skills">Stageshow</a>. New words by Sai, <a href="https://x.com/5aitec">@5aitec</a>.</span>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

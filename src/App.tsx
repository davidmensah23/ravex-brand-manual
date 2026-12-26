import { useEffect, useRef, useState, type CSSProperties, type DragEvent } from 'react'
import {
  CHECKS,
  COLOURS,
  PAIRINGS,
  SECTIONS,
  SURFACES,
  contrastRatio,
  copySvg,
  copyText,
  type SurfaceId,
} from './brand'
import {
  CopyToast,
  EraCompare,
  GalleryLightbox,
  SectionDock,
  SlideSegmented,
  WordmarkPins,
} from './editorial'
import {
  BackToTopIcon,
  CopyIcon,
  DownloadIcon,
  MuteIcon,
  PauseIcon,
  PhotoDropIcon,
  PlayIcon,
  RemoveIcon,
  ReplaceIcon,
  UnmuteIcon,
} from './icons'
import { AnimatedWordmark, ConstructionMark, WordmarkMark } from './marks'
import { EASE, gsap, prefersReducedMotion, scrollToId } from './motion'
import { useEditorialMotion } from './useEditorialMotion'

const LEADING = [
  { pt: 20, label: '20 pt', status: 'Too tight. Lines sit too close at 18 pt.' },
  { pt: 25, label: '25 pt', status: 'Comfortable at 18 pt.' },
  { pt: 30, label: '30 pt', status: 'Comfortable at 18 pt.' },
  { pt: 40, label: '40 pt', status: 'Too loose. The paragraph drifts apart.' },
] as const

const FORMATS = [
  { id: 'square', label: '1080 × 1080', width: 360, height: 360, web: false },
  { id: 'portrait', label: '1080 × 1350', width: 320, height: 400, web: false },
  { id: 'a3', label: 'A3 Print', width: 300, height: 424, web: false },
  { id: 'web', label: 'Web Banner', width: 560, height: 280, web: true },
] as const

const SAMPLE =
  'RAVEX helps businesses clean up repetitive work, build solid digital products, and put AI to work where it actually saves time. Based in Accra, Ghana. Working with clients locally and internationally.'

function useScrollSpy() {
  const [active, setActive] = useState('introduction')

  useEffect(() => {
    const update = () => {
      const marker = 140
      let current: string = SECTIONS[0].id
      for (const section of SECTIONS) {
        const node = document.getElementById(section.id)
        if (!node) continue
        if (node.getBoundingClientRect().top <= marker) current = section.id
      }
      setActive(current)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return active
}

function ProgressiveBlur({ hidden }: { hidden: boolean }) {
  return (
    <div className={`progressive-blur${hidden ? ' is-hidden' : ''}`} aria-hidden="true">
      <span className="progressive-blur-layer" />
      <span className="progressive-blur-layer" />
      <span className="progressive-blur-layer" />
      <span className="progressive-blur-layer" />
      <span className="progressive-blur-layer" />
      <span className="progressive-blur-feather" />
    </div>
  )
}

function Chapter({ num, title, lede }: { num: string; title: string; lede: string }) {
  return (
    <header className="chapter">
      <p className="chapter-num">{num}</p>
      <div className="chapter-copy">
        <h2 className="section-title">{title}</h2>
        <p className="lede">{lede}</p>
      </div>
    </header>
  )
}

export default function App() {
  const active = useScrollSpy()
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [onCover, setOnCover] = useState(true)
  const [footerInView, setFooterInView] = useState(false)
  useEditorialMotion()
  const activeIndex = Math.max(
    0,
    SECTIONS.findIndex((section) => section.id === active),
  )
  const current = SECTIONS[activeIndex] ?? SECTIONS[0]
  const filtered = SECTIONS.filter((section) => {
    const haystack = `${section.num} ${section.title} ${section.short}`.toLowerCase()
    return haystack.includes(query.trim().toLowerCase())
  })

  useEffect(() => {
    const update = () => {
      const cover = document.querySelector('.cover')
      if (!cover) return
      setOnCover(cover.getBoundingClientRect().bottom > 88)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    const update = () => {
      const footer = document.querySelector('.footer')
      if (!footer) return
      setFooterInView(footer.getBoundingClientRect().top < window.innerHeight - 48)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setQuery('')
      }
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  function closeMenu() {
    setMenuOpen(false)
    setQuery('')
  }

  function goTo(index: number) {
    const section = SECTIONS[index]
    if (!section) return
    scrollToId(section.id)
  }

  return (
    <>
      <header className={`topbar${onCover && !menuOpen ? ' on-cover' : ''}`}>
        <a href="#introduction" aria-label="Ravex Consult brand manual">
          <img
            className="topbar-mark"
            src={onCover && !menuOpen ? '/assets/logos/svg/on-charcoal-logo.svg' : '/assets/logos/svg/on-light-bg-logo.svg'}
            alt="ravex."
          />
        </a>
        <div className="topbar-actions">
          <button
            className="menu-btn"
            type="button"
            onClick={() => {
              if (menuOpen) closeMenu()
              else setMenuOpen(true)
            }}
          >
            {menuOpen ? 'Close' : 'Contents'}
          </button>
          <a className="kit-btn" href="/assets/kit/ravex-brand-kit.zip" download>
            Download kit
          </a>
        </div>
      </header>

      {menuOpen ? (
        <div className="index-sheet" role="dialog" aria-modal="true" aria-label="Manual contents">
          <div className="index-head">
            <p>Edition 04</p>
            <label className="rail-search">
              <span className="sr-only">Filter sections</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter sections"
              />
            </label>
          </div>
          <nav className="index-list" aria-label="Manual sections">
            {filtered.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={active === section.id ? 'active' : undefined}
                onClick={() => closeMenu()}
              >
                <span className="num">{section.num}</span>
                <span>{section.title}</span>
              </a>
            ))}
            {filtered.length === 0 ? <p className="note">No section matches that filter.</p> : null}
          </nav>
        </div>
      ) : null}

      <main className="main">
        <section className="cover">
          <div className="cover-top">
            <span>Ravex Brand Manual</span>
            <span>Edition 04</span>
            <span>October 2026</span>
          </div>
          <img className="cover-mark" src="/assets/logos/svg/on-charcoal-logo.svg" alt="ravex." />
          <div className="cover-bottom">
            <h1>How Ravex looks, everywhere it shows up.</h1>
            <div className="cover-meta">
              <span>WWW.RAVEXCONSULT.ORG</span>
              <span>Accra, Ghana</span>
            </div>
          </div>
        </section>

        <Introduction />
        <Evolution />
        <WordmarkSection />
        <ColourSection />
        <TypographySection />
        <PatternsSection />
        <LayoutSection />
        <InUseSection />
        <VideoSection />
        <ChecklistSection />

        <SiteFooter />
      </main>

      <ProgressiveBlur hidden={footerInView} />

      <SectionDock active={active} hidden={onCover || menuOpen || footerInView} />

      {onCover || menuOpen || footerInView ? null : (
      <nav className="pager pager-mobile" aria-label="Section pagination">
        <button type="button" className="pager-btn" onClick={() => goTo(activeIndex - 1)} disabled={activeIndex === 0} aria-label="Previous section">
          ←
        </button>
        <a className="pager-label" href={`#${current.id}`}>
          <img src="/assets/logos/svg/on-light-bg-logo.svg" alt="" />
          <span>
            — {current.num} {current.short}
          </span>
        </a>
        <button
          type="button"
          className="pager-btn"
          onClick={() => goTo(activeIndex + 1)}
          disabled={activeIndex === SECTIONS.length - 1}
          aria-label="Next section"
        >
          →
        </button>
      </nav>
      )}
    </>
  )
}

function Introduction() {
  return (
    <section className="section" id="introduction">
      <Chapter
        num="00"
        title="Introduction"
        lede="Ravex Consult is an Accra studio for Ghanaian and international businesses. The work is practical: clean up repetitive work, build solid digital products, and put AI to work where it actually saves time."
      />
      <ol className="contents-list">
        {SECTIONS.slice(1).map((section) => (
          <li key={section.id}>
            <a href={`#${section.id}`}>
              <span className="num">{section.num}</span>
              <span>{section.title}</span>
            </a>
          </li>
        ))}
      </ol>
      <div className="block trio">
        <div>
          <p className="meta-label">Studio</p>
          <p className="note">Ravex Consult, based in Accra, Ghana.</p>
        </div>
        <div>
          <p className="meta-label">Edition</p>
          <p className="note">Brand Manual Edition 04, October 2026.</p>
        </div>
        <div>
          <p className="meta-label">Design</p>
          <p className="note">David Martey Mensah.</p>
        </div>
      </div>
    </section>
  )
}

function Evolution() {
  return (
    <section className="section" id="evolution">
      <Chapter
        num="01"
        title="Evolution & Anatomy"
        lede="The earlier mark was set in capitals. The current wordmark is lowercase, drawn from Poppins SemiBold, and finished with a full stop."
      />

      <div className="block">
        <h3>Before and after</h3>
        <EraCompare
          before={<img src="/assets/before/before-wordmark-caps.png" alt="Previous Ravex wordmark in capitals" />}
          after={<WordmarkMark letter="#CF693D" dot="#1C1714" />}
        />
      </div>

      <div className="block block-follow">
        <div className="block-head">
          <h3>From RAVEX. to ravex.</h3>
          <p className="note">
            The original wordmark was the word set in Poppins SemiBold. It was redrawn in lowercase to feel more modern,
            open and direct. The master file is the drawing, not live type.
          </p>
        </div>
        <div className="caps-compare">
          <div className="caps-card" tabIndex={0}>
            <p className="stock-caps">RAVEX.</p>
            <p className="caption">Original setting in Poppins SemiBold.</p>
          </div>
          <div className="caps-card" tabIndex={0}>
            <WordmarkMark letter="#8d8882" dot="#8d8882" />
            <p className="caption">Transformed to lowercase, then optically corrected.</p>
          </div>
        </div>
      </div>

      <ConstructionCard />
    </section>
  )
}

function ConstructionCard() {
  const [tab, setTab] = useState<'anatomy' | 'grid' | 'clearspace'>('anatomy')
  const copy = {
    anatomy:
      'The ear of the r, the crossbars of the e and the x, and the tracking were adjusted after the shift from RAVEX. to ravex.',
    grid: 'Verticals mark each letter edge. Horizontals mark the cap line, the middle, the baseline, and the centre of the full stop.',
    clearspace: 'The outer frame sits one full stop beyond the mark on every side. Nothing enters that zone.',
  } as const

  return (
    <div className="block">
      <h3>Construction</h3>
      <p className="note">
        The letters are not a straight conversion of Poppins. Use the three views to read the drawing, the measure, and
        the room the mark needs.
      </p>
      <div className="construct-card">
        <SlideSegmented
          label="Construction views"
          value={tab}
          options={[
            { value: 'anatomy', label: 'Anatomy' },
            { value: 'grid', label: 'Grid' },
            { value: 'clearspace', label: 'Clearspace' },
          ]}
          onChange={setTab}
        />
        <div className="construct-stage">
          <ConstructionMark mode={tab} />
        </div>
        {tab === 'anatomy' ? (
          <p className="note construct-legend">Callouts: r ear, e crossbar, x crossbar, optical tracking.</p>
        ) : null}
        {tab === 'grid' ? (
          <p className="note construct-legend">Measures: cap, mid, stop centre, baseline, and each letter edge.</p>
        ) : null}
        {tab === 'clearspace' ? (
          <p className="note construct-legend">Clear space equals one full stop on every side of the mark.</p>
        ) : null}
        <p className="note">{copy[tab]}</p>
        {tab === 'anatomy' ? (
          <div className="callouts">
            <p>The ear of the r was adjusted to match the stem and the overall appearance of the letter.</p>
            <p>The crossbars of the e and the x were adjusted to match the weight and width of each stem.</p>
            <p>RAVEX. became ravex. Tracking was opened so the lowercase word reads as one mark.</p>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function readImageTone(url: string) {
  return new Promise<'light' | 'dark'>((resolve) => {
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 24
      canvas.height = 24
      const context = canvas.getContext('2d')
      if (!context) {
        resolve('light')
        return
      }
      context.drawImage(image, 0, 0, 24, 24)
      const pixels = context.getImageData(0, 0, 24, 24).data
      let total = 0
      for (let index = 0; index < pixels.length; index += 4) {
        total += (0.2126 * pixels[index] + 0.7152 * pixels[index + 1] + 0.0722 * pixels[index + 2]) / 255
      }
      resolve(total / (pixels.length / 4) > 0.55 ? 'light' : 'dark')
    }
    image.onerror = () => resolve('light')
    image.src = url
  })
}

function WordmarkSection() {
  const [surfaceId, setSurfaceId] = useState<SurfaceId>('cream')
  const [mark, setMark] = useState<'wordmark' | 'icon'>('wordmark')
  const [size, setSize] = useState(72)
  const [photo, setPhoto] = useState<string | null>(null)
  const [photoName, setPhotoName] = useState('')
  const [photoTone, setPhotoTone] = useState<'light' | 'dark'>('light')
  const [dragOver, setDragOver] = useState(false)
  const [dropHot, setDropHot] = useState(false)
  const [playKey, setPlayKey] = useState(1)
  const [copied, setCopied] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const surface = SURFACES.find((item) => item.id === surfaceId) ?? SURFACES[0]
  const usingPhoto = Boolean(photo)
  const photoSurface = SURFACES.find((item) => item.id === (photoTone === 'light' ? 'cream' : 'chocolate')) ?? SURFACES[0]
  const active = usingPhoto ? photoSurface : surface
  const fileName = mark === 'wordmark' ? active.wordmarkFile : active.iconFile
  const svgPath = mark === 'wordmark' ? active.wordmarkSvg : active.iconSvg
  const pngPath = mark === 'wordmark' ? active.wordmarkPng : active.iconPng
  const belowMin = size < 24

  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo)
    }
  }, [photo])

  function clearPhoto() {
    setPhoto((current) => {
      if (current) URL.revokeObjectURL(current)
      return null
    })
    setPhotoName('')
    if (fileRef.current) fileRef.current.value = ''
  }

  function openPicker() {
    fileRef.current?.click()
  }

  function onDropFiles(event: DragEvent<HTMLElement>) {
    event.preventDefault()
    setDragOver(false)
    setDropHot(false)
    void applyFile(event.dataTransfer.files[0])
  }

  async function applyFile(file: File | undefined) {
    if (!file || !file.type.startsWith('image/')) return
    const url = URL.createObjectURL(file)
    const tone = await readImageTone(url)
    setPhoto((current) => {
      if (current) URL.revokeObjectURL(current)
      return url
    })
    setPhotoName(file.name)
    setPhotoTone(tone)
    if (fileRef.current) fileRef.current.value = ''
  }

  async function onCopy() {
    await copySvg(svgPath)
    setCopied('SVG copied')
    window.setTimeout(() => setCopied(''), 1400)
  }

  return (
    <section className="section" id="wordmark">
      <Chapter
        num="02"
        title="Wordmark & Icon"
        lede="One wordmark, lowercase, with a full stop. Match the file to the ground. The R. icon is the compact companion for avatars, favicons and tight spaces."
      />

      <div className="block">
        <h3>Logo playground</h3>
        <p className="note">
          Choose a ground, or drop in a photograph. The master file swaps to the colourway approved for that ground. Keep
          the mark at least 24 px tall.
        </p>
        <div className="playground">
          <div
            className={`play-stage${dragOver ? ' drag' : ''}`}
            style={{
              background: photo ? `center / cover no-repeat url(${photo})` : surface.hex,
            }}
            onDragOver={(event) => {
              event.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragOver(false)
            }}
            onDrop={onDropFiles}
          >
            <div className="play-mark">
              <img
                src={svgPath}
                alt={mark === 'wordmark' ? 'ravex. wordmark' : 'R. icon'}
                style={{ height: size, width: 'auto', maxWidth: '78%' }}
              />
              {mark === 'wordmark' && size >= 48 ? (
                <WordmarkPins
                  tone={
                    usingPhoto
                      ? photoTone === 'dark'
                        ? 'dark'
                        : 'light'
                      : surface.id === 'chocolate' || surface.id === 'black' || surface.id === 'terracotta'
                        ? 'dark'
                        : 'light'
                  }
                />
              ) : null}
            </div>
          </div>
          <div className="play-panel">
            <SlideSegmented
              label="Mark"
              value={mark}
              options={[
                { value: 'wordmark', label: 'Wordmark' },
                { value: 'icon', label: 'Icon' },
              ]}
              onChange={setMark}
            />
            <div className="swatch-row" role="group" aria-label="Background">
              {SURFACES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="swatch-dot"
                  aria-pressed={!usingPhoto && surfaceId === item.id}
                  aria-label={`${item.label} ${item.hex}`}
                  title={`${item.label} ${item.hex}`}
                  style={{ background: item.hex }}
                  onClick={() => {
                    setSurfaceId(item.id)
                    clearPhoto()
                  }}
                />
              ))}
            </div>
            <p className="file-name">{usingPhoto ? `${fileName} · chosen for this photograph` : `${active.label} · ${fileName}`}</p>
            <p className="note">{usingPhoto ? 'The file follows the average tone of the photograph. On a busy image, set the mark on a solid cream, terracotta or chocolate panel.' : active.note}</p>
            <div
              className={`dropzone${dropHot ? ' is-hot' : ''}${photo ? ' has-photo' : ''}`}
              onDragOver={(event) => {
                event.preventDefault()
                setDropHot(true)
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node)) setDropHot(false)
              }}
              onDrop={onDropFiles}
            >
              {photo ? (
                <div className="dropzone-loaded">
                  <img className="dropzone-thumb" src={photo} alt="" />
                  <div className="dropzone-copy">
                    <p className="dropzone-title">{photoName || 'Background photo'}</p>
                    <p className="dropzone-hint">Loaded for this playground</p>
                  </div>
                  <div className="dropzone-actions">
                    <button className="dropzone-btn" type="button" onClick={openPicker}>
                      <ReplaceIcon />
                      Replace
                    </button>
                    <button className="dropzone-btn ghost" type="button" onClick={clearPhoto}>
                      <RemoveIcon />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <span className="dropzone-badge">
                    <PhotoDropIcon />
                  </span>
                  <p className="dropzone-title">Drop a background photo</p>
                  <p className="dropzone-hint">PNG, JPG, WebP</p>
                  <button className="dropzone-btn" type="button" onClick={openPicker}>
                    Choose file
                  </button>
                </>
              )}
              <input
                ref={fileRef}
                className="sr-only"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/*"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(event) => void applyFile(event.target.files?.[0])}
              />
            </div>
            <label className="size-control">
              Size {size} px
              <input type="range" min={16} max={140} value={size} onChange={(event) => setSize(Number(event.target.value))} />
            </label>
            <p className={`rule-flag${belowMin ? ' bad' : ''}`}>
              {belowMin ? 'Below the 24 px minimum. The full stop will not hold.' : 'At or above the 24 px / 8 mm minimum.'}
            </p>
            <div className="toolbar">
              <button className="quiet-btn" type="button" onClick={() => void onCopy()}>
                <CopyIcon />
                Copy SVG
              </button>
              <a className="quiet-btn" href={svgPath} download={fileName}>
                <DownloadIcon />
                Download SVG
              </a>
              <a className="quiet-btn" href={pngPath} download>
                <DownloadIcon />
                Download PNG
              </a>
              {copied ? <span className="note">{copied}</span> : null}
            </div>
          </div>
        </div>
        {surfaceId === 'white' && !usingPhoto ? (
          <p className="note" style={{ marginTop: 16 }}>
            Where colour is impossible, use on white logo.svg: the all-black one-colour file for fax, stamps and engraving.
          </p>
        ) : null}
      </div>

      <div className="block">
        <h3>Letter by letter</h3>
        <p className="note">
          Each letter and the full stop carry the IDs from the brand kit SVG. The build is a short ease-out, inside 200 to
          400 ms.
        </p>
        <div className="motion-stage">
          <button className="motion-replay" type="button" onClick={() => setPlayKey((value) => value + 1)}>
            Replay
          </button>
          <AnimatedWordmark letter="#FFFFFF" dot="#CF693D" playKey={playKey} />
        </div>
      </div>

      <div className="block">
        <h3>The R. icon</h3>
        <p className="note">
          Use the icon when the wordmark cannot fit: a favicon, an avatar, a small app mark. It follows the same ground
          rules as the wordmark.
        </p>
        <div className="icon-grid">
          {SURFACES.map((item) => (
            <div key={item.id} className="icon-cell" style={{ background: item.hex }}>
              <img src={item.iconSvg} alt={`R. icon on ${item.label}`} />
              <span
                className="caption"
                style={{ color: item.id === 'cream' || item.id === 'offwhite' || item.id === 'white' ? undefined : '#F5F0E8' }}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="block">
        <h3>How not to use it</h3>
        <p className="note">Six ways to break the mark. Also do not retype the word, swap in a redrawn icon, or crowd the clear space.</p>
        <div className="misuse-grid">
          <figure>
            <div className="misuse stretch">
              <span className="x">×</span>
              <img src="/assets/logos/svg/on-light-bg-logo.svg" alt="" />
            </div>
            <figcaption>Don’t stretch or squash it.</figcaption>
          </figure>
          <figure>
            <div className="misuse">
              <span className="x">×</span>
              <WordmarkMark letter="#3d6fd6" dot="#e0b000" />
            </div>
            <figcaption>Don’t use colours outside the palette.</figcaption>
          </figure>
          <figure>
            <div className="misuse" style={{ background: '#CF693D' }}>
              <span className="x" style={{ color: '#F5F0E8' }}>×</span>
              <img src="/assets/logos/svg/on-light-bg-logo.svg" alt="" />
            </div>
            <figcaption>Don’t put the cream-ground file on terracotta.</figcaption>
          </figure>
          <figure>
            <div className="misuse tilt">
              <span className="x">×</span>
              <img src="/assets/logos/svg/on-light-bg-logo.svg" alt="" />
            </div>
            <figcaption>Don’t rotate or tilt it.</figcaption>
          </figure>
          <figure>
            <div className="misuse outline-mark">
              <span className="x">×</span>
              <WordmarkMark letter="#CF693D" dot="#1C1714" />
            </div>
            <figcaption>Don’t outline it or add effects.</figcaption>
          </figure>
          <figure>
            <div className="misuse" style={{ background: '#CA4C16' }}>
              <span className="x" style={{ color: '#F5F0E8' }}>×</span>
              <WordmarkMark letter="#FFFFFF" dot="#FFFFFF" />
            </div>
            <figcaption>Don’t sit it on orange or green. Those colours are for buttons.</figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}

const SWATCH_NOTES: Record<string, { note: string; against: string }> = {
  '#F5F0E8': { note: 'Dialed down so the palette breathes', against: '#1C1714' },
  '#1C1714': { note: 'Text & dark grounds', against: '#F5F0E8' },
  '#CF693D': { note: 'Headlines and the wordmark', against: '#F5F0E8' },
  '#F8F7F5': { note: 'Plain ground for websites', against: '#1C1714' },
  '#CA4C16': { note: 'Buttons only', against: '#FFFFFF' },
  '#0F602F': { note: 'Buttons only', against: '#FFFFFF' },
}

function ColourSection() {
  const [copied, setCopied] = useState('')

  async function onCopy(hex: string) {
    await copyText(hex)
    setCopied(hex)
    window.setTimeout(() => setCopied(''), 1600)
  }

  return (
    <section className="section dark" id="colour">
      <Chapter
        num="03"
        title="Colour"
        lede="Three primaries carry the brand. Three secondaries do quiet jobs: a plain ground, and call-to-action buttons. CMYK and Pantone values are still pending print calibration. Use HEX and RGB until then."
      />

      {(['Primary', 'Secondary'] as const).map((group) => (
        <div className="block" key={group}>
          <h3>{group}</h3>
          <div className="swatch-grid">
            {COLOURS.filter((colour) => colour.group === group).map((colour) => {
              const darkChip = ['#1C1714', '#CF693D', '#CA4C16', '#0F602F'].includes(colour.hex)
              const meta = SWATCH_NOTES[colour.hex]
              const ratio = meta ? contrastRatio(colour.hex, meta.against).toFixed(1) : ''
              return (
                <button key={colour.hex} type="button" className="swatch" onClick={() => void onCopy(colour.hex)}>
                  <div className={`swatch-chip${darkChip ? ' dark' : ''}`} style={{ background: colour.hex }}>
                    <span>{colour.hex}</span>
                    {meta ? (
                      <span className="swatch-pill">
                        {meta.note} · {ratio}:1
                      </span>
                    ) : null}
                  </div>
                  <div className="swatch-body">
                    <strong>{colour.name}</strong>
                    <span>RGB {colour.rgb}</span>
                    <span>{colour.role}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      ))}

      <div className="block">
        <h3>Contrast, measured</h3>
        <p className="note">
          Cream on terracotta passes for large type only. Keep terracotta to headlines and the wordmark. White on the two
          button colours is the pairing those buttons are built for.
        </p>
        <table className="contrast-table">
          <thead>
            <tr>
              <th>Pairing</th>
              <th>Sample</th>
              <th>Ratio</th>
              <th>Use</th>
            </tr>
          </thead>
          <tbody>
            {PAIRINGS.map((pair) => (
              <tr key={pair.label}>
                <td>{pair.label}</td>
                <td>
                  <span className="aa" style={{ color: pair.fg, background: pair.bg, padding: '2px 8px' }}>
                    Aa
                  </span>
                </td>
                <td>{pair.ratio}</td>
                <td>{pair.verdict}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <CopyToast message={copied ? `Copied ${copied}` : ''} />
      </div>
    </section>
  )
}

function TypographySection() {
  const [text, setText] = useState('Less admin. More growth.')
  const [role, setRole] = useState<'heading' | 'body' | 'label'>('heading')
  const [weight, setWeight] = useState(600)
  const [size, setSize] = useState(48)
  const [tracking, setTracking] = useState(-50)
  const [leading, setLeading] = useState<(typeof LEADING)[number]['pt']>(25)

  const trackingRange = role === 'heading' ? { min: -70, max: -50 } : role === 'body' ? { min: -30, max: -20 } : { min: 100, max: 140 }
  const weights = role === 'heading' ? [700, 600, 500] : role === 'body' ? [500, 400] : [600]
  const family = role === 'body' || role === 'label' ? '"DM Sans", sans-serif' : '"Poppins", sans-serif'
  const specimenFamily = role === 'body' || role === 'label' ? 'DM Sans' : 'Poppins'
  const specimenWeight = weight === 700 ? 'Bold' : weight === 600 ? 'SemiBold' : weight === 500 ? 'Medium' : 'Regular'
  const specimenLeading = role === 'heading' ? '1.05' : '1.4'
  const previewRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  const previousRole = useRef(role)
  const defaultSize = role === 'heading' ? 48 : role === 'body' ? 18 : 15
  const defaultTracking = role === 'heading' ? -50 : role === 'body' ? -25 : 120
  const roleOptions = [
    { value: 'heading', label: 'Heading' },
    { value: 'body', label: 'Body' },
    { value: 'label', label: 'Label' },
  ] as const
  const weightOptions = weights.map((item) => ({
    value: item,
    label: item === 700 ? 'Bold' : item === 600 ? 'SemiBold' : item === 500 ? 'Medium' : 'Regular',
  }))
  const ruleOk = !(role === 'heading' && size < 15)
  const ruleCopy = ruleOk
    ? 'Within the Ravex type rules for this role.'
    : 'Poppins is below 15 px. Raise the size. The brand does not set Poppins smaller than that.'

  function changeRole(next: 'heading' | 'body' | 'label') {
    setRole(next)
    setTracking(next === 'heading' ? -50 : next === 'body' ? -25 : 120)
    setWeight(next === 'heading' ? 600 : next === 'body' ? 500 : 600)
    setSize(next === 'heading' ? 48 : next === 'body' ? 18 : 15)
  }

  useEffect(() => {
    if (previousRole.current === role) return
    previousRole.current = role
    const preview = previewRef.current
    if (!preview || prefersReducedMotion()) return
    gsap.fromTo(preview, { autoAlpha: 0.28, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.46, ease: EASE, overwrite: true })
  }, [role])

  useEffect(() => {
    const pill = pillRef.current
    if (!pill || prefersReducedMotion()) return
    gsap.fromTo(pill, { autoAlpha: 0.45, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.32, ease: EASE, overwrite: true })
  }, [specimenFamily, specimenWeight, size, tracking, ruleOk])

  const leadingChoice = LEADING.find((item) => item.pt === leading) ?? LEADING[1]

  return (
    <section className="section" id="typography">
      <Chapter
        num="04"
        title="Typography"
        lede="Poppins speaks. DM Sans explains. Never set Poppins below 15 px, even for a heading. Body copy stays in DM Sans Regular or Medium. Bold DM Sans is not a body weight."
      />

      <div className="block specimen">
        <h3>Live specimen</h3>
        <div className="studio-grid">
          <label className="studio-text">
            Text
            <input type="text" value={text} onChange={(event) => setText(event.target.value)} />
          </label>
          <div className="control-group">
            <span>Role</span>
            <SlideSegmented label="Type role" value={role} options={roleOptions} onChange={changeRole} />
          </div>
          <div className="control-group studio-weight">
            <span>Weight</span>
            <SlideSegmented label="Weight" value={weight} options={weightOptions} onChange={setWeight} />
          </div>
        </div>
        <div className="studio-sliders">
          <label className="studio-range" onDoubleClick={() => setSize(defaultSize)}>
            <span className="studio-range-head">
              <span>Size</span>
              <span className="tabular">{size} px</span>
            </span>
            <input
              type="range"
              min={12}
              max={84}
              value={size}
              style={{ '--fill': `${((size - 12) / (84 - 12)) * 100}%` } as CSSProperties}
              onChange={(event) => setSize(Number(event.target.value))}
            />
          </label>
          <label className="studio-range" onDoubleClick={() => setTracking(defaultTracking)}>
            <span className="studio-range-head">
              <span>Tracking</span>
              <span className="tabular">{tracking}</span>
            </span>
            <input
              type="range"
              min={trackingRange.min}
              max={trackingRange.max}
              value={tracking}
              style={{
                '--fill': `${((tracking - trackingRange.min) / (trackingRange.max - trackingRange.min)) * 100}%`,
              } as CSSProperties}
              onChange={(event) => setTracking(Number(event.target.value))}
            />
          </label>
        </div>
        <div
          ref={previewRef}
          className="specimen-preview"
          tabIndex={0}
          style={{
            fontFamily: family,
            fontWeight: weight,
            fontSize: size,
            letterSpacing: `${tracking / 1000}em`,
            textTransform: role === 'label' ? 'uppercase' : 'none',
            lineHeight: role === 'heading' ? 1.05 : 1.4,
          }}
        >
          {text || ' '}
          <span className={`spec-pill${ruleOk ? '' : ' bad'}`} ref={pillRef}>
            {specimenFamily} {specimenWeight} · {size} px · tracking {tracking} · leading {specimenLeading}
            {' · '}
            {ruleOk ? 'within rules' : 'below 15 px'}
          </span>
        </div>
        <p className={`rule-flag${ruleOk ? '' : ' bad'}`}>{ruleCopy}</p>
      </div>

      <div className="block">
        <h3>Leading at 18 pt</h3>
        <p className="note">
          At 18 pt, 25 pt and 30 pt leading are comfortable. 20 pt is too tight. 40 pt is too loose.
        </p>
        <div className="toolbar">
          {LEADING.map((item) => (
            <button
              key={item.pt}
              type="button"
              className="choice"
              aria-pressed={leading === item.pt}
              onClick={() => setLeading(item.pt)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="lead-sample" style={{ lineHeight: `${leading}pt` }}>
          {SAMPLE}
        </p>
        <p className="status-line">{leadingChoice.status}</p>
      </div>

      <div className="block">
        <h3>Text blocks and rag</h3>
        <div className="compare">
          <div className="panel">
            <p className="meta-label">Accepted</p>
            <p className="rag-accepted">
              This is accepted body text. Each line ends close to the one above it, so the block keeps an even edge that
              reads as neat and steady.
            </p>
          </div>
          <div className="panel">
            <p className="meta-label">Unaccepted</p>
            <p className="rag-bad">
              <span>This is not accepted.</span>
              <span>The lines of words move past the first line, then pull back in,</span>
              <span>then reach out again so the edge looks untidy.</span>
            </p>
          </div>
        </div>
      </div>

      <div className="block">
        <h3>Text flux</h3>
        <p className="note">Scale text boxes so body copy is not ragged, and so uneven gaps do not open between words.</p>
        <div className="compare">
          <div className="panel">
            <p className="meta-label">Accepted</p>
            <p>{SAMPLE}</p>
          </div>
          <div className="panel">
            <p className="meta-label">Unaccepted</p>
            <p className="flux-bad">{SAMPLE}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function PatternGrid({ fine, light }: { fine: boolean; light: boolean }) {
  const step = fine ? 36 : 72
  const stroke = light ? 'rgba(245,240,232,0.16)' : 'rgba(28,23,20,0.12)'
  const lines = []
  for (let x = 0; x <= 1200; x += step) {
    lines.push(<line key={`v-${x}`} x1={x} y1="0" x2={x} y2="640" stroke={stroke} strokeWidth="1" />)
  }
  for (let y = 0; y <= 640; y += step) {
    lines.push(<line key={`h-${y}`} x1="0" y1={y} x2="1200" y2={y} stroke={stroke} strokeWidth="1" />)
  }
  return (
    <svg className="pattern-grid" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {lines}
    </svg>
  )
}

function PatternsSection() {
  const [ground, setGround] = useState<'cream' | 'offwhite' | 'chocolate'>('cream')
  const background = ground === 'cream' ? '#F5F0E8' : ground === 'offwhite' ? '#F8F7F5' : '#1C1714'
  const ink = ground === 'chocolate' ? 'rgba(245,240,232,0.86)' : 'rgba(28,23,20,0.72)'

  return (
    <section className="section" id="patterns">
      <Chapter
        num="05"
        title="Brand Patterns"
        lede="The draft guideline sets two patterns. The primary pattern is a quiet grid with terracotta corners, used behind a short heading. The secondary pattern is a finer grid, and a lockup when Ravex sits beside another name."
      />

      <div className="toolbar">
        <button className="choice" type="button" aria-pressed={ground === 'cream'} onClick={() => setGround('cream')}>
          Cream
        </button>
        <button className="choice" type="button" aria-pressed={ground === 'offwhite'} onClick={() => setGround('offwhite')}>
          Off-white
        </button>
        <button className="choice" type="button" aria-pressed={ground === 'chocolate'} onClick={() => setGround('chocolate')}>
          Chocolate
        </button>
      </div>

      <div className="block">
        <h3>Primary brand pattern</h3>
        <p className="note">
          A light construction grid, a single frame, and four terracotta squares at the corners. Keep the heading short.
          The pattern supports the words. It does not replace the wordmark.
        </p>
        <div className="pattern-stage" style={{ background }}>
          <PatternGrid fine={false} light={ground === 'chocolate'} />
          <div className="pattern-frame" style={{ borderColor: ground === 'chocolate' ? 'rgba(245,240,232,0.22)' : undefined }}>
            <span className="corner tl" />
            <span className="corner tr" />
            <span className="corner bl" />
            <span className="corner br" />
          </div>
          <div className="pattern-copy">
            <h3 style={{ color: ink }}>Sample heading text</h3>
            <p style={{ color: ink }}>Sample heading text used with this primary pattern</p>
          </div>
        </div>
      </div>

      <div className="block">
        <h3>Secondary brand pattern</h3>
        <p className="note">A closer grid for fields that need more structure, such as diagrams, tables of steps, or a quiet backdrop.</p>
        <div className="pattern-stage" style={{ background }}>
          <PatternGrid fine light={ground === 'chocolate'} />
        </div>
      </div>

      <div className="block">
        <h3>Secondary lockup</h3>
        <p className="note">
          When Ravex sits with another name, keep the master wordmark on cream and set the partner name in Poppins on
          chocolate. Do not redraw either side.
        </p>
        <div className="lockup">
          <div className="left">
            <img src="/assets/logos/svg/on-light-bg-logo.svg" alt="ravex." />
          </div>
          <div className="right">acadamy</div>
        </div>
        <p className="caption" style={{ marginTop: 10 }}>
          From the draft guideline lockup. The partner spelling is shown as drawn there.
        </p>
      </div>
    </section>
  )
}

function LayoutSection() {
  const [formatId, setFormatId] = useState<(typeof FORMATS)[number]['id']>('square')
  const format = FORMATS.find((item) => item.id === formatId) ?? FORMATS[0]

  return (
    <section className="section" id="layout">
      <Chapter
        num="06"
        title="Layout"
        lede="One layout, every format. Wordmark top left, website pill top right, a terracotta headline of two lines or fewer, one call to action, and the contact pills at the foot."
      />

      <div className="toolbar">
        {FORMATS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="choice"
            aria-pressed={formatId === item.id}
            onClick={() => setFormatId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="format-stage">
        <article
          className={`layout-card${format.web ? ' web' : ''}`}
          style={{ width: format.width, height: format.height, aspectRatio: `${format.width} / ${format.height}` }}
        >
          <div className="layout-top">
            <img src="/assets/logos/svg/on-light-bg-logo.svg" alt="ravex." />
            <span className="site-pill">WWW.RAVEXCONSULT.ORG</span>
          </div>
          <div>
            <h3>
              {format.web ? (
                'Put AI to work.'
              ) : (
                <>
                  Less admin.
                  <br />
                  More growth.
                </>
              )}
            </h3>
            <p className="support">Clean up repetitive work, and keep the next step obvious.</p>
            <button className="cta green" type="button">
              Book a call
            </button>
          </div>
          <div className="layout-foot">
            <span className="contact-pill">WWW.RAVEXCONSULT.ORG</span>
            <span className="contact-pill">Accra</span>
          </div>
        </article>
      </div>
      <p className="caption" style={{ marginTop: 10 }}>
        Margins sit near 7% of the width. The website button is the one dark-green action on this screen.
      </p>
    </section>
  )
}

const APPLICATIONS = [
  {
    src: '/assets/mockups/signboard.jpg',
    alt: 'Chocolate Ravex fascia on an Accra street building',
    caption: 'Osu signboard. Cream wordmark and terracotta stop on a chocolate fascia above the studio glass.',
    title: 'Osu signboard',
    medium: 'Chocolate fascia',
    wide: true,
  },
  {
    src: '/assets/mockups/entrance.jpg',
    alt: 'Fluted glass studio door with the Ravex wordmark',
    caption: 'Studio entrance. Chocolate wordmark and terracotta stop on fluted glass, set in poured concrete.',
    title: 'Studio entrance',
    medium: 'Fluted glass',
  },
  {
    src: '/assets/mockups/banner.jpg',
    alt: 'Chocolate canvas Ravex banner on a sandstone wall',
    caption: 'Architectural banner. Heavy chocolate canvas on brushed-steel brackets. Cream letters read upward.',
    title: 'Architectural banner',
    medium: 'Chocolate canvas',
  },
  {
    src: '/assets/mockups/posters.jpg',
    alt: 'Three Ravex wheatpaste posters on an ochre wall',
    caption: 'Street posters. Cream, chocolate, and terracotta wheatpaste on a weathered ochre wall in Accra light.',
    title: 'Street posters',
    medium: 'Wheatpaste',
    wide: true,
  },
  {
    src: '/assets/mockups/plaque.jpg',
    alt: 'Chocolate Ravex reception plaque on a plaster wall',
    caption: 'Reception plaque. Chocolate plate, cream wordmark, terracotta stop, brass pins on plaster.',
    title: 'Reception plaque',
    medium: 'Chocolate plate',
    wide: true,
  },
  {
    src: '/assets/mockups/plinth.jpg',
    alt: 'Cream cast-stone monolith with the Ravex wordmark',
    caption: 'Cast-stone monolith. Terracotta wordmark and chocolate stop on cream stone, copper plinth.',
    title: 'Cast-stone monolith',
    medium: 'Cream stone',
  },
  {
    src: '/assets/mockups/toolchest.jpg',
    alt: 'Chocolate rolling tool chest with the Ravex wordmark',
    caption: 'Workshop chest. Cream wordmark and terracotta stop on a chocolate rolling cabinet.',
    title: 'Workshop chest',
    medium: 'Chocolate cabinet',
  },
  {
    src: '/assets/mockups/keycap.jpg',
    alt: 'Cream R. keycap on a chocolate mechanical switch',
    caption: 'Tactile key. Cream R. keycap on a copper-chamfered chocolate switch, resting on sunlit travertine.',
    title: 'Tactile key',
    medium: 'Cream keycap',
  },
  {
    src: '/assets/mockups/core.jpg',
    alt: 'Chocolate core block with the Ravex wordmark',
    caption: 'Core block. Cream wordmark on a chocolate cube, travertine base with a copper inlay.',
    title: 'Core block',
    medium: 'Chocolate cube',
  },
  {
    src: '/assets/mockups/dial.jpg',
    alt: 'Chocolate and copper desk dial with the Ravex wordmark',
    caption: 'Desk dial. Cream wordmark on chocolate, copper knurl, held against open sky.',
    title: 'Desk dial',
    medium: 'Copper knurl',
  },
  {
    src: '/assets/mockups/token.jpg',
    alt: 'Chocolate hardware token with the Ravex wordmark',
    caption: 'Hardware token. Cream wordmark on a chocolate face with a copper edge.',
    title: 'Hardware token',
    medium: 'Chocolate face',
  },
  {
    src: '/assets/mockups/chip-wide.jpg',
    alt: 'Hands holding a Ravex R. silicon chip against the sky',
    caption: 'Silicon chip. R. mark on a cream die, held to the sky.',
    title: 'Silicon chip',
    medium: 'Cream die',
    wide: true,
  },
  {
    src: '/assets/mockups/chip-close.jpg',
    alt: 'Close view of a cream silicon die with the R. mark',
    caption: 'Silicon close. Chocolate R. and terracotta stop on a cream die with copper traces.',
    title: 'Silicon close',
    medium: 'Cream die',
  },
  {
    src: '/assets/mockups/tote.jpg',
    alt: 'Cream canvas tote with the Ravex wordmark',
    caption: 'Canvas tote. Terracotta wordmark and chocolate stop on cream cloth.',
    title: 'Canvas tote',
    medium: 'Cream cloth',
  },
] as const

function InUseSection() {
  const [polo, setPolo] = useState<'cream' | 'solid'>('cream')
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section className="section" id="in-use">
      <Chapter
        num="07"
        title="In Use"
        lede="Photographed applications of the wordmark and the R. icon. Each ground takes the master file that belongs on it."
      />

      <div className="mock-gallery">
        {APPLICATIONS.map((item, index) => (
          <figure className={`mock${'wide' in item ? ' span-2' : ''}`} key={item.src}>
            <button className="mock-open" type="button" onClick={() => setOpenIndex(index)} aria-label={`Open ${item.title}`}>
              <img src={item.src} alt={item.alt} loading="lazy" />
              <span className="mock-pill">
                <strong>{item.title}</strong>
                <span>{item.medium}</span>
              </span>
            </button>
            <figcaption>{item.caption}</figcaption>
          </figure>
        ))}
      </div>
      {openIndex !== null ? (
        <GalleryLightbox
          items={APPLICATIONS}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
          onIndex={setOpenIndex}
        />
      ) : null}

      <div className="block">
        <h3>Digital marks</h3>
        <p className="note">
          When the wordmark cannot fit, the R. icon carries the brand. These are the compact applications: a browser
          favicon, an app icon, and a circular avatar.
        </p>
        <div className="digital-row">
          <figure className="digital-card">
            <div className="browser-chrome">
              <div className="browser-tab">
                <img src="/assets/icons/svg/icon-on-light-bg.svg" alt="" />
                <span>Ravex Consult</span>
              </div>
              <div className="browser-body">WWW.RAVEXCONSULT.ORG</div>
            </div>
            <figcaption>Browser favicon. R. icon on the light ground.</figcaption>
          </figure>
          <figure className="digital-card compact">
            <div className="app-icon">
              <img src="/assets/icons/svg/icon-on-charcoal.svg" alt="Ravex app icon" />
            </div>
            <figcaption>App icon. R. on chocolate, icon on charcoal.</figcaption>
          </figure>
          <figure className="digital-card compact">
            <div className="avatar">
              <img src="/assets/icons/svg/icon-on-light-bg.svg" alt="Ravex avatar" />
            </div>
            <figcaption>Circular avatar. R. on cream, with clear space inside the circle.</figcaption>
          </figure>
        </div>
      </div>

      <div className="block">
        <h3>Team apparel</h3>
        <p className="note">
          Dark garments take the light wordmark. These two polo studies are the apparel references for this edition.
        </p>
        <div className="toolbar">
          <button className="choice" type="button" aria-pressed={polo === 'cream'} onClick={() => setPolo('cream')}>
            Chocolate and cream
          </button>
          <button className="choice" type="button" aria-pressed={polo === 'solid'} onClick={() => setPolo('solid')}>
            Solid chocolate
          </button>
        </div>
        <figure className="mock">
          <img
            src={polo === 'cream' ? '/assets/mockups/polo-chocolate-cream.png' : '/assets/mockups/polo-chocolate-solid.png'}
            alt={polo === 'cream' ? 'Chocolate and cream Ravex polo, front and back' : 'Solid chocolate Ravex polo, front and back'}
          />
          <figcaption>
            {polo === 'cream'
              ? 'Chocolate and cream polo study. Light chest mark on the chocolate body. Cream back panel with the line Build with AI.'
              : 'Solid chocolate polo study. Light chest mark on chocolate, front and back.'}
          </figcaption>
        </figure>
      </div>
    </section>
  )
}

const VIDEO_FRAMES = [
  {
    src: '/assets/video/frame-01-opening.jpg',
    alt: 'Opening frame of the Ravex vertical film, with the logo, hook card, and character',
    caption: '0:01 Hook. Logo at the top. The white card carries ‘DM FOR PRICE’ LOST THE SALE., with SALE. in terracotta.',
  },
  {
    src: '/assets/video/frame-02-problem.jpg',
    alt: 'Problem frame with a 40 MIN · NO PRICE badge and slow chat bubbles',
    caption: '0:26 Problem. The 40 MIN · NO PRICE badge sits above the head. Chat waits on both sides of the face.',
  },
  {
    src: '/assets/video/frame-03-services.jpg',
    alt: 'Solution frame with three stacked service cards',
    caption: '0:42 Solution. Three stacked cards: prices on every post, WhatsApp catalogue, and AI that answers how much.',
  },
  {
    src: '/assets/video/frame-04-ai-reply.jpg',
    alt: 'AI demo frame with a RAVEX AI REPLIES card and an instant price answer',
    caption: '0:47 AI reply. The question lands, then the instant answer: GHS 400, sizes 37 to 41.',
  },
  {
    src: '/assets/video/frame-05-cta.jpg',
    alt: 'Closing frame with the price question and a terracotta TELL ME BELOW button',
    caption: '0:51 Call to action. The question card, the terracotta button, and the subtitle stay above the bottom controls.',
  },
] as const

const FRAME_ZONES = [
  {
    id: 'logo',
    num: '01',
    title: 'Logo zone',
    copy: 'The wordmark sits centered in the top safe margin, clear of the hook card.',
    place: 'Centered in the top safe margin',
  },
  {
    id: 'hook',
    num: '02',
    title: 'Hook card',
    copy: 'The opening line sits in the upper third, above the head, so the face stays readable.',
    place: 'Upper third, above the head',
  },
  {
    id: 'character',
    num: '03',
    title: 'Character',
    copy: 'Chest-up, anchored in the middle of the frame. Eyes meet the camera.',
    place: 'Chest-up, eyes to camera',
  },
  {
    id: 'rail',
    num: '04',
    title: 'Callout and chat rail',
    copy: 'Badges and chat sit on the open side, below the chin. Later frames use this rail for the wait and the reply.',
    place: 'Open side, below the chin',
  },
  {
    id: 'safe',
    num: '05',
    title: 'Subtitles and CTA',
    copy: 'Subtitles and the button stay clear of the bottom 18%, where app controls sit.',
    place: 'Clear of the bottom 18%',
  },
] as const

const LOGO_CLIPS = {
  horizontal: {
    label: '16:9 Horizontal',
    poster: '/assets/video/ravex-logo-horizontal.jpg',
    sources: [{ src: '/assets/video/ravex-logo-horizontal.mp4', type: 'video/mp4' }],
    downloads: [{ href: '/assets/video/ravex-logo-horizontal.mp4', filename: 'ravex-logo-horizontal.mp4', label: 'Download MP4' }],
    ratio: '16 / 9',
    note: '1920 × 1080 · 10 seconds · H.264 with sound.',
  },
  vertical: {
    label: '9:16 Vertical',
    poster: '/assets/video/ravex-logo-vertical.jpg',
    sources: [{ src: '/assets/video/ravex-logo-vertical.mp4', type: 'video/mp4' }],
    downloads: [{ href: '/assets/video/ravex-logo-vertical.mp4', filename: 'ravex-logo-vertical.mp4', label: 'Download MP4' }],
    ratio: '9 / 16',
    note: '1080 × 1920 · 10 seconds · H.264 with sound.',
  },
  overlay: {
    label: 'Transparent overlay',
    poster: '/assets/video/ravex-logo-lowerthird.png',
    sources: [
      { src: '/assets/video/ravex-logo-lowerthird.webm', type: 'video/webm' },
      { src: '/assets/video/ravex-logo-lowerthird.mp4', type: 'video/mp4' },
    ],
    downloads: [
      { href: '/assets/video/ravex-logo-lowerthird.webm', filename: 'ravex-logo-lowerthird.webm', label: 'Download WebM' },
      { href: '/assets/video/ravex-logo-lowerthird.mp4', filename: 'ravex-logo-lowerthird.mp4', label: 'Download MP4' },
    ],
    ratio: '16 / 9',
    note: 'Transparent WebM for overlays. MP4 fallback sits on Chocolate.',
  },
} as const

function LogoAnimationShowcase({ onDownload }: { onDownload: (filename: string) => void }) {
  const [clip, setClip] = useState<keyof typeof LOGO_CLIPS>('horizontal')
  const [ground, setGround] = useState<'dark' | 'light'>('dark')
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const videoRef = useRef<HTMLVideoElement>(null)
  const active = LOGO_CLIPS[clip]

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.pause()
    video.load()
    setPlaying(false)
  }, [clip])

  async function togglePlay() {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      try {
        await video.play()
        setPlaying(true)
      } catch {
        setPlaying(false)
      }
      return
    }
    video.pause()
    setPlaying(false)
  }

  function toggleMute() {
    const video = videoRef.current
    if (!video) return
    video.muted = !video.muted
    setMuted(video.muted)
  }

  return (
    <div className="block logo-anim">
      <div className="logo-anim-head">
        <div>
          <h3>Logo animation</h3>
          <p className="note">Three masters for film, stories, and lower-thirds. Switch the stage, then download the file you need.</p>
        </div>
        <SlideSegmented
          label="Logo animation format"
          value={clip}
          options={[
            { value: 'horizontal', label: '16:9 Horizontal' },
            { value: 'vertical', label: '9:16 Vertical' },
            { value: 'overlay', label: 'Transparent overlay' },
          ]}
          onChange={setClip}
        />
      </div>
      {clip === 'overlay' ? (
        <SlideSegmented
          label="Overlay preview ground"
          value={ground}
          options={[
            { value: 'dark', label: 'Dark ground' },
            { value: 'light', label: 'Light ground' },
          ]}
          onChange={setGround}
        />
      ) : null}
      <div
        className={`logo-anim-stage${clip === 'vertical' ? ' vertical' : ''}${clip === 'overlay' ? ` overlay ${ground}` : ''}`}
        style={{ aspectRatio: active.ratio }}
      >
        <video
          key={clip}
          ref={videoRef}
          poster={active.poster}
          playsInline
          preload="metadata"
          muted={muted}
          loop
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        >
          {active.sources.map((source) => (
            <source key={source.src} src={source.src} type={source.type} />
          ))}
        </video>
        <div className="logo-anim-controls">
          <button className="logo-anim-btn" type="button" onClick={() => void togglePlay()} aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button className="logo-anim-btn" type="button" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>
            {muted ? <MuteIcon /> : <UnmuteIcon />}
          </button>
        </div>
      </div>
      <div className="logo-anim-foot">
        <p className="note">{active.note}</p>
        <div className="logo-anim-downloads">
          {active.downloads.map((item) => (
            <button
              key={item.filename}
              className="download-pill logo-anim-pill"
              type="button"
              onClick={() => {
                startDownload(item.href, item.filename)
                onDownload(item.filename)
              }}
            >
              <DownloadIcon />
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function VideoSection() {
  const [beat, setBeat] = useState(0)
  const [step, setStep] = useState(0)
  const [zone, setZone] = useState<(typeof FRAME_ZONES)[number]['id']>('logo')
  const [toast, setToast] = useState('')

  function confirmDownload(filename: string) {
    setToast(`Downloaded ${filename}`)
    window.setTimeout(() => setToast(''), 1800)
  }

  useEffect(() => {
    if (beat >= 3) return
    const timer = window.setTimeout(() => setBeat((value) => value + 1), 400)
    return () => window.clearTimeout(timer)
  }, [beat])

  useEffect(() => {
    if (step >= 4) return
    const timer = window.setTimeout(() => setStep((value) => value + 1), 320)
    return () => window.clearTimeout(timer)
  }, [step])

  return (
    <section className="section" id="video">
      <Chapter
        num="08"
        title="Video"
        lede="Problem first, Ravex last. Quick and calm. Ease-out moves of 200 to 400 ms. Words build line by line."
      />

      <LogoAnimationShowcase onDownload={confirmDownload} />

      <div className="block">
        <h3>‘DM FOR PRICE’ LOST THE SALE.</h3>
        <p className="note">
          Five stills from the vertical sample. The film opens on the hook, names the wait, shows the fix, then asks the
          viewer to answer.
        </p>
        <div className="frame-strip">
          {VIDEO_FRAMES.map((frame) => (
            <figure className="frame-card" key={frame.src}>
              <img
                src={frame.src}
                alt={frame.alt}
                width={576}
                height={1024}
                loading={frame.src.endsWith('frame-01-opening.jpg') ? 'eager' : 'lazy'}
              />
              <figcaption>{frame.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="block">
        <h3>Where everything sits</h3>
        <p className="note">
          The opening frame sets the five zones. Later frames reuse the same logo, character, rail, and bottom safe area.
        </p>
        <div className="stage-map">
          <div className="stage-stack">
          <figure className={`stage-frame zone-${zone}`}>
            <img
              src="/assets/video/frame-01-opening.jpg"
              alt="Opening frame annotated with logo, hook, character, rail, and bottom safe zones"
              width={576}
              height={1024}
            />
            {(
              [
                ['logo', 'Logo', 'mark-logo'],
                ['hook', 'Hook', 'mark-hook'],
                ['character', 'Character', 'mark-character'],
                ['rail', 'Callout rail', 'mark-rail'],
                ['safe', 'Subtitles', 'mark-safe'],
              ] as const
            ).map(([id, label, markClass]) => {
              const item = FRAME_ZONES.find((zoneItem) => zoneItem.id === id)
              return (
                <button
                  key={id}
                  type="button"
                  className={`zone-mark ${markClass}${zone === id ? ' open' : ''}`}
                  aria-pressed={zone === id}
                  aria-label={label}
                  onMouseEnter={() => setZone(id)}
                  onFocus={() => setZone(id)}
                  onClick={() => setZone(id)}
                >
                  <span>{item?.num}</span>
                </button>
              )
            })}
            <span className="zone-safe" aria-hidden="true">
              <span>05 · Bottom 18%</span>
            </span>
            <span className="zone-frame frame-logo" aria-hidden="true" />
            <span className="zone-frame frame-hook" aria-hidden="true" />
            <span className="zone-frame frame-character" aria-hidden="true" />
            <span className="zone-frame frame-rail" aria-hidden="true" />
          </figure>
          <p className="zone-readout">
            {(() => {
              const item = FRAME_ZONES.find((zoneItem) => zoneItem.id === zone)
              return item ? `${item.title}. ${item.place}` : ''
            })()}
          </p>
          </div>
          <ol className="zone-list">
            {FRAME_ZONES.map((item) => (
              <li key={item.id}>
                <button
                  className="zone-btn"
                  type="button"
                  aria-pressed={zone === item.id}
                  onClick={() => setZone(item.id)}
                >
                  <span className="zone-num">{item.num}</span>
                  <span>
                    <strong>{item.title}</strong>
                    <span className="note">{item.copy}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="block">
        <h3>Four beats, shown in three frames</h3>
        <div className="toolbar">
          <button className="quiet-btn" type="button" onClick={() => setBeat(0)}>
            Replay timeline
          </button>
          <span className="note">{beat === 0 ? '0 ms' : beat === 1 ? '200 ms' : beat === 2 ? '400 ms' : 'Hold'}</span>
        </div>
        <div className="timeline">
          <div className="beat">
            <p className="caption">0 ms</p>
            <h3 className={`beat-line${beat >= 1 ? ' show' : ''}`}>Less</h3>
          </div>
          <div className="beat">
            <p className="caption">200 ms</p>
            <h3 className={`beat-line${beat >= 2 ? ' show' : ''}`}>Less admin.</h3>
          </div>
          <div className="beat">
            <p className="caption">400 ms</p>
            <div>
              <h3 className={`beat-line${beat >= 3 ? ' show' : ''}`}>
                Less admin.
                <br />
                More growth.
              </h3>
              <div className={`arrow-tile beat-line${beat >= 3 ? ' show' : ''}`} style={{ marginTop: 16 }} aria-hidden="true">
                →
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="block">
        <h3>Prompt to workflow</h3>
        <p className="note">A sentence becomes a live workflow. This is the clearest way to show AI automation.</p>
        <div className="workflow">
          <div className="prompt-card">
            <strong>Prompt</strong>
            <p>
              “When a customer messages after hours, answer their question, book a visit and tell me in the morning.”
            </p>
          </div>
          <div className="arrow-tile" aria-hidden="true">
            →
          </div>
          <div>
            {(
              [
                ['01 Trigger', 'New WhatsApp message, 6 PM to 8 AM', false],
                ['02 AI reply', 'Answers from your price list and FAQs', true],
                ['03 Book', 'Offers open slots and adds the visit', false],
                ['04 Morning note', 'One summary to the owner at 8 AM', false],
              ] as const
            ).map((item, index) => (
              <div key={item[0]} className={`step-card reveal${step > index ? ' in' : ''}${item[2] ? ' ai' : ''}`}>
                <strong>{item[0]}</strong>
                <p>{item[1]}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="toolbar">
          <button className="quiet-btn" type="button" onClick={() => setStep(0)}>
            Replay workflow
          </button>
        </div>
      </div>
      <CopyToast message={toast} />
    </section>
  )
}

function startDownload(href: string, filename: string) {
  const link = document.createElement('a')
  link.href = href
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
}

function DownloadPill({
  href,
  filename,
  onDone,
  label = 'Download',
}: {
  href: string
  filename: string
  onDone: (filename: string) => void
  label?: string
}) {
  return (
    <button
      className="download-pill"
      type="button"
      onClick={() => {
        startDownload(href, filename)
        onDone(filename)
      }}
    >
      <DownloadIcon />
      {label}
    </button>
  )
}

function SiteFooter() {
  const rootRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const mark = root?.querySelector<HTMLElement>('.footer-mark')
    if (!root || !mark) return
    if (prefersReducedMotion()) {
      gsap.set(mark, { autoAlpha: 1, y: 0 })
      return
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        mark,
        { y: 56, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 1.05,
          ease: EASE,
          scrollTrigger: { trigger: root, start: 'top 78%', once: true },
        },
      )
      gsap.to(mark, {
        y: -28,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <footer className="footer" ref={rootRef}>
      <div className="footer-top">
        <div className="footer-colophon">
          <p>Ravex Consult</p>
          <p>Brand Identity Manual</p>
          <p>Edition 04 · Accra, Ghana</p>
          <a href="https://www.ravexconsult.org">www.ravexconsult.org</a>
        </div>
        <nav className="footer-index" aria-label="Footer section index">
          {SECTIONS.map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              <span>{section.num}</span>
              {section.title}
            </a>
          ))}
        </nav>
        <div className="footer-actions">
          <a className="kit-btn" href="/assets/kit/ravex-brand-kit.zip" download="ravex-brand-kit.zip">
            Download brand kit
          </a>
          <button
            className="footer-top-btn"
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })}
          >
            <BackToTopIcon />
            Back to top
          </button>
        </div>
      </div>
      <div className="footer-mark-wrap">
        <WordmarkMark className="footer-mark" letter="#F8F7F5" dot="#CF693D" />
      </div>
    </footer>
  )
}

function ChecklistSection() {
  const [checked, setChecked] = useState<boolean[]>(() => CHECKS.map(() => false))
  const [format, setFormat] = useState<'svg' | 'png'>('svg')
  const [toast, setToast] = useState('')
  const done = checked.filter(Boolean).length

  function confirmDownload(filename: string) {
    setToast(`Downloaded ${filename}`)
    window.setTimeout(() => setToast(''), 1800)
  }

  const wordmarkItems = SURFACES.filter((item) => item.id !== 'offwhite').map((item) => ({
    label: item.label,
    ground: item.hex,
    preview: format === 'svg' ? item.wordmarkSvg : item.wordmarkPng,
    href: format === 'svg' ? item.wordmarkSvg : item.wordmarkPng,
    filename: `ravex-wordmark-${item.id}.${format}`,
  }))
  const iconItems = SURFACES.filter((item) => item.id !== 'offwhite').map((item) => ({
    label: item.label,
    ground: item.hex,
    preview: format === 'svg' ? item.iconSvg : item.iconPng,
    href: format === 'svg' ? item.iconSvg : item.iconPng,
    filename: `ravex-icon-${item.id}.${format}`,
  }))
  const colourItems = [
    { label: 'Cream', href: '/assets/colours/primary-cream.png', ground: '#F5F0E8', filename: 'ravex-cream.png' },
    { label: 'Chocolate', href: '/assets/colours/primary-chocolate.png', ground: '#1C1714', filename: 'ravex-chocolate.png' },
    { label: 'Terracotta', href: '/assets/colours/primary-terracotta.png', ground: '#CF693D', filename: 'ravex-terracotta.png' },
    { label: 'Off-white', href: '/assets/colours/secondary-offwhite.png', ground: '#F8F7F5', filename: 'ravex-offwhite.png' },
    { label: 'Burnt orange', href: '/assets/colours/secondary-burnt-orange.png', ground: '#CA4C16', filename: 'ravex-burnt-orange.png' },
    { label: 'Dark green', href: '/assets/colours/secondary-dark-green.png', ground: '#0F602F', filename: 'ravex-dark-green.png' },
  ]

  return (
    <section className="section" id="checklist">
      <Chapter
        num="09"
        title="Checklist"
        lede="Seven checks before anything goes out. Then the master files, colour swatches, and the Edition 04 PDF."
      />

      <div className="block">
        <h3>Seven checks before anything goes out</h3>
        <p className="note">
          {done} of 7 checked.
        </p>
        <ul className="check-list">
          {CHECKS.map((item, index) => (
            <li key={item}>
              <label>
                <input
                  type="checkbox"
                  checked={checked[index]}
                  onChange={() =>
                    setChecked((current) => current.map((value, itemIndex) => (itemIndex === index ? !value : value)))
                  }
                />
                <span>
                  {String(index + 1).padStart(2, '0')} {item}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      <div className="block" id="downloads">
        <div className="download-head">
          <div>
            <h3>Downloads</h3>
            <p className="note">Master files from the brand kit, the colour swatches, and the Edition 04 PDF. Choose a file, then use its download pill.</p>
          </div>
          <a
            className="kit-btn"
            href="/assets/kit/ravex-brand-kit.zip"
            download="ravex-brand-kit.zip"
            onClick={() => confirmDownload('ravex-brand-kit.zip')}
          >
            Download brand kit
          </a>
        </div>

        <div className="artifact-grid">
          <article className="artifact-card">
            <p className="meta-label">Brand kit</p>
            <h3>Complete master pack</h3>
            <p className="note">ZIP · 8.0 MB · logos, icons, colour chips, and the working kit.</p>
            <DownloadPill href="/assets/kit/ravex-brand-kit.zip" filename="ravex-brand-kit.zip" onDone={confirmDownload} />
          </article>
          <article className="artifact-card">
            <p className="meta-label">Edition 04 PDF</p>
            <h3>Printed manual</h3>
            <p className="note">PDF · 7.0 MB · the October 2026 brand manual for sharing and print.</p>
            <DownloadPill href="/assets/manual/ravex-brand-manual-edition-04.pdf" filename="ravex-brand-manual-edition-04.pdf" onDone={confirmDownload} />
          </article>
        </div>

        <div className="download-group">
          <h3>Logo animations</h3>
          <div className="download-grid logo-anim-grid">
            <article className="download-tile" tabIndex={0}>
              <span className="download-preview video">
                <img src="/assets/video/ravex-logo-horizontal.jpg" alt="" />
                <DownloadPill
                  href="/assets/video/ravex-logo-horizontal.mp4"
                  filename="ravex-logo-horizontal.mp4"
                  label="Download MP4"
                  onDone={confirmDownload}
                />
              </span>
              <span>16:9 Horizontal</span>
            </article>
            <article className="download-tile" tabIndex={0}>
              <span className="download-preview video vertical">
                <img src="/assets/video/ravex-logo-vertical.jpg" alt="" />
                <DownloadPill
                  href="/assets/video/ravex-logo-vertical.mp4"
                  filename="ravex-logo-vertical.mp4"
                  label="Download MP4"
                  onDone={confirmDownload}
                />
              </span>
              <span>9:16 Vertical</span>
            </article>
            <article className="download-tile" tabIndex={0}>
              <span className="download-preview video">
                <img src="/assets/video/ravex-logo-lowerthird.png" alt="" />
                <span className="download-pill-row">
                  <DownloadPill
                    href="/assets/video/ravex-logo-lowerthird.webm"
                    filename="ravex-logo-lowerthird.webm"
                    label="Download WebM"
                    onDone={confirmDownload}
                  />
                  <DownloadPill
                    href="/assets/video/ravex-logo-lowerthird.mp4"
                    filename="ravex-logo-lowerthird.mp4"
                    label="Download MP4"
                    onDone={confirmDownload}
                  />
                </span>
              </span>
              <span>Transparent overlay</span>
            </article>
          </div>
        </div>

        <div className="download-group">
          <div className="download-group-head">
            <h3>Wordmark</h3>
            <SlideSegmented
              label="Wordmark file format"
              value={format}
              options={[
                { value: 'svg', label: 'SVG' },
                { value: 'png', label: 'PNG' },
              ]}
              onChange={setFormat}
            />
          </div>
          <div className="download-grid">
            {wordmarkItems.map((item) => (
              <article className="download-tile" key={item.filename} tabIndex={0}>
                <span className="download-preview" style={{ background: item.ground }}>
                  <img src={item.preview} alt="" />
                  <DownloadPill href={item.href} filename={item.filename} onDone={confirmDownload} />
                </span>
                <span>{item.label}</span>
              </article>
            ))}
          </div>
        </div>

        <div className="download-group">
          <div className="download-group-head">
            <h3>Icon</h3>
            <SlideSegmented
              label="Icon file format"
              value={format}
              options={[
                { value: 'svg', label: 'SVG' },
                { value: 'png', label: 'PNG' },
              ]}
              onChange={setFormat}
            />
          </div>
          <div className="download-grid">
            {iconItems.map((item) => (
              <article className="download-tile" key={item.filename} tabIndex={0}>
                <span className="download-preview" style={{ background: item.ground }}>
                  <img src={item.preview} alt="" />
                  <DownloadPill href={item.href} filename={item.filename} onDone={confirmDownload} />
                </span>
                <span>{item.label}</span>
              </article>
            ))}
          </div>
        </div>

        <div className="download-group">
          <h3>Colour</h3>
          <div className="download-grid">
            {colourItems.map((item) => (
              <article className="download-tile" key={item.filename} tabIndex={0}>
                <span className="download-preview colour" style={{ background: item.ground }}>
                  <DownloadPill href={item.href} filename={item.filename} onDone={confirmDownload} />
                </span>
                <span>{item.label}</span>
              </article>
            ))}
          </div>
        </div>
        <CopyToast message={toast} />
      </div>
    </section>
  )
}

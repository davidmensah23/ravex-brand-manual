import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { SECTIONS } from './brand'
import { EASE, EASE_SOFT, Flip, gsap, prefersReducedMotion, scrollToId } from './motion'

const DOCK_SECTIONS = [
  { id: 'evolution', label: 'Evolution' },
  { id: 'wordmark', label: 'Wordmark' },
  { id: 'colour', label: 'Colour' },
  { id: 'typography', label: 'Type' },
  { id: 'layout', label: 'Layouts' },
  { id: 'in-use', label: 'In Use' },
  { id: 'video', label: 'Video' },
  { id: 'checklist', label: 'Checklist' },
] as const

const WORDMARK_PINS = [
  {
    id: 'case',
    left: '31%',
    top: '58%',
    align: 'center' as const,
    copy: 'Lowercase feels calmer and more welcoming than all-caps',
  },
  {
    id: 'r',
    left: '8%',
    top: '18%',
    align: 'left' as const,
    copy: 'r ear reshaped to match stem weight',
  },
  {
    id: 'ex',
    left: '76%',
    top: '42%',
    align: 'center' as const,
    copy: 'e & x crossbars optically balanced',
  },
  {
    id: 'dot',
    left: '96%',
    top: '80%',
    align: 'right' as const,
    copy: 'One full stop = clear-space unit on all four sides',
  },
] as const

function dockIdFor(active: string) {
  const ids = DOCK_SECTIONS.map((item) => item.id)
  if ((ids as readonly string[]).includes(active)) return active
  const index = SECTIONS.findIndex((section) => section.id === active)
  for (let cursor = index; cursor >= 0; cursor -= 1) {
    const id = SECTIONS[cursor]?.id
    if (id && (ids as readonly string[]).includes(id)) return id
  }
  return ''
}

export function SectionDock({
  active,
  hidden,
}: {
  active: string
  hidden: boolean
}) {
  const railRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLSpanElement>(null)
  const dockActive = dockIdFor(active)

  useLayoutEffect(() => {
    const rail = railRef.current
    const thumb = thumbRef.current
    if (!rail || !thumb) return

    const place = (animate: boolean) => {
      const button = dockActive ? rail.querySelector<HTMLElement>(`[data-dock="${dockActive}"]`) : null
      if (!button) {
        gsap.set(thumb, { autoAlpha: 0 })
        return
      }
      const reduce = prefersReducedMotion()
      const state = Flip.getState(thumb)
      gsap.set(thumb, {
        x: button.offsetLeft,
        width: button.offsetWidth,
        autoAlpha: 1,
      })
      if (animate && !reduce) {
        Flip.from(state, { duration: 0.46, ease: EASE_SOFT, absolute: false })
      }
      const railBox = rail.getBoundingClientRect()
      const buttonBox = button.getBoundingClientRect()
      if (buttonBox.left < railBox.left || buttonBox.right > railBox.right) {
        rail.scrollTo({
          left: button.offsetLeft - rail.clientWidth / 2 + button.offsetWidth / 2,
          behavior: reduce ? 'auto' : 'smooth',
        })
      }
    }

    place(true)
    const onResize = () => place(false)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [dockActive, hidden])

  if (hidden) return null

  return (
    <nav className="section-dock" aria-label="Manual chapters">
      <div className="section-dock-rail" ref={railRef}>
        <span className="section-dock-thumb" ref={thumbRef} aria-hidden="true" />
        {DOCK_SECTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="section-dock-btn"
            data-dock={item.id}
            aria-current={dockActive === item.id ? 'true' : undefined}
            onClick={() => scrollToId(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  )
}

export function WordmarkPins({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const [open, setOpen] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const skipClick = useRef(false)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(null)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(null)
    }
    window.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className={`wordmark-pins tone-${tone}`} ref={rootRef}>
      {WORDMARK_PINS.map((pin) => {
        const expanded = open === pin.id
        return (
          <button
            key={pin.id}
            type="button"
            className={`decision-pin align-${pin.align}${expanded ? ' open' : ''}`}
            style={{ left: pin.left, top: pin.top }}
            aria-expanded={expanded}
            aria-label={pin.copy}
            onMouseEnter={() => setOpen(pin.id)}
            onMouseLeave={() => setOpen((current) => (current === pin.id ? null : current))}
            onFocus={() => {
              skipClick.current = true
              setOpen(pin.id)
            }}
            onBlur={() => {
              skipClick.current = false
              setOpen((current) => (current === pin.id ? null : current))
            }}
            onClick={() => {
              if (skipClick.current) {
                skipClick.current = false
                return
              }
              setOpen((current) => (current === pin.id ? null : pin.id))
            }}
          >
            <span className="pin-dot" aria-hidden="true" />
            <span className="pin-pill">{pin.copy}</span>
          </button>
        )
      })}
    </div>
  )
}

export function EraCompare({
  before,
  after,
}: {
  before: ReactNode
  after: ReactNode
}) {
  const [era, setEra] = useState<'before' | 'after'>('after')
  const stageRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLSpanElement>(null)
  const beforeRef = useRef<HTMLDivElement>(null)
  const afterRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const thumb = thumbRef.current
    const active = stageRef.current?.parentElement?.querySelector<HTMLElement>(`[data-era="${era}"]`)
    if (!thumb || !active) return
    gsap.to(thumb, {
      x: active.offsetLeft,
      width: active.offsetWidth,
      duration: prefersReducedMotion() ? 0 : 0.4,
      ease: EASE,
      overwrite: true,
    })
  }, [era])

  useEffect(() => {
    const show = era === 'before' ? beforeRef.current : afterRef.current
    const hide = era === 'before' ? afterRef.current : beforeRef.current
    if (!show || !hide) return
    if (prefersReducedMotion()) {
      gsap.set(show, { autoAlpha: 1 })
      gsap.set(hide, { autoAlpha: 0 })
      return
    }
    gsap.to(hide, { autoAlpha: 0, duration: 0.38, ease: EASE, overwrite: true })
    gsap.fromTo(show, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.46, ease: EASE_SOFT, overwrite: true })
  }, [era])

  return (
    <div className="era-compare">
      <div className="era-toggle" role="tablist" aria-label="Wordmark era" ref={stageRef}>
        <span className="era-thumb" ref={thumbRef} aria-hidden="true" />
        {(['before', 'after'] as const).map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            data-era={item}
            className="era-btn"
            aria-selected={era === item}
            onClick={() => setEra(item)}
          >
            {item === 'before' ? 'Before' : 'After'}
          </button>
        ))}
      </div>
      <div className="era-stage" tabIndex={0}>
        <div className="era-pane era-before" ref={beforeRef}>
          {before}
        </div>
        <div className="era-pane era-after" ref={afterRef}>
          {after}
        </div>
        <p className="era-note">
          {era === 'before'
            ? 'The earlier mark was set in capitals, without the full stop.'
            : 'Lowercase feels calmer and more welcoming than all-caps, and the stop finishes the mark.'}
        </p>
      </div>
    </div>
  )
}

export function SlideSegmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: ReadonlyArray<{ value: T; label: string }>
  onChange: (value: T) => void
}) {
  const railRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLSpanElement>(null)
  const optionKey = options.map((option) => `${String(option.value)}:${option.label}`).join('|')

  useLayoutEffect(() => {
    const thumb = thumbRef.current
    const active = railRef.current?.querySelector<HTMLElement>(`[data-value="${String(value)}"]`)
    if (!thumb || !active) return
    gsap.to(thumb, {
      x: active.offsetLeft,
      width: active.offsetWidth,
      duration: prefersReducedMotion() ? 0 : 0.38,
      ease: EASE,
      overwrite: true,
    })
  }, [value, optionKey])

  return (
    <div className="slide-seg" role="group" aria-label={label} ref={railRef}>
      <span className="slide-seg-thumb" ref={thumbRef} aria-hidden="true" />
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          className="slide-seg-btn"
          data-value={String(option.value)}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function CopyToast({ message }: { message: string }) {
  const toastRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = toastRef.current
    if (!node || !message) return
    if (prefersReducedMotion()) {
      gsap.set(node, { autoAlpha: 1, y: 0 })
      return
    }
    gsap.fromTo(node, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.36, ease: EASE })
  }, [message])

  if (!message) return null
  return (
    <div className="copy-toast" ref={toastRef} role="status">
      {message}
    </div>
  )
}

export function GalleryLightbox({
  items,
  index,
  onClose,
  onIndex,
}: {
  items: ReadonlyArray<{ src: string; alt: string; title: string; medium: string }>
  index: number
  onClose: () => void
  onIndex: (next: number) => void
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const item = items[index]

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.body.classList.add('lightbox-open')
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') onIndex((index + 1) % items.length)
      if (event.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      document.body.classList.remove('lightbox-open')
      window.removeEventListener('keydown', onKey)
    }
  }, [index, items.length, onClose, onIndex])

  useEffect(() => {
    const node = rootRef.current
    if (!node) return
    if (prefersReducedMotion()) {
      gsap.set(node, { autoAlpha: 1 })
      gsap.set(node.querySelector('.lightbox-frame'), { scale: 1, autoAlpha: 1 })
      return
    }
    gsap.fromTo(node, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.32, ease: EASE })
    gsap.fromTo(
      node.querySelector('.lightbox-frame'),
      { autoAlpha: 0, scale: 0.985 },
      { autoAlpha: 1, scale: 1, duration: 0.46, ease: EASE_SOFT },
    )
  }, [index])

  if (!item) return null

  return (
    <div className="lightbox" ref={rootRef} role="dialog" aria-modal="true" aria-label={item.title}>
      <button className="lightbox-close" type="button" onClick={onClose}>
        Close
      </button>
      <button
        className="lightbox-nav prev"
        type="button"
        aria-label="Previous application"
        onClick={() => onIndex((index - 1 + items.length) % items.length)}
      >
        ←
      </button>
      <figure className="lightbox-frame">
        <img src={item.src} alt={item.alt} />
        <figcaption>
          <strong>{item.title}</strong>
          <span>{item.medium}</span>
        </figcaption>
      </figure>
      <button
        className="lightbox-nav next"
        type="button"
        aria-label="Next application"
        onClick={() => onIndex((index + 1) % items.length)}
      >
        →
      </button>
    </div>
  )
}


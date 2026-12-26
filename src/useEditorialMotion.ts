import { useEffect } from 'react'
import { EASE, gsap, prefersReducedMotion } from './motion'

function wrapRise(el: HTMLElement) {
  if (el.querySelector(':scope > .rise-inner')) return
  const inner = document.createElement('span')
  inner.className = 'rise-inner'
  while (el.firstChild) inner.appendChild(el.firstChild)
  el.appendChild(inner)
  el.classList.add('rise-mask')
}

export function useEditorialMotion() {
  useEffect(() => {
    if (prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      const riseTargets = gsap.utils.toArray<HTMLElement>('.section-title, .lede, .chapter-num, .cover h1, .block > .note')
      riseTargets.forEach((el) => {
        wrapRise(el)
        const inner = el.querySelector('.rise-inner')
        if (!inner) return
        gsap.fromTo(
          inner,
          { y: 16 },
          {
            y: 0,
            duration: 0.78,
            ease: EASE,
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          },
        )
      })

      const groups: Array<[string, string]> = [
        ['.swatch-grid', '.swatch'],
        ['.mock-gallery', '.mock'],
        ['.contrast-table tbody', 'tr'],
        ['.icon-grid', '.icon-cell'],
        ['.frame-strip', '.frame-card'],
        ['.misuse-grid', 'figure'],
        ['.evo-grid', 'figure'],
        ['.download-grid', '.download-card'],
      ]

      groups.forEach(([parentSel, childSel]) => {
        gsap.utils.toArray<HTMLElement>(parentSel).forEach((parent) => {
          const children = parent.querySelectorAll(childSel)
          if (!children.length) return
          gsap.fromTo(
            children,
            { y: 16, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.7,
              stagger: 0.055,
              ease: EASE,
              clearProps: 'transform,opacity,visibility',
              scrollTrigger: {
                trigger: parent,
                start: 'top 88%',
                once: true,
              },
            },
          )
        })
      })
    })

    return () => ctx.revert()
  }, [])
}

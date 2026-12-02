import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { bindJourneyNavigation, journeyLabelForHash } from './journeyNavigation'

gsap.registerPlugin(ScrollTrigger)

const desktop = '(min-width: 900px) and (min-height: 650px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
const resumeKey = 'connecta-journey:reload-position'
const motion = {
  intro: [0, 0, 1], search: [0, -1, 1], map: [3, 0, .95], professional: [5, 0, .94],
  service: [4, 0, .97], request: [5, 0, .98], chat: [-8, 0, .91], trust: [5, 0, .92],
}

export function useJourneyTimeline(section, stage, chapters) {
  const ready = useRef(false)

  useEffect(() => {
    const root = section.current
    const visual = stage.current
    const mm = gsap.matchMedia()
    const media = window.matchMedia(desktop)
    const fontsReady = Promise.resolve(document.fonts?.ready)
    let fallbackFrame
    let disposed = false

    function restoreStaticAnchor() {
      const hash = window.location.hash
      if (disposed || media.matches || !journeyLabelForHash(hash)) return
      cancelAnimationFrame(fallbackFrame)
      fallbackFrame = requestAnimationFrame(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start', behavior: 'instant' })
      })
    }

    fontsReady.then(restoreStaticAnchor)
    media.addEventListener('change', restoreStaticAnchor)

    mm.add(desktop, () => {
      root.setAttribute('data-cinematic', '')
      const select = gsap.utils.selector(visual)
      const screen = key => select('[data-screen="' + key + '"]')[0]
      const navHeight = () => root.closest('.landing').querySelector('.landing-header').offsetHeight
      const world = select('.cj-world')[0]
      const phone = select('.cj-phone-main')[0]
      const dark = select('.cj-tone-dark')[0]
      const mint = select('.cj-tone-mint')[0]
      const duration = chapters.reduce((sum, chapter) => sum + chapter.duration, 0)
      const line = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } })
      const spans = []
      let time = 0
      let previousScreen = screen('home')
      let previousPhone = true

      gsap.set(select('[data-title], [data-scene], [data-screen], [data-beat], .cj-phone-main'), { autoAlpha: 0 })
      gsap.set([dark, mint], { opacity: 0 })
      gsap.set([select('[data-title="intro"]')[0], select('[data-scene="intro"]')[0], phone, screen('home')], { autoAlpha: 1 })

      chapters.forEach((chapter, index) => {
        const { key, duration: length, phone: image, tone } = chapter
        const start = time
        const enter = length * .17
        const exit = length * .16
        const end = start + length
        const leave = end - exit
        const hold = start + length * (key === 'admin' ? .7 : .58)
        const composed = start + length * (key === 'admin' ? .65 : .55)
        const title = select('[data-title="' + key + '"]')[0]
        const scene = select('[data-scene="' + key + '"]')[0]
        const beats = [...scene.querySelectorAll('[data-beat]')]
        const photo = image && screen(image)
        const map = key === 'map'
        const captions = key === 'chat'
        const last = index === chapters.length - 1

        spans.push({ end, key, composed, leave: last ? end : leave })
        line.addLabel(key, start)
        line.addLabel(key + ':hold', hold)
        line.addLabel(key + ':exit', leave)
        if (chapter.id) root.style.setProperty('--cj-anchor-' + chapter.id, String(hold / duration))

        // Exit completes before the next title or group can start.
        const incoming = [title, scene]
        line.fromTo(incoming, { autoAlpha: index === 0 ? 1 : 0, y: 12 }, {
          autoAlpha: 1, y: 0, duration: enter, immediateRender: false,
        }, start)
        if (!last) line.to(incoming, { autoAlpha: 0, y: -10, duration: exit }, leave)

        line.to(dark, { opacity: tone === 'dark' ? 1 : 0, duration: enter * .8 }, start)
        line.to(mint, { opacity: tone === 'mint' ? 1 : 0, duration: enter * .8 }, start)

        if (photo) {
          const [xPercent, yPercent, scale] = motion[key] ?? motion.intro
          const x = () => key === 'chat' ? -world.clientWidth * .39 : 0
          if (!previousPhone) line.set(phone, { x, xPercent, yPercent, scale }, start)
          line.to(phone, { autoAlpha: 1, x, xPercent, yPercent, scale, duration: enter }, start)
          if (photo !== previousScreen) {
            line.set(photo, { zIndex: 2 }, start)
            if (previousScreen) line.set(previousScreen, { zIndex: 1 }, start)
            line.fromTo(photo, { autoAlpha: 0 }, { autoAlpha: 1, duration: enter * .78, immediateRender: false }, start)
            if (previousScreen) line.set(previousScreen, { autoAlpha: 0 }, start + enter * .78)
          }
          if (!chapters[index + 1]?.phone) line.to(phone, { autoAlpha: 0, scale: .91, duration: exit }, leave)
        }

        if (beats.length) {
          const beatStart = start + length * (map ? .1 : .13)
          const step = length * (map ? .035 : .05)
          beats.forEach((beat, beatIndex) => {
            line.fromTo(beat, { autoAlpha: 0, y: map ? -12 : 10, scale: captions ? .96 : .93 }, {
              autoAlpha: 1, y: 0, scale: 1, duration: length * .079, immediateRender: false,
            }, beatStart + beatIndex * step)
          })
        }

        const stroke = scene.querySelector('[data-stroke]')
        if (stroke) {
          line.fromTo(stroke, { strokeDashoffset: 1 }, {
            strokeDashoffset: 0, duration: length * .16, immediateRender: false,
          }, start + length * (key === 'request' ? .38 : .29))
        }
        const event = scene.querySelector('[data-report]')
        if (event) {
          line.fromTo(event, { autoAlpha: 0, xPercent: 0 }, { autoAlpha: 1, xPercent: 115, duration: length * .2, immediateRender: false }, start + length * .15)
          line.to(event, { autoAlpha: 0, duration: length * .08 }, start + length * .35)
          line.fromTo(scene.querySelector('.cj-report-highlight'), { autoAlpha: 0 }, { autoAlpha: 1, duration: length * .1, immediateRender: false }, start + length * .36)
          line.to(scene.querySelector('.cj-report-highlight'), { autoAlpha: 0, duration: length * .14 }, start + length * .49)
        }

        // Extend the clock through the last stable composition.
        line.set({}, {}, end)
        previousScreen = photo || previousScreen
        previousPhone = Boolean(photo)
        time = end
      })

      let active
      let phase
      function updateScene() {
        const now = line.time()
        const { key, composed, leave } = spans.find(({ end }) => now < end) ?? spans.at(-1)
        const nextPhase = now < composed ? 'enter' : now <= leave ? 'hold' : 'exit'
        if (key !== active) {
          visual.setAttribute('data-chapter', key)
          active = key
        }
        if (phase !== nextPhase) {
          visual.setAttribute('data-phase', nextPhase)
          phase = nextPhase
        }
      }
      line.eventCallback('onUpdate', updateScene)
      updateScene()

      let trigger
      try {
        trigger = ScrollTrigger.create({
          trigger: root, animation: line, pin: visual, pinSpacing: false,
          start: () => 'top ' + navHeight() + 'px',
          end: () => '+=' + Math.max(1, root.offsetHeight - visual.offsetHeight),
          scrub: 1.05, invalidateOnRefresh: true,
          onToggle: ({ isActive }) => visual.setAttribute('data-in-view', String(Boolean(isActive))),
        })
      } catch (error) {
        root.removeAttribute('data-cinematic')
        line.kill()
        throw error
      }
      visual.setAttribute('data-in-view', String(Boolean(trigger.isActive)))

      const preload = () => select('img[loading="lazy"]').forEach(img => {
        img.setAttribute('loading', 'eager')
        img.decode().catch(() => {})
      })
      const near = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return
        preload()
        near.disconnect()
      }, { rootMargin: '900px 0px' }) : null
      if (near) near.observe(root)
      else preload()

      const navigation = bindJourneyNavigation(trigger, preload)

      const remember = () => {
        try {
          if (trigger.progress > 0 && trigger.progress < 1) sessionStorage.setItem(resumeKey, String(trigger.progress))
          else sessionStorage.removeItem(resumeKey)
        } catch { /* ScrollTrigger still tracks native scroll. */ }
      }
      window.addEventListener('pagehide', remember)
      let restoreFrame
      let cancelled = false
      fontsReady.then(() => {
        if (cancelled) return
        restoreFrame = requestAnimationFrame(() => {
          if (navigation.isScrolling()) return
          trigger.refresh()
          const followedHash = navigation.followHash()
          if (ready.current) return
          ready.current = true
          try {
            const progress = Number(sessionStorage.getItem(resumeKey))
            sessionStorage.removeItem(resumeKey)
            if (followedHash || performance.getEntriesByType('navigation')[0]?.type !== 'reload' || !(progress > 0 && progress < 1)) return
            window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * progress, behavior: 'instant' })
            ScrollTrigger.update()
            trigger.getTween()?.progress(1)
            line.progress(progress)
          } catch { /* Native scroll restoration remains available. */ }
        })
      })

      return () => {
        cancelled = true
        cancelAnimationFrame(restoreFrame)
        window.removeEventListener('pagehide', remember)
        navigation.dispose()
        near?.disconnect()
        trigger.kill()
        root.removeAttribute('data-cinematic')
        visual.removeAttribute('data-in-view')
        visual.removeAttribute('data-phase')
      }
    })

    return () => {
      disposed = true
      cancelAnimationFrame(fallbackFrame)
      media.removeEventListener('change', restoreStaticAnchor)
      mm.revert()
    }
  }, [section, stage, chapters])
}

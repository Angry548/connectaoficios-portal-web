import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { bindJourneyNavigation } from './journeyNavigation'

gsap.registerPlugin(ScrollTrigger)

export const motionQuery = '(min-height: 500px) and (prefers-reduced-motion: no-preference)'

export function useMobileJourney(stage, chapters) {
  useLayoutEffect(() => {
    const view = stage.current
    const root = view.closest('.cj')
    const mm = gsap.matchMedia()
    mm.add(motionQuery, () => {
      const find = gsap.utils.selector(view)
      const line = gsap.timeline({ paused: true, defaults: { ease: 'power1.inOut' } })
      const phone = find('.cj-phone-main')[0]
      const worker = find('.cj-phone-worker')[0]
      const product = find('.mj-product')[0]
      const screenFor = chapter => chapter.phone || 'request'
      const tones = { mint: '#e6f6f0', dark: '#102e44' }
      let time = 0
      let priorScreen
      const starts = []
      chapters.forEach((chapter, index) => {
        const { key, duration } = chapter
        starts.push(time)
        const copy = find('[data-copy="' + key + '"]')
        const extra = find('[data-extra="' + key + '"]')
        const screen = find('[data-image="' + screenFor(chapter) + '"]')
        const enter = index ? .24 : 0
        if (index) {
          const previous = chapters[index - 1].key
          line.to(find('[data-copy="' + previous + '"]'), { autoAlpha: 0, y: -16, duration: .14 }, time)
          line.to(find('[data-extra="' + previous + '"]'), { autoAlpha: 0, duration: .16 }, time)
        }
        line.fromTo(copy, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: enter * .7, immediateRender: false }, time + enter * .6)
        line.to(extra, { autoAlpha: 1, duration: enter }, time + enter * .5)
        if (priorScreen !== screen[0]) {
          if (priorScreen) line.to(priorScreen, { autoAlpha: 0, duration: enter }, time)
          line.to(screen, { autoAlpha: 1, duration: enter }, time)
          priorScreen = screen[0]
        }
        line.to(view, { backgroundColor: tones[chapter.tone] || '#f7fcfa', color: chapter.tone === 'dark' ? '#ffffff' : '#123449', duration: enter }, time)
        line.to(phone, { scale: key === 'admin' ? .32 : key === 'chat' ? .8 : 1,
          x: () => key === 'chat' ? -product.clientWidth * .24 : 0,
          yPercent: key === 'admin' ? 34 : 0, autoAlpha: key === 'ecosystem' ? 0 : 1, duration: enter }, time)
        line.to(worker, { autoAlpha: key === 'chat' ? 1 : 0, x: () => product.clientWidth * .24, scale: .8, duration: enter }, time)
        line.to(find('.mj-report'), { autoAlpha: key === 'admin' ? 1 : 0, duration: enter }, time)
        line.to(find('.mj-network'), { autoAlpha: key === 'ecosystem' ? 1 : 0, duration: enter }, time)
        line.to(find('.mj-ring'), { autoAlpha: key === 'map' ? 1 : 0, duration: enter }, time)
        if (key === 'request' || key === 'chat') {
          line.fromTo(extra[0].children, { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, stagger: .075, duration: .12, immediateRender: false }, time + .2)
        }
        line.addLabel(key + ':hold', time + duration * .65)
        time += duration
      })
      line.to({}, { duration: .001 }, time)
      root.setAttribute('data-cinematic', '')
      const trigger = ScrollTrigger.create({
        trigger: root, animation: line, scrub: .9, invalidateOnRefresh: true,
        start: () => 'top top+=' + parseFloat(getComputedStyle(view).top),
        end: () => '+=' + (root.offsetHeight - view.offsetHeight),
        onToggle: self => { view.dataset.inView = String(self.isActive) },
      })
      const nav = bindJourneyNavigation(trigger, () => {})
      line.eventCallback('onUpdate', () => {
        const index = starts.findLastIndex(start => line.time() >= start + .14)
        const key = chapters[Math.max(0, index)].key
        if (view.dataset.chapter !== key) view.dataset.chapter = key
      })
      let disposed = false
      const frame = requestAnimationFrame(() => { trigger.refresh(); nav.followHash() })
      document.fonts.ready.then(() => { if (!disposed) trigger.refresh() })
      return () => {
        disposed = true
        cancelAnimationFrame(frame)
        nav.dispose()
        root.removeAttribute('data-cinematic')
      }
    })
    return () => mm.revert()
  }, [stage, chapters])
}

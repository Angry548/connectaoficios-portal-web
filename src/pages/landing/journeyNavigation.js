import { ScrollTrigger } from 'gsap/ScrollTrigger'

const labels = {
  '#como-funciona': 'intro:hold',
  '#funciones': 'map:hold',
  '#administracion': 'admin:hold',
}

let activeJourney

export function journeyLabelForHash(hash) {
  return labels[hash]
}

export function journeySectionForChapter(chapter) {
  if (chapter === 'search' || chapter === 'map') return 'funciones'
  if (chapter === 'admin') return 'administracion'
  return 'como-funciona'
}

export function scrollJourneyToLabel(label, behavior = 'smooth') {
  return label ? activeJourney?.(label, behavior) ?? false : false
}

export function bindJourneyNavigation(trigger, preload) {
  const timeline = trigger.animation
  let pending
  let historyFrame

  function settleAtTarget() {
    if (!pending || Math.abs(window.scrollY - pending.top) > 1) return
    const { time } = pending
    pending = undefined
    // A native instant scroll can arrive before ScrollTrigger's scroll listener.
    ScrollTrigger.update()
    // The scroll is finished. Complete the scrub at the scene's composed frame.
    trigger.getTween()?.progress(1)
    timeline.time(time)
  }

  function scrollToLabel(label, behavior) {
    const time = timeline.labels[label]
    if (typeof time !== 'number') return false
    const progress = time / timeline.duration()
    const top = trigger.start + progress * (trigger.end - trigger.start)
    preload()
    pending = { top, time }
    window.scrollTo({ top, behavior })
    settleAtTarget()
    return true
  }

  function followHash() {
    return scrollJourneyToLabel(journeyLabelForHash(window.location.hash), 'instant')
  }

  function restoreHistory() {
    cancelAnimationFrame(historyFrame)
    historyFrame = requestAnimationFrame(followHash)
  }

  function cancelPending() {
    pending = undefined
  }

  activeJourney = scrollToLabel
  window.addEventListener('scroll', settleAtTarget, { passive: true })
  document.addEventListener('scrollend', settleAtTarget)
  window.addEventListener('wheel', cancelPending, { passive: true })
  window.addEventListener('touchstart', cancelPending, { passive: true })
  window.addEventListener('popstate', restoreHistory)
  window.addEventListener('hashchange', restoreHistory)

  return {
    followHash,
    isScrolling: () => Boolean(pending),
    dispose() {
      if (activeJourney === scrollToLabel) activeJourney = undefined
      cancelAnimationFrame(historyFrame)
      window.removeEventListener('scroll', settleAtTarget)
      document.removeEventListener('scrollend', settleAtTarget)
      window.removeEventListener('wheel', cancelPending)
      window.removeEventListener('touchstart', cancelPending)
      window.removeEventListener('popstate', restoreHistory)
      window.removeEventListener('hashchange', restoreHistory)
    },
  }
}

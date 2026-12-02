import { useState } from 'react'
import brand from '../../assets/brand/symbol.svg'

const portraits = import.meta.glob('../../assets/landing/avatars/*.webp', { eager: true, import: 'default', query: '?url' })
const names = {
  carlos: 'carlos-hernandez',
  ana: 'ana-ramirez',
  luis: 'luis-romero',
  mariana: 'mariana-lopez',
  daniela: 'daniela-martinez',
}

export function DemoPortrait({ person, alt = '', eager = false }) {
  const [failed, setFailed] = useState(false)
  const source = portraits['../../assets/landing/avatars/' + names[person] + '.webp']
  return (
    <img className="landing-portrait" src={failed ? brand : source ?? brand} alt={alt}
      width="256" height="256" loading={eager ? 'eager' : 'lazy'} decoding="async"
      onError={() => setFailed(true)} />
  )
}

import { useEffect, useRef } from 'react'
import BuildOutlined from '@mui/icons-material/BuildOutlined'
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined'
import PhotoOutlined from '@mui/icons-material/PhotoOutlined'
import './ConnectionField.css'

const heroNodes = [[59, 320], [162, 386], [536, 105], [593, 308]]
const locations = [
  [LocationOnOutlined, 68, 148],
  [BuildOutlined, 149, 425],
]

const journeyRoutes = {
  map: { viewBox: '0 0 280 100', path: 'M4 79C64 77 56 18 145 25S210 86 275 36' },
  chat: { viewBox: '0 0 280 90', path: 'M3 70Q74 0 139 51T277 20' },
  admin: { viewBox: '0 0 250 90', path: 'M6 62C66 84 135 79 170 50S221 14 243 12' },
}

function HeroField() {
  const field = useRef(null)

  useEffect(() => {
    const node = field.current
    if (!node || typeof IntersectionObserver !== 'function') return
    const observer = new IntersectionObserver(([entry]) => {
      node.toggleAttribute('data-ambient-active', entry.isIntersecting)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <svg ref={field} className="landing-hero-field" viewBox="0 0 620 540" aria-hidden="true" focusable="false">
      <path className="landing-field-loop" d="M59 320c-29-42-10-122 40-145l114-54c49-23 89-5 116 30s19 83-30 106l-114 55c-54 25-92 8-111-22Z" />
      <path className="landing-field-loop" d="M311 304c-26-39-14-88 36-111l102-49c49-24 101-9 126 29s17 90-32 114l-109 52c-51 24-96 4-123-35Z" />
      <path className="landing-field-route" d="M59 320q49 70 103 66t101-61M536 105q67 18 69 107t-12 96" />
      {heroNodes.map(([x, y]) => <circle className="landing-field-node" key={x} cx={x} cy={y} r="5" />)}
      {locations.map(([Icon, x, y]) => <g className="landing-field-symbol" key={x} transform={`translate(${x} ${y})`}>
        <Icon />
      </g>)}
    </svg>
  )
}

export function ConnectionField({ variant = 'hero' }) {
  if (variant === 'hero') return <HeroField />

  const { viewBox, path } = journeyRoutes[variant]
  return (
    <svg className={'cj-field cj-field-' + variant} viewBox={viewBox} aria-hidden="true" focusable="false">
      <path d={path} pathLength="1" data-stroke={variant === 'map' ? '' : undefined} />
      {variant === 'chat' && <g className="cj-field-attachment" transform="translate(133 17)"><PhotoOutlined /></g>}
      {variant !== 'map' && <circle className="cj-field-signal" r="4" style={{ offsetPath: 'path("' + path + '")' }} />}
    </svg>
  )
}

import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import {
  AdminPanelSettingsOutlined, Android, ArrowDownward, ArrowForward,
  BuildOutlined, ChatBubbleOutlined, CheckCircleOutlined, Close, DownloadOutlined,
  LocationOnOutlined, Menu, PersonOutlined,
} from '@mui/icons-material'
import { QRCodeSVG } from 'qrcode.react'
import symbol from '../assets/brand/symbol.svg'
import client from '../assets/landing/clean/mobile-client-home.webp'
import map from '../assets/landing/clean/mobile-map.webp'
import ranking from '../assets/landing/clean/mobile-ranking-portraits.webp'
import worker from '../assets/landing/clean/mobile-worker-services.webp'
import { demo } from '../assets/landing/demo-content'
import { DemoPortrait } from './landing/DemoPortrait'
import { ConnectaJourney } from './landing/ConnectaJourney'
import { ConnectionField } from './landing/ConnectionField'
import { LocalTrades } from './landing/LocalTrades'
import { journeyLabelForHash, journeySectionForChapter, scrollJourneyToLabel } from './landing/journeyNavigation'
import './LandingPage.css'
import './landing/ArtDirection.css'

const apkUrl = import.meta.env.VITE_APK_DOWNLOAD_URL?.trim()
const electrician = demo.workers[1]
const roleSection = { clientes: 0, trabajadores: 1 }
const navigation = [
  ['como-funciona', 'Cómo funciona'], ['clientes', 'Cliente'],
  ['trabajadores', 'Trabajador'], ['funciones', 'Tecnología'],
  ['administracion', 'Administración'], ['descargar', 'Descargar'],
]

const roles = [
  { id: 'clientes', label: 'Cliente', icon: PersonOutlined, title: 'Encuentra a la persona indicada',
    description: 'Explora servicios cerca de ti y coordina el trabajo desde la primera búsqueda.',
    image: client, alt: 'Inicio del cliente con acceso al ranking de trabajadores',
    items: ['Búsqueda con filtros', 'Mapa y cobertura', 'Ranking', 'Solicitudes', 'Chat', 'Reseñas'] },
  { id: 'trabajadores', label: 'Trabajador', icon: BuildOutlined, title: 'Haz visible tu experiencia',
    description: 'Publica lo que sabes hacer y organiza las solicitudes de tus clientes.',
    image: worker, alt: 'Mis servicios con opciones de edición, horarios y zonas',
    items: ['Perfil profesional', 'Mis servicios', 'Zonas de cobertura', 'Solicitudes recibidas', 'Reputación', 'Chat'] },
]

function Brand({ lazy = false }) {
  return (
    <a className="landing-brand" href="#inicio">
      <img src={symbol} alt="" width="36" height="36" loading={lazy ? 'lazy' : 'eager'} />
      ConnectaOficios
    </a>
  )
}

function LandingNavbar({ role, selectRole, followJourneyLink }) {
  const [expanded, setExpanded] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [currentSection, setCurrentSection] = useState('inicio')
  const toggle = useRef(null)
  const header = useRef(null)


  useEffect(() => {
    let frame
    const sections = ['inicio', 'como-funciona', 'funciones', 'administracion', 'experiencias', 'descargar']
      .map((id) => document.getElementById(id)).filter(Boolean)
    const journey = document.getElementById('como-funciona')
    const journeySection = () => {
      const stage = journey?.querySelector('.cj-stage')
      if (!journey?.hasAttribute('data-cinematic') || !stage?.dataset.chapter) return undefined
      if (stage.dataset.inView === 'true') return journeySectionForChapter(stage.dataset.chapter)
      const { top, height } = stage.getBoundingClientRect()
      const pinned = height > 0 && Math.abs(top - header.current.offsetHeight) <= 2
      return pinned ? journeySectionForChapter(stage.dataset.chapter) : undefined
    }
    const update = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        header.current.style.setProperty('--scroll-progress', max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)
        setScrolled(window.scrollY > 12)
        const activeJourneySection = journeySection()
        if (activeJourneySection) {
          setCurrentSection(activeJourneySection)
        } else {
          const cinematic = journey?.hasAttribute('data-cinematic')
          const current = sections.findLast((section) => (
            (!cinematic || !['funciones', 'administracion'].includes(section.id)) &&
            section.getBoundingClientRect().top <= window.innerHeight * .35
          ))
          setCurrentSection(current?.id ?? 'inicio')
        }
        frame = null
      })
    }
    update()
    const observer = new MutationObserver(() => {
      const activeJourneySection = journeySection()
      // ScrollTrigger updates outside React. Expose the chapter before the settled frame is read.
      if (activeJourneySection) flushSync(() => setCurrentSection(activeJourneySection))
      else update()
    })
    if (journey) observer.observe(journey, { subtree: true, attributeFilter: ['data-chapter', 'data-in-view'] })
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <header ref={header} className="landing-header" data-scrolled={scrolled} onKeyDown={(event) => {
      if (event.key === 'Escape' && expanded) {
        setExpanded(false)
        toggle.current.focus()
      }
    }}>
      <div className="landing-wrap landing-nav">
        <Brand />
        <button ref={toggle} className="landing-menu" type="button" aria-expanded={expanded}
          aria-controls="landing-navigation" aria-label={expanded ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setExpanded(!expanded)}>
          {expanded ? <Close /> : <Menu />}
        </button>
        <nav id="landing-navigation" className="landing-navlinks" aria-label="Navegación principal" data-expanded={expanded}>
          {navigation.map(([id, label]) => (
            <a key={id} href={'#' + id} aria-current={currentSection === id || (currentSection === 'experiencias' && roles[role].id === id) ? 'location' : undefined} onClick={(event) => {
              if (Object.hasOwn(roleSection, id)) selectRole(roleSection[id])
              setExpanded(false)
              followJourneyLink(event)
            }} className={id === 'descargar' ? 'landing-button landing-button-primary' : undefined}>
              {id === 'descargar' ? 'Descargar' : label}
            </a>
          ))}
          <Link className="landing-button landing-button-outline" to="/login">Portal <ArrowForward /></Link>
        </nav>
      </div>
      <div className="landing-progress" aria-hidden="true" />
    </header>
  )
}

function Phone({ src, alt, eager = false, className = '' }) {
  return (
    <div className={'landing-phone ' + className}>
      <img src={src} alt={alt} width="640" height="1270" loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </div>
  )
}

function LandingHero({ followJourneyLink }) {
  const tiltFrame = useRef(null)
  useEffect(() => () => cancelAnimationFrame(tiltFrame.current), [])

  function tilt(event) {
    if (event.pointerType !== 'mouse' || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    const scene = event.currentTarget
    const bounds = scene.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    cancelAnimationFrame(tiltFrame.current)
    tiltFrame.current = requestAnimationFrame(() => {
      scene.style.setProperty('--tilt-x', (-y * 8) + 'deg')
      scene.style.setProperty('--tilt-y', (x * 8) + 'deg')
      scene.style.setProperty('--hero-bg-x', (x * 6) + 'px')
      scene.style.setProperty('--hero-bg-y', (y * 6) + 'px')
      scene.style.setProperty('--hero-fg-x', (x * 16) + 'px')
      scene.style.setProperty('--hero-fg-y', (y * 16) + 'px')
    })
  }

  return (
    <section className="landing-hero" id="inicio" tabIndex={-1}>
      <div className="landing-wrap landing-hero-grid">
        <div className="landing-hero-copy">
          <p className="landing-eyebrow landing-badge"><LocationOnOutlined /> Servicios y talento local en El Salvador</p>
          <h1>Talento local. <em>Soluciones cerca.</em></h1>
          <p className="landing-lead">Encuentra servicios cerca de ti o haz visible tu oficio. Del mapa a la conversación, todo en ConnectaOficios.</p>
          <div className="landing-actions">
            <a className="landing-button landing-button-primary" href="#descargar"><DownloadOutlined /> Descargar aplicación</a>
            <a className="landing-button landing-button-outline" href="#como-funciona" onClick={followJourneyLink}>Explorar cómo funciona <ArrowDownward /></a>
          </div>
          <Link className="landing-admin-link" to="/login">Portal administrativo <ArrowForward /></Link>
        </div>
        <figure className="landing-scene" onPointerMove={tilt} onPointerLeave={(event) => {
          cancelAnimationFrame(tiltFrame.current)
          for (const property of ['--tilt-x', '--tilt-y', '--hero-bg-x', '--hero-bg-y', '--hero-fg-x', '--hero-fg-y']) {
            event.currentTarget.style.removeProperty(property)
          }
        }}>
          <div className="landing-orbit" aria-hidden="true" />
          <div className="landing-assembly" aria-hidden="true"><i /><i /><i /></div>
          <ConnectionField />
          <div className="landing-hero-devices">
            <Phone src={ranking} alt="Ranking de trabajadores de ConnectaOficios" eager className="landing-phone-back" />
            <Phone src={map} alt="Exploración de servicios con vista de mapa y opción de marcadores" eager className="landing-phone-front" />
          </div>
          <span className="landing-float landing-float-location"><LocationOnOutlined /> Servicios cerca de ti</span>
          <span className="landing-float landing-float-rating"><DemoPortrait person="carlos" eager /> <span>{electrician.name}<small>{electrician.trade} · {electrician.rating} ★</small></span></span>
          <span className="landing-float landing-float-chat"><ChatBubbleOutlined /> Conversación activa</span>
          <span className="landing-float landing-float-request"><CheckCircleOutlined /> Solicitud enviada</span>
        </figure>
      </div>
    </section>
  )
}

function RoleSection({ active, selectRole }) {
  const tabs = useRef([])
  const role = roles[active]
  const [hovered, setHovered] = useState(null)
  function onTabKey(event) {
    const target = { ArrowLeft: 1 - active, ArrowRight: 1 - active, Home: 0, End: 1 }[event.key]
    if (target === undefined) return
    event.preventDefault()
    selectRole(target)
    tabs.current[target].focus()
  }

  return (
    <section id="experiencias" className="landing-section landing-experiences">
      <div className="landing-wrap">
        <span id="clientes" className="landing-anchor" tabIndex={-1} />
        <span id="trabajadores" className="landing-anchor" tabIndex={-1} />
        <div className="landing-heading" data-reveal>
          <h2>Una plataforma, dos experiencias</h2>
        </div>
        <div className="landing-role-split" data-highlight={hovered ?? undefined} onPointerLeave={() => setHovered(null)}>
          {roles.map(({id, label, title, description, image, alt, items, icon: Icon}, index) => (
            <article key={id} data-role={id} onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setHovered(index)
            }}>
              <button type="button" aria-pressed={active === index}
                onClick={() => selectRole(index)}><Icon />{label}<ArrowForward /></button>
              <div className="landing-split-body">
                <div><DemoPortrait person={index === 0 ? "daniela" : "carlos"} /><h3>{title}</h3><p>{description}</p><Tags items={items} /></div>
                <Phone src={image} alt={alt} />
              </div>
            </article>
          ))}
        </div>
        <div className="landing-tabs" role="tablist" aria-label="Tipo de experiencia">
          {roles.map(({ id, label, icon: Icon }, index) => (
            <button key={id} ref={(node) => { tabs.current[index] = node }} id={'tab-' + id}
              type="button" role="tab" aria-selected={active === index} aria-controls="landing-role-panel"
              tabIndex={active === index ? 0 : -1} onKeyDown={onTabKey} onClick={() => selectRole(index)}>
              <Icon />{label}
            </button>
          ))}
        </div>
        <div id="landing-role-panel" role="tabpanel" aria-labelledby={'tab-' + role.id} tabIndex={0}
          className="landing-role-panel" data-role={role.id}>
          <div className="landing-role-content" key={role.id}>
            <div>
              <DemoPortrait person={active === 0 ? "daniela" : "carlos"} />
              <h3>{role.title}</h3>
              <p>{role.description}</p>
              <ul className="landing-tags">{role.items.map((item) => <li key={item}><CheckCircleOutlined />{item}</li>)}</ul>
            </div>
            <Phone src={role.image} alt={role.alt} />
          </div>
        </div>
      </div>
    </section>
  )
}

function Tags({ items }) {
  return <ul className="landing-tags">{items.map((item) => <li key={item}>{item}</li>)}</ul>
}

function Ecosystem() {
  const nodes = [[PersonOutlined, 'Cliente'], [BuildOutlined, 'Trabajador'], [AdminPanelSettingsOutlined, 'Administración']]
  return (
    <section className="landing-section landing-ecosystem">
      <div className="landing-wrap">
        <div className="landing-heading" data-reveal>
          <h2>Todo conectado</h2>
          <p>La aplicación móvil, los servicios de la plataforma y el portal administrativo conectan a las personas que buscan, prestan y gestionan servicios.</p>
        </div>
        <div className="landing-network" data-reveal>
          <div className="landing-network-brand"><img src={symbol} alt="ConnectaOficios" width="54" height="54" loading="lazy" /></div>
          <div className="landing-network-nodes">
            {nodes.map(([Icon, label]) => <div key={label}><Icon /><strong>{label}</strong></div>)}
          </div>
        </div>
        <div className="landing-network-flow" aria-label="Aplicación móvil conectada con el portal administrativo">
          <span>Aplicación móvil</span><i aria-hidden="true" /><span>Portal administrativo</span>
        </div>
        <Tags items={['Usuarios', 'Servicios', 'Solicitudes', 'Reportes']} />
      </div>
    </section>
  )
}

function DownloadSection() {
  return (
    <section id="descargar" tabIndex={-1} className="landing-section landing-download">
      <div className="landing-wrap landing-download-grid" data-reveal>
        <Phone src={client} alt="Pantalla de inicio de ConnectaOficios para clientes" />
        <div>
          <img className="landing-app-icon" src="/favicon.png" alt="" width="60" height="60" loading="lazy" />
          <p className="landing-eyebrow"><Android /> Android APK</p>
          <h2>Lleva ConnectaOficios contigo</h2>
          <p>Descubre o publica servicios y coordina trabajos desde tu teléfono Android.</p>
          {apkUrl ? (
            <a className="landing-button landing-button-light" href={apkUrl} aria-label="Descargar ConnectaOficios para Android"><DownloadOutlined /> Descargar APK</a>
          ) : (
            <p className="landing-apk-status">APK disponible próximamente</p>
          )}
        </div>
        {apkUrl && (
          <figure className="landing-qr">
            <QRCodeSVG value={apkUrl} size={256} marginSize={4} level="M" title="Código QR de descarga del APK" />
            <figcaption>Escanea para descargar la aplicación</figcaption>
          </figure>
        )}
      </div>
    </section>
  )
}

function readRole() {
  return window.location.hash === '#trabajadores' ? 1 : 0
}

export default function LandingPage() {
  const page = useRef(null)
  const [role, setRole] = useState(readRole)
  const navigate = useNavigate()

  function followJourneyLink(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const hash = event.currentTarget.hash
    if (!scrollJourneyToLabel(journeyLabelForHash(hash))) return
    event.preventDefault()
    if (window.location.hash !== hash) navigate(hash, { preventScrollReset: true })
  }

  useEffect(() => {
    const syncRole = () => {
      const id = window.location.hash.slice(1)
      if (Object.hasOwn(roleSection, id)) setRole(roleSection[id])
    }
    window.addEventListener('hashchange', syncRole)
    return () => window.removeEventListener('hashchange', syncRole)
  }, [])

  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.dataset.reveal = 'visible'
          observer.unobserve(entry.target)
        }
      }
    }, { threshold: 0.08 })

    for (const item of page.current.querySelectorAll('[data-reveal]')) {
      if (item.dataset.reveal === 'visible') continue
      if (item.dataset.reveal && item.dataset.reveal !== 'pending') item.dataset.revealDirection = item.dataset.reveal
      item.dataset.reveal = 'pending'
      observer.observe(item)
    }
    return () => observer.disconnect()
  }, [])

  return (
    <div className="landing" ref={page}>
      <a className="landing-skip" href="#contenido">Ir al contenido</a>
      <LandingNavbar role={role} selectRole={setRole} followJourneyLink={followJourneyLink} />
      <main id="contenido" tabIndex={-1}>
        <LandingHero followJourneyLink={followJourneyLink} />
        <section className="landing-editorial" aria-label="Qué resuelve ConnectaOficios">
          <div className="landing-wrap" data-reveal="scale">
            <p className="landing-eyebrow">Servicios locales en El Salvador</p>
            <h2>Busca. Compara. <em>Conecta.</em></h2>
            <p>Encuentra a alguien cerca que sepa hacerlo, o publica tu oficio para que te encuentren.</p>
          </div>
        </section>
        <ConnectaJourney />
        <LocalTrades />
        <RoleSection active={role} selectRole={setRole} />
        <Ecosystem />
        <DownloadSection />
      </main>
      <footer className="landing-footer">
        <div className="landing-wrap">
          <div className="landing-footer-row">
            <div><Brand lazy /><p>Conectando personas, habilidades y oportunidades.</p></div>
            <nav aria-label="Enlaces del pie de página">
              <a href="#inicio">Inicio</a><a href="#como-funciona" onClick={followJourneyLink}>Cómo funciona</a>
              <a href="#descargar">Descargar app</a><Link to="/login">Portal administrativo</Link>
            </nav>
          </div>
          <p className="landing-copyright">© {new Date().getFullYear()} ConnectaOficios</p>
        </div>
      </footer>
    </div>
  )
}

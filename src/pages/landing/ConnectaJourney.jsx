import { useRef, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import BuildOutlined from '@mui/icons-material/BuildOutlined'
import CalendarTodayOutlined from '@mui/icons-material/CalendarTodayOutlined'
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'
import StarRounded from '@mui/icons-material/StarRounded'
import symbol from '../../assets/brand/symbol.svg'
import { demo } from '../../assets/landing/demo-content'
import { chapters, carlos, screens, mapArt, workerChat, portal } from './journeyContent'
import { ConnectionField } from './ConnectionField'
import { DemoPortrait } from './DemoPortrait'
import { useJourneyTimeline } from './useJourneyTimeline'
import { motionQuery, useMobileJourney } from './useMobileJourney'
import './ConnectaJourney.css'

function Check({ draw = false }) {
  return <svg className="cj-check" viewBox="0 0 40 40" aria-hidden="true">
    <circle cx="20" cy="20" r="17" />
    <path pathLength="1" data-stroke={draw ? '' : undefined} d="m11 20 6 6 12-14" />
  </svg>
}

function PhoneMockup({ children, secondary = false }) {
  return <div className={'cj-phone ' + (secondary ? 'cj-phone-worker' : 'cj-phone-main')}>{children}</div>
}

function PortalMockup() {
  return <figure className="cj-browser">
    <div className="cj-browser-bar"><i /><i /><i /><span>Portal administrativo</span></div>
    <div className="cj-browser-screen">
      <img src={portal} alt="" width="1680" height="1010" loading="lazy" decoding="async" />
      <div className="cj-report-highlight" />
    </div>
  </figure>
}

function EcosystemMark() {
  return <div className="cj-network">
    <svg viewBox="0 0 520 350" preserveAspectRatio="none" aria-hidden="true">
      <path d="M260 176 81 76M260 176 434 76M260 176v132" />
      <circle cx="81" cy="76" r="5" /><circle cx="434" cy="76" r="5" /><circle cx="260" cy="308" r="5" />
      <circle className="cj-network-signal" cx="81" cy="76" r="4" />
      <circle className="cj-network-signal" cx="434" cy="76" r="4" />
      <circle className="cj-network-signal" cx="260" cy="308" r="4" />
    </svg>
    <img src={symbol} alt="ConnectaOficios" width="104" height="104" />
    <span>Cliente</span><span>Trabajador</span><span>Administración</span>
  </div>
}

function Profile() {
  return <div className="cj-profile-card">
    <DemoPortrait person="carlos" />
    <div><strong>{carlos.name}</strong><span><LocationOnOutlined /> {carlos.trade} · {carlos.location}</span><b><StarRounded /> {carlos.rating} · {carlos.reviews} reseñas</b></div>
  </div>
}

const requestFields = [
  [LocationOnOutlined, 'Lugar', demo.location],
  [CalendarTodayOutlined, 'Fecha', demo.date],
  [ScheduleOutlined, 'Hora', demo.time],
  [PaymentsOutlined, 'Pago', 'Forma aceptada por Carlos'],
]

function Stage({ stage }) {
  return (
    <div className="cj-stage" ref={stage} aria-hidden="true">
      <div className="cj-tone cj-tone-mint" />
      <div className="cj-tone cj-tone-dark" />
      <div className="cj-inner">
        <div className="cj-copy">
          {chapters.map(({ key, title, detail, tone }, i) => (
            <div key={key} className="cj-title" data-title={key} data-tone={tone}>
              <span className="cj-kicker">ConnectaOficios · {String(i + 1).padStart(2, '0')}</span>
              <h2>{key === "ecosystem" ? title.match(/[^.]+\./g).map(line => <span key={line}>{line.trim()}</span>) : title}</h2><p>{detail}</p>
            </div>
          ))}
        </div>
        <div className="cj-world">
          <div className="journey-ambient" aria-hidden="true">
            <ConnectionField variant="chat" />
            <ConnectionField variant="admin" />
            <BuildOutlined className="cj-ambient-tool" />
            <div className="cj-reputation-ring" />
          </div>
          <PhoneMockup>
            {Object.entries(screens).map(([key, src]) => <img key={key} data-screen={key} src={src}
              alt="" width="640" height="1270" loading={key === 'home' ? 'eager' : 'lazy'} decoding="async" />)}
          </PhoneMockup>
          <div className="cj-scene" data-scene="intro">
            <div className="cj-note cj-intro-note"><DemoPortrait person="daniela" /><strong>Necesito instalar una luminaria.</strong></div>
          </div>
          <div className="cj-scene" data-scene="search">
            <div className="cj-note cj-fork">
              <svg viewBox="0 0 64 60" aria-hidden="true"><path d="M3 30h13q8 0 17-15L43 4h17M16 30q8 0 17 15l10 11h17" /></svg>
              <span>Buscar por oficio<br />Consultar al asistente</span>
            </div>
          </div>
          <div className="cj-scene cj-map-scene" data-scene="map">
            <div className="cj-map" data-beat><img src={mapArt} alt="" width="592" height="555" loading="lazy" /><small>© OpenStreetMap contributors</small></div>
            <div className="cj-coverage" data-beat />
            <ConnectionField variant="map" />
            <div className="cj-pins"><i data-beat /><i data-beat /><i data-beat /><i data-beat /></div>
            <div className="cj-note cj-map-note" data-beat><strong>Carlos Hernández</strong><span>{carlos.trade} · {carlos.location}</span></div>
          </div>
          <div className="cj-scene" data-scene="professional"><div className="cj-profile-position"><Profile /></div></div>
          <div className="cj-scene" data-scene="service">
            <div className="cj-note cj-service"><strong>{demo.service}</strong><span>Desde $25 · {demo.location}</span><small>Consulta la disponibilidad y las formas de pago aceptadas.</small></div>
          </div>
          <div className="cj-scene" data-scene="request">
            <div className="cj-note cj-fields">
              <strong>{demo.service}</strong>
              {requestFields.map(([Icon, label, value]) => (
                <span key={label} data-beat><b><Icon />{label}</b>{value}</span>
              ))}
              <span className="cj-request-sent" data-beat><Check draw /> Solicitud enviada</span>
            </div>
          </div>
          <div className="cj-scene cj-chat-scene" data-scene="chat">
            <PhoneMockup secondary><img src={workerChat} alt="" width="640" height="1270" loading="lazy" /></PhoneMockup>
            <div className="cj-note cj-message cj-message-a" data-beat><DemoPortrait person="daniela" />{demo.messages[0]}</div>
            <div className="cj-note cj-message cj-message-b" data-beat><DemoPortrait person="carlos" />{demo.messages[1]}</div>
          </div>
          <div className="cj-scene cj-complete" data-scene="completion"><Check draw /><strong>Servicio completado</strong></div>
          <div className="cj-scene" data-scene="trust"><div className="cj-profile-position"><Profile /></div></div>
          <div className="cj-scene cj-admin" data-scene="admin">
            <PortalMockup />
            <div className="cj-admin-phone cj-phone"><img src={screens.request} alt="" width="640" height="1270" loading="lazy" /></div>
            <div className="cj-note cj-report" data-report>Reporte enviado <span aria-hidden="true">→</span></div>
          </div>
          <div className="cj-scene cj-ecosystem" data-scene="ecosystem"><EcosystemMark /></div>
        </div>
      </div>
    </div>
  )
}

function ChapterVisual({ chapter, mobile }) {
  const { key, image, alt, alternate } = chapter
  if (key === 'completion') return <div className="cj-static-complete"><Check /><strong>Servicio completado</strong></div>
  if (key === 'ecosystem') return <EcosystemMark />

  if (key === 'admin') return (
    <div className="cj-static-browser">
      <figure className="cj-static-report">
        <figcaption>Portal administrativo</figcaption>
        <div><img src={image} alt={alt} width="1680" height="1010" loading="lazy" decoding="async" /></div>
      </figure>
      <img src={alternate} alt="Solicitud en el teléfono de Daniela" width="640" height="1270" loading="lazy" decoding="async" />
    </div>
  )

  return (
    <div className="cj-static-visual">
      <div className="cj-static-phones">
        <img src={image} alt={alt} width="640" height="1270" loading="lazy" decoding="async" />
        {alternate && <img src={alternate} alt="Chat desde el teléfono de Carlos" width="640" height="1270" loading="lazy" decoding="async" />}
      </div>
      {mobile && key === 'intro' && <div className="cj-caption"><DemoPortrait person="daniela" />Necesito instalar una luminaria.</div>}
      {mobile && key === 'service' && <div className="cj-caption">{demo.service} · Desde $25</div>}
      {mobile && key === 'chat' && <div className="cj-caption">{demo.messages[0]}</div>}
      {['map', 'professional', 'trust'].includes(key) && <Profile />}
      {key === 'request' && <dl className="cj-static-fields">
        {requestFields.map(([Icon, label, value]) => (
          <div key={label}><dt><Icon />{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>}
      {mobile && key === 'request' && <strong className="cj-sent"><Check />Solicitud enviada</strong>}
    </div>
  )
}

const mobileQuery = '(max-width: 899px), (pointer: coarse)'
const mobileChapters = chapters.filter(chapter => chapter.key !== 'completion')
function subscribeMobile(update) {
  const query = window.matchMedia(mobileQuery)
  query.addEventListener('change', update)
  return () => query.removeEventListener('change', update)
}

function DesktopStage({ section }) {
  const stage = useRef(null)
  useJourneyTimeline(section, stage, chapters)
  return <Stage stage={stage} />
}

function MobileExtra({ chapter }) {
  switch (chapter.key) {
    case 'intro': return <span className="cj-caption"><DemoPortrait person="daniela" />Necesito instalar una luminaria.</span>
    case 'search': return <><span>Buscar por oficio</span><span>Asistente inteligente</span></>
    case 'professional':
    case 'map': return <Profile />
    case 'service': return <span>{demo.service} · Desde $25</span>
    case 'request': return <>{requestFields.map(([Icon, label, value]) => <span key={label}><Icon />{label} · {value}</span>)}<strong>Solicitud enviada ✓</strong></>
    case 'chat': return <>{demo.messages.slice(0, 2).map((message, index) => <span key={message}>{index ? 'Carlos' : 'Daniela'} · {message}</span>)}</>
    case 'trust': return <span>★ {carlos.rating} · {carlos.reviews} reseñas</span>
    case 'admin': return <span>Reporte enviado → Reportes</span>
    default: return null
  }
}

function MobileJourney() {
  const stage = useRef(null)
  useMobileJourney(stage, mobileChapters)
  const length = mobileChapters.reduce((sum, chapter) => sum + chapter.duration, 0)
  return <div className="mj-track" style={{ '--mj-distance': length * 77 + 'svh' }}>
    {mobileChapters.filter(chapter => chapter.id).map(chapter => {
      const start = mobileChapters.slice(0, mobileChapters.indexOf(chapter)).reduce((sum, item) => sum + item.duration, 0)
      return <span key={chapter.id} className="cj-anchor" id={chapter.id} tabIndex={-1}
        style={{ top: 'calc(var(--mj-distance) * ' + (start + chapter.duration * .65) / length + ')' }} />
    })}
    <div className="cj-stage mj-stage" ref={stage} data-chapter="intro">
      <div className="mj-copy">{mobileChapters.map(({ key, title, detail }, i) =>
        <div key={key} data-copy={key}><span className="cj-kicker">ConnectaOficios · {String(i + 1).padStart(2, '0')}</span>
          <h2>{key === 'service' ? 'Elige el servicio que necesitas.' : title}</h2><p>{detail}</p></div>)}</div>
      <div className="mj-product">
        <div className="mj-ring" aria-hidden="true" />
        <PhoneMockup>{Object.entries(screens).map(([key, src]) => <img key={key} data-image={key} src={src} alt={mobileChapters.find(item => item.phone === key)?.title} />)}</PhoneMockup>
        <PhoneMockup secondary><img src={workerChat} alt="Chat desde el teléfono de Carlos" /></PhoneMockup>
        <div className="mj-report"><PortalMockup /></div>
        <div className="mj-network"><EcosystemMark /></div>
      </div>
      <div className="mj-extras">{mobileChapters.map(chapter => <div data-extra={chapter.key} key={chapter.key}><MobileExtra chapter={chapter} /></div>)}</div>
    </div>
  </div>
}

function subscribeMotion(update) {
  const query = window.matchMedia(motionQuery)
  query.addEventListener('change', update)
  return () => query.removeEventListener('change', update)
}

export function ConnectaJourney() {
  const section = useRef(null)
  const mobile = useSyncExternalStore(subscribeMobile, () => window.matchMedia(mobileQuery).matches)
  const motion = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches)

  return <>
    <section id="como-funciona" className="cj" tabIndex={-1} ref={section} aria-label="Una historia de ConnectaOficios">
      {!mobile && <DesktopStage section={section} />}
      {mobile && motion ? <MobileJourney /> : <ol className={mobile ? "cj-chapters cj-handheld" : "cj-chapters"}>
        {(mobile ? mobileChapters : chapters).map((chapter, index) => (
          <li key={chapter.key} data-step={chapter.key} data-tone={chapter.tone}>
            {chapter.id && <span id={chapter.id} className="cj-anchor" tabIndex={-1} />}
            <article>
              <div><span className="cj-kicker">{mobile && 'ConnectaOficios · '}{String(index + 1).padStart(2, '0')}{!mobile && ' / ' + chapters.length}</span>
                <h2>{chapter.title}</h2><p>{chapter.detail}</p>
                {!mobile && chapter.key === 'intro' && <p className="cj-person"><DemoPortrait person="daniela" />{demo.client}</p>}
              </div>
              <ChapterVisual chapter={chapter} mobile={mobile} />
            </article>
          </li>
        ))}
      </ol>}
    </section>
    <div className="cj-exit landing-wrap">
      <Link to="/login" className="landing-button landing-button-outline">Ingresar al portal administrativo</Link>
      <a href="#descargar" className="landing-button landing-button-primary">Descargar para Android</a>
    </div>
  </>
}

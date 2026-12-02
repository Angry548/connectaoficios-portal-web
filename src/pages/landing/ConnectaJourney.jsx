import { useRef } from 'react'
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
              <span data-beat><b><LocationOnOutlined />Lugar</b>{demo.location}</span>
              <span data-beat><b><CalendarTodayOutlined />Fecha</b>{demo.date}</span>
              <span data-beat><b><ScheduleOutlined />Hora</b>{demo.time}</span>
              <span data-beat><b><PaymentsOutlined />Pago</b>Forma aceptada por Carlos</span>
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

function ChapterVisual({ chapter }) {
  const { key, image, alt, alternate } = chapter
  if (key === 'completion') return <div className="cj-static-complete"><Check /><strong>Servicio completado</strong></div>
  if (key === 'ecosystem') return <EcosystemMark />

  const browser = key === 'admin'
  return <div className={browser ? 'cj-static-browser' : 'cj-static-phones'}>
    <img src={image} alt={alt} width={browser ? 1680 : 640} height={browser ? 1010 : 1270} loading="lazy" decoding="async" />
    {alternate && <img src={alternate} alt={browser ? 'Solicitud en el teléfono de Daniela' : 'Chat desde el teléfono de Carlos'}
      width="640" height="1270" loading="lazy" decoding="async" />}
  </div>
}

export function ConnectaJourney() {
  const section = useRef(null)
  const stage = useRef(null)
  useJourneyTimeline(section, stage, chapters)

  return <>
    <section id="como-funciona" className="cj" tabIndex={-1} ref={section} aria-label="Una historia de ConnectaOficios">
      <Stage stage={stage} />
      <ol className="cj-chapters">
        {chapters.map((chapter, index) => (
          <li key={chapter.key} data-tone={chapter.tone}>
            {chapter.id && <span id={chapter.id} className="cj-anchor" />}
            <article>
              <div><span className="cj-kicker">{String(index + 1).padStart(2, '0')} / {chapters.length}</span>
                <h2>{chapter.title}</h2><p>{chapter.detail}</p>
                {chapter.key === 'intro' && <p className="cj-person"><DemoPortrait person="daniela" />{demo.client}</p>}
                {chapter.key === 'professional' && <p className="cj-person"><DemoPortrait person="carlos" />{carlos.name}</p>}
              </div>
              <ChapterVisual chapter={chapter} />
            </article>
          </li>
        ))}
      </ol>
    </section>
    <div className="cj-exit landing-wrap">
      <Link to="/login" className="landing-button landing-button-outline">Ingresar al portal administrativo</Link>
      <a href="#descargar" className="landing-button landing-button-primary">Descargar para Android</a>
    </div>
  </>
}

import home from '../../assets/landing/clean/mobile-client-home.webp'
import search from '../../assets/landing/clean/mobile-search-portraits.webp'
import assistant from '../../assets/landing/clean/mobile-assistant.webp'
import map from '../../assets/landing/clean/mobile-map.webp'
import mapArt from '../../assets/landing/clean/map-landscape.webp'
import rank from '../../assets/landing/clean/mobile-ranking-portraits.webp'
import request from '../../assets/landing/clean/mobile-request.webp'
import chat from '../../assets/landing/clean/mobile-chat-portraits.webp'
import workerChat from '../../assets/landing/clean/mobile-chat-worker-portraits.webp'
import portal from '../../assets/landing/clean/portal-reports-portraits.webp'
import { demo } from '../../assets/landing/demo-content'

export { mapArt, workerChat, portal }
export const carlos = demo.workers[1]
export const screens = { home, search, map, rank, request, chat }
export const chapters = [
  { key: 'intro', duration: .92, phone: 'home', image: home, title: 'Todo empieza con una necesidad.', detail: 'Daniela quiere instalar dos luminarias en su casa en Sonsonate.', alt: 'Inicio de la app para Daniela Martínez' },
  { key: 'search', duration: 1.04, phone: 'search', image: assistant, title: 'De la duda a la búsqueda.', detail: 'Busca por oficio o describe lo que necesitas al asistente. La orientación por fotografía es experimental.', alt: 'Asistente inteligente de ConnectaOficios' },
  { key: 'map', duration: 1.36, phone: 'map', image: map, tone: 'mint', title: 'Cerca de ti.', detail: 'Explora el territorio y consulta la cobertura antes de elegir a un profesional.', alt: 'Mapa de servicios de El Salvador', id: 'funciones' },
  { key: 'professional', duration: 1.09, phone: 'rank', image: rank, title: 'Conoce antes de elegir.', detail: 'Daniela compara oficios, experiencia y reseñas antes de elegir a Carlos.', alt: 'Ranking de trabajadores con el perfil de Carlos' },
  { key: 'service', duration: .92, phone: 'search', image: search, title: 'El oficio se vuelve un servicio.', detail: 'Carlos ofrece instalación de luminarias en Sonsonate desde $25 en este ejemplo.', alt: 'Servicio publicado por Carlos' },
  { key: 'request', duration: 1.26, phone: 'request', image: request, tone: 'mint', title: 'Coordina desde el primer momento.', detail: 'Daniela indica lugar, fecha y hora, y elige una forma de pago que Carlos acepta.', alt: 'Solicitud de instalación de luminarias' },
  { key: 'chat', duration: 1.42, phone: 'chat', image: chat, alternate: workerChat, tone: 'mint', title: 'Coordina en una conversación.', detail: 'Daniela y Carlos acuerdan horarios y comparten una foto o un archivo desde el chat.', alt: 'Chat de Daniela y Carlos' },
  { key: 'completion', duration: .78, title: 'El trabajo está hecho.', detail: 'Una vez terminado el servicio, Daniela puede compartir cómo le fue.' },
  { key: 'trust', duration: .94, phone: 'rank', image: rank, title: 'El trabajo deja confianza.', detail: 'El perfil demo de Carlos muestra 4.9 de calificación y 47 reseñas.', alt: 'Valoraciones y reseñas en el ranking' },
  { key: 'admin', duration: 1.42, image: portal, alternate: request, tone: 'dark', title: 'La plataforma acompaña.', detail: 'Si hay una discrepancia, Daniela puede reportarla. El equipo revisa el caso en el portal.', alt: 'Portal de reportes con registros ficticios', id: 'administracion' },
  { key: 'ecosystem', duration: 1.06, tone: 'dark', title: 'Una necesidad. Una conexión. Una solución.', detail: 'Clientes, profesionales y administración forman parte de ConnectaOficios.' },
]

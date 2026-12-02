import { BoltOutlined, ComputerOutlined, FormatPaintOutlined, PlumbingOutlined } from '@mui/icons-material'
import { demo } from '../../assets/landing/demo-content'
import electricidad from '../../assets/landing/promo/electricidad-editorial.webp'
import plomeria from '../../assets/landing/promo/plomeria-editorial.webp'
import tecnologia from '../../assets/landing/promo/tecnologia-editorial.webp'
import pintura from '../../assets/landing/promo/pintura-editorial.webp'
import './LocalTrades.css'

const trades = [
  { id: 'electricidad', label: 'Electricidad', image: electricidad, Icon: BoltOutlined, name: demo.workers[1].name },
  { id: 'plomeria', label: 'Plomería', image: plomeria, Icon: PlumbingOutlined, name: demo.workers[2].name },
  { id: 'tecnologia', label: 'Tecnología', image: tecnologia, Icon: ComputerOutlined, name: demo.workers[0].name },
  { id: 'pintura', label: 'Pintura', image: pintura, Icon: FormatPaintOutlined, name: demo.workers[3].name },
]

export function LocalTrades() {
  return (
    <section className="landing-section landing-trades" aria-labelledby="landing-trades-title">
      <div className="landing-wrap landing-trades-board">
        <div className="landing-trades-intro" data-reveal>
          <h2 id="landing-trades-title">Talento local.<br /><em>Trabajo que se nota.</em></h2>
          <p className="landing-trades-caption">Escenas promocionales con profesionales ficticios.</p>
        </div>

        <ul className="landing-trades-grid" role="list" aria-label="Oficios" tabIndex={0}>
          {trades.map(({ id, label, image, Icon, name }) => (
            <li key={id} className={`landing-trades-item landing-trades-item--${id}`} data-reveal>
              <figure>
                <img src={image} width="640" height="800" loading="lazy" decoding="async" alt="" />
                <figcaption>
                  <span className="landing-trades-icon"><Icon aria-hidden="true" /></span>
                  <span><strong>{label}</strong><small>{name}</small></span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

import { eventos } from '../data/eventos.js'
import TarjetaEvento from './TarjetaEvento.jsx'
import './ProximosEventos.css'

export default function ProximosEventos() {
  return (
    <section id="cartelera" className="eventos" aria-labelledby="titulo-eventos">
      <div className="contenedor">
        <div className="eventos-encabezado">
          <h2 id="titulo-eventos">Próximos eventos</h2>
          <span className="eventos-linea" aria-hidden="true"></span>
        </div>

        <div className="rejilla-eventos">
          {eventos.map((evento) => (
            <TarjetaEvento key={evento.id} evento={evento} />
          ))}
        </div>
      </div>
    </section>
  )
}
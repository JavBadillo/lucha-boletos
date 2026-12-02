import ListaEventos from './ListaEventos.jsx'
import './ProximosEventos.css'

export default function ProximosEventos() {
  return (
    <section id="cartelera" className="eventos" aria-labelledby="titulo-eventos">
      <div className="contenedor">
        <div className="eventos-encabezado">
          <h2 id="titulo-eventos">Próximos eventos</h2>
          <span className="eventos-linea" aria-hidden="true"></span>
        </div>

        <ListaEventos />
      </div>
    </section>
  )
}
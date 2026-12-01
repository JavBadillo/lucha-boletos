import { Link, useParams } from 'react-router-dom'
import { eventos } from '../data/eventos.js'
import { recinto } from '../data/recinto.js'
import {
  formatearFecha,
  formatearHora,
  formatearPrecio,
} from '../utils/formato.js'
import NoEncontrado from './NoEncontrado.jsx'
import '../components/Recinto.css'
import './Paginas.css'
import './DetalleEvento.css'

export default function DetalleEvento() {
  const { id } = useParams()
  const evento = eventos.find((e) => e.id === id)

  if (!evento) {
    return <NoEncontrado />
  }

  return (
    <section className="evento" aria-labelledby="titulo-evento">
      <div className="contenedor">
        <Link to="/cartelera" className="evento-volver">
          <span aria-hidden="true">←</span> Cartelera
        </Link>

        <div className="evento-columnas">
          <div className="evento-cartel">
            <img
              src={evento.cartel}
              alt={`Cartel oficial de ${evento.nombre}`}
            />
          </div>

          <div className="evento-info">
            <p className="pagina-etiqueta">
              {recinto.nombre} · {recinto.ciudad}
            </p>
            <h1 id="titulo-evento">{evento.nombre}</h1>
            <span className="pagina-linea" aria-hidden="true"></span>

            <dl className="evento-datos">
              <div>
                <dt>Fecha</dt>
                <dd className="evento-fecha">{formatearFecha(evento.fecha)}</dd>
              </div>
              <div>
                <dt>Hora</dt>
                <dd>{formatearHora(evento.hora)}</dd>
              </div>
              <div>
                <dt>Lugar</dt>
                <dd>
                  {recinto.nombre}
                  <br />
                  {recinto.direccion}
                  <br />
                  {recinto.ciudad}
                </dd>
              </div>
            </dl>

            <a
              href={recinto.mapa}
              className="recinto-enlace"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Cómo llegar a ${recinto.nombre} (se abre en una pestaña nueva)`}
            >
              Cómo llegar <span aria-hidden="true">→</span>
            </a>

            <div className="evento-precios">
              <h2>Precios</h2>

              {evento.precios.length === 0 ? (
                <p className="evento-nota">Precios por confirmar.</p>
              ) : (
                evento.precios.map((grupo) => (
                  <div key={grupo.zona} className="precios-grupo">
                    <h3 className="precios-zona">{grupo.zona}</h3>
                    <ul className="precios-lista">
                      {grupo.items.map((item) => (
                        <li key={item.etiqueta}>
                          <span>{item.etiqueta}</span>
                          <strong>{formatearPrecio(item.precio)}</strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>

            <div className="evento-comprar">
              <button type="button" className="boton" disabled>
                Comprar boletos <span aria-hidden="true">→</span>
              </button>
              <p className="evento-nota">
                La compra en línea se activará en una etapa posterior del
                proyecto.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
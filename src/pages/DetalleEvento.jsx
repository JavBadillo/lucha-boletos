import { Link, useParams } from 'react-router-dom'
import { useEvento } from '../hooks/useEventos.js'
import { recinto } from '../data/recinto.js'
import {
  formatearFecha,
  formatearHora,
  formatearPrecio,
} from '../utils/formato.js'
import MensajeEstado from '../components/MensajeEstado.jsx'
import NoEncontrado from './NoEncontrado.jsx'
import '../components/Recinto.css'
import './Paginas.css'
import './DetalleEvento.css'

export default function DetalleEvento() {
  const { id } = useParams()
  const { evento, cargando, error } = useEvento(id)

  if (cargando) {
    return (
      <section className="evento">
        <div className="contenedor">
          <MensajeEstado>Cargando la función…</MensajeEstado>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="evento">
        <div className="contenedor">
          <Link to="/cartelera" className="evento-volver">
            <span aria-hidden="true">←</span> Cartelera
          </Link>
          <MensajeEstado tipo="error">
            No se pudo cargar la función. Revisa tu conexión a internet y
            vuelve a intentarlo.
          </MensajeEstado>
        </div>
      </section>
    )
  }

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
                <dd className="evento-fecha">{formatearFecha(evento.inicio)}</dd>
              </div>
              <div>
                <dt>Hora</dt>
                <dd>{formatearHora(evento.inicio)}</dd>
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
              <Link to={`/evento/${evento.id}/asientos`} className="boton">
                Elegir asientos <span aria-hidden="true">→</span>
              </Link>
              <p className="evento-nota">
                Elige tus lugares en el plano de la arena. El pago en línea se
                activará en una etapa posterior del proyecto.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
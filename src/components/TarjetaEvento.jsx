import { Link } from 'react-router-dom'
import { recinto } from '../data/recinto.js'
import {
  formatearFecha,
  formatearHora,
  formatearPrecio,
} from '../utils/formato.js'

export default function TarjetaEvento({ evento }) {
  const rutaEvento = `/evento/${evento.id}`

  return (
    <article className="tarjeta">
      <Link
        to={rutaEvento}
        className="tarjeta-cartel"
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          src={evento.cartel}
          alt={`Cartel oficial de ${evento.nombre}`}
          loading="lazy"
        />
      </Link>

      <div className="tarjeta-cuerpo">
        <h3>{evento.nombre}</h3>
        <p className="tarjeta-fecha">
          {formatearFecha(evento.inicio)} · {formatearHora(evento.inicio)}
        </p>
        <p className="tarjeta-lugar">
          {recinto.nombre} · {recinto.ciudad}
        </p>
        {evento.precioDesde !== undefined && (
          <p className="tarjeta-precio">
            Desde {formatearPrecio(evento.precioDesde)}
          </p>
        )}
        <Link to={rutaEvento} className="boton">
          Ver evento <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  )
}
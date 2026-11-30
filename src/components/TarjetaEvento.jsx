import {
  formatearFecha,
  formatearHora,
  formatearPrecio,
} from '../utils/formato.js'

export default function TarjetaEvento({ evento }) {
  return (
    <article className="tarjeta">
      <a href="#" className="tarjeta-cartel" tabIndex={-1} aria-hidden="true">
        <img
          src={evento.cartel}
          alt={`Cartel oficial de ${evento.nombre}`}
          loading="lazy"
        />
      </a>

      <div className="tarjeta-cuerpo">
        <h3>{evento.nombre}</h3>
        <p className="tarjeta-fecha">
          {formatearFecha(evento.fecha)} · {formatearHora(evento.hora)}
        </p>
        <p className="tarjeta-lugar">
          {evento.recinto} · {evento.ciudad}
        </p>
        {evento.precioDesde !== undefined && (
          <p className="tarjeta-precio">
            Desde {formatearPrecio(evento.precioDesde)}
          </p>
        )}
        <a href="#" className="boton">
          Ver evento <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  )
}
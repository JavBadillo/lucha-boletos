import { formatearPrecio } from '../utils/formato.js'
import './EntradaGeneral.css'

export default function EntradaGeneral({
  disponibles,
  precioAdulto,
  precioNino,
  adultos,
  ninos,
  onCambiar,
}) {
  const sinPrecios = precioAdulto === undefined && precioNino === undefined
  const restantes = disponibles - adultos - ninos

  return (
    <section className="general" aria-labelledby="titulo-general">
      <div className="general-encabezado">
        <h2 id="titulo-general">Entrada general</h2>
        <p className="general-disponibles">
          {disponibles === 0 ? 'Agotada' : `Quedan ${disponibles} lugares`}
        </p>
      </div>
      <p className="general-nota">
        Sin asiento numerado: te acomodas en el área general.
      </p>

      {sinPrecios ? (
        <p className="general-nota">Precios por confirmar.</p>
      ) : (
        <ul className="general-tipos">
          <Contador
            etiqueta="Adultos"
            precio={precioAdulto}
            cantidad={adultos}
            puedeSumar={restantes > 0 && precioAdulto !== undefined}
            onRestar={() => onCambiar('adultos', -1)}
            onSumar={() => onCambiar('adultos', 1)}
          />
          <Contador
            etiqueta="Niños"
            detalle="Menores de 12 años que midan 1.50 m o menos."
            precio={precioNino}
            cantidad={ninos}
            puedeSumar={restantes > 0 && precioNino !== undefined}
            onRestar={() => onCambiar('ninos', -1)}
            onSumar={() => onCambiar('ninos', 1)}
          />
        </ul>
      )}
    </section>
  )
}

// Un renglón con su precio y los botones − y +.
function Contador({
  etiqueta,
  detalle,
  precio,
  cantidad,
  puedeSumar,
  onRestar,
  onSumar,
}) {
  const nombre = etiqueta.toLowerCase()

  return (
    <li className="contador">
      <div className="contador-info">
        <span className="contador-etiqueta">{etiqueta}</span>
        <span className="contador-precio">
          {precio === undefined ? 'Por confirmar' : formatearPrecio(precio)}
        </span>
        {detalle && <span className="contador-detalle">{detalle}</span>}
      </div>

      <div className="contador-controles">
        <button
          type="button"
          className="contador-boton"
          aria-label={`Quitar un boleto de ${nombre}`}
          disabled={cantidad === 0}
          onClick={onRestar}
        >
          −
        </button>
        <span className="contador-cantidad" aria-live="polite">
          {cantidad}
        </span>
        <button
          type="button"
          className="contador-boton"
          aria-label={`Agregar un boleto de ${nombre}`}
          disabled={!puedeSumar}
          onClick={onSumar}
        >
          +
        </button>
      </div>
    </li>
  )
}
import { Fragment } from 'react'
import { SECCIONES, posicionEnSeccion, seccionDe } from '../utils/plano.js'
import { formatearPrecio } from '../utils/formato.js'
import './Plano.css'

const NOMBRES_ESTADO = {
  available: 'disponible',
  reserved: 'reservado',
  sold: 'vendido',
}

// Agrupa los asientos de la sección por fila y los ordena por posición.
function armarFilas(asientos, seccionId) {
  const filas = new Map()
  for (const asiento of asientos) {
    if (seccionDe(asiento) !== seccionId) continue
    if (!filas.has(asiento.fila)) filas.set(asiento.fila, [])
    filas.get(asiento.fila).push(asiento)
  }

  return [...filas.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([numero, lista]) => ({
      numero,
      asientos: lista.sort(
        (a, b) => posicionEnSeccion(a) - posicionEnSeccion(b),
      ),
    }))
}

export default function VistaSeccion({
  asientos,
  seccionId,
  seleccionados = new Set(),
  onAlternar,
  precioDeFila,
}) {
  const seccion = SECCIONES.find((s) => s.id === seccionId)
  const filas = armarFilas(asientos, seccionId)
  const esEspecial = seccionId === 'especial'

  return (
    <div className="vista-seccion">
      <div className="vista-seccion-desliza">
        <div className="vista-seccion-rejilla">
          <div className="vista-ring" aria-hidden="true">
            {esEspecial ? 'Ring · detrás de la sección 1–20' : 'Ring'}
          </div>

          {filas.map((fila) => {
            const precio = precioDeFila?.(fila.numero)
            const precioTexto =
              precio === undefined ? 'precio por confirmar' : formatearPrecio(precio)

            return (
              <div
                key={fila.numero}
                className="vista-fila"
                role="group"
                aria-label={`Fila ${fila.numero}, ${precioTexto}`}
              >
                <span className="vista-fila-nombre" aria-hidden="true">
                  Fila {fila.numero}
                  <span className="vista-fila-precio">
                    {precio === undefined ? '—' : formatearPrecio(precio)}
                  </span>
                </span>

                {fila.asientos.map((asiento) => {
                  const posicion = posicionEnSeccion(asiento)
                  const seleccionado = seleccionados.has(asiento.id)
                  const ocupado = asiento.estado !== 'available'
                  const clase = seleccionado ? 'selected' : asiento.estado
                  const estadoTexto = seleccionado
                    ? 'seleccionado'
                    : NOMBRES_ESTADO[asiento.estado]

                  return (
                    <Fragment key={asiento.id}>
                      <button
                        type="button"
                        className={`asiento asiento-${clase}`}
                        disabled={ocupado}
                        aria-pressed={seleccionado}
                        aria-label={`Fila ${fila.numero}, asiento ${asiento.etiqueta}, ${estadoTexto}`}
                        onClick={() => onAlternar?.(asiento)}
                      >
                        {asiento.etiqueta}
                      </button>
                      {seccion?.pasarelaDespuesDe === posicion && (
                        <span className="vista-pasarela" aria-hidden="true"></span>
                      )}
                    </Fragment>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>

      <ul className="leyenda" aria-label="Significado de los colores">
        <li>
          <span className="asiento-muestra asiento-available"></span> Disponible
        </li>
        <li>
          <span className="asiento-muestra asiento-selected"></span> Seleccionado
        </li>
        <li>
          <span className="asiento-muestra asiento-reserved"></span> Reservado
        </li>
        <li>
          <span className="asiento-muestra asiento-sold"></span> Vendido
        </li>
      </ul>
    </div>
  )
}
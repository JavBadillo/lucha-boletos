import { Link } from 'react-router-dom'
import { nombreDeSeccion, seccionDe } from '../utils/plano.js'
import { formatearPrecio } from '../utils/formato.js'
import MensajeEstado from './MensajeEstado.jsx'
import './ResumenSeleccion.css'

export default function ResumenSeleccion({
  elegidos,
  generales,
  totalBoletos,
  maximo,
  aviso,
  necesitaSesion,
  rutaVolver,
  continuando,
  errorContinuar,
  onContinuar,
  onQuitar,
  onQuitarGeneral,
  onQuitarTodos,
}) {
  // Cada asiento elegido trae su precio (o undefined si no hay precio).
  const faltanPrecios =
    elegidos.some((a) => a.precio === undefined) ||
    generales.some((g) => g.precio === undefined)

  const total =
    elegidos.reduce((suma, a) => suma + (a.precio ?? 0), 0) +
    generales.reduce((suma, g) => suma + (g.precio ?? 0) * g.cantidad, 0)

  const hayFilasCercanas = elegidos.some((a) => a.fila <= 2)
  const vacio = elegidos.length === 0 && generales.length === 0

  return (
    <aside className="resumen" aria-labelledby="titulo-resumen">
      <div className="resumen-encabezado">
        <h2 id="titulo-resumen">Tu selección</h2>
        <p className="resumen-contador" aria-live="polite">
          {totalBoletos} de {maximo} boletos
        </p>
      </div>

      {aviso && <MensajeEstado tipo="error">{aviso}</MensajeEstado>}

      {vacio ? (
        <p className="resumen-vacio">
          Todavía no eliges boletos. Toca un asiento disponible o agrega entradas
          generales.
        </p>
      ) : (
        <>
          <ul className="resumen-lista">
            {elegidos.map((asiento) => (
              <li key={asiento.id}>
                <span className="resumen-asiento">
                  <strong>Asiento {asiento.etiqueta}</strong>
                  <br />
                  Fila {asiento.fila} · {nombreDeSeccion(seccionDe(asiento))}
                </span>
                <span className="resumen-precio">
                  {asiento.precio === undefined
                    ? 'Por confirmar'
                    : formatearPrecio(asiento.precio)}
                </span>
                <button
                  type="button"
                  className="resumen-quitar"
                  aria-label={`Quitar asiento ${asiento.etiqueta} de la fila ${asiento.fila}`}
                  onClick={() => onQuitar(asiento.id)}
                >
                  Quitar
                </button>
              </li>
            ))}

            {generales.map((linea) => (
              <li key={`general-${linea.tipo}`}>
                <span className="resumen-asiento">
                  <strong>Entrada general</strong>
                  <br />
                  {linea.etiqueta} × {linea.cantidad}
                </span>
                <span className="resumen-precio">
                  {linea.precio === undefined
                    ? 'Por confirmar'
                    : formatearPrecio(linea.precio * linea.cantidad)}
                </span>
                <button
                  type="button"
                  className="resumen-quitar"
                  aria-label={`Quitar los boletos generales de ${linea.etiqueta.toLowerCase()}`}
                  onClick={() => onQuitarGeneral(linea.tipo)}
                >
                  Quitar
                </button>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="resumen-quitar-todos"
            onClick={onQuitarTodos}
          >
            Quitar todos
          </button>

          <div className="resumen-total" aria-live="polite">
            <span>Total</span>
            <strong>
              {faltanPrecios ? 'Por confirmar' : formatearPrecio(total)}
            </strong>
          </div>

          {hayFilasCercanas && (
            <p className="resumen-nota">
              No se permiten menores de 3 años en la primera ni en la segunda
              fila.
            </p>
          )}
        </>
      )}

      <div className="resumen-pie">
        {errorContinuar && (
          <MensajeEstado tipo="error">{errorContinuar}</MensajeEstado>
        )}

        {necesitaSesion ? (
          <>
            <p className="resumen-nota">
              Inicia sesión para apartar tus boletos. Tu selección se guardará.
            </p>
            <Link to="/mi-cuenta" state={{ volver: rutaVolver }} className="boton">
              Iniciar sesión para continuar <span aria-hidden="true">→</span>
            </Link>
          </>
        ) : (
          <>
            <p className="resumen-nota">
              Al continuar, tus boletos quedan apartados por 10 minutos.
            </p>
            <button
              type="button"
              className="boton"
              onClick={onContinuar}
              disabled={vacio || faltanPrecios || continuando}
            >
              {continuando ? 'Apartando…' : 'Continuar'}
              {!continuando && <span aria-hidden="true">→</span>}
            </button>
          </>
        )}
      </div>
    </aside>
  )
}
import { nombreDeSeccion, seccionDe } from '../utils/plano.js'
import MensajeEstado from './MensajeEstado.jsx'
import './ResumenSeleccion.css'

export default function ResumenSeleccion({
  elegidos,
  maximo,
  aviso,
  onQuitar,
  onQuitarTodos,
}) {
  return (
    <aside className="resumen" aria-labelledby="titulo-resumen">
      <div className="resumen-encabezado">
        <h2 id="titulo-resumen">Tu selección</h2>
        <p className="resumen-contador" aria-live="polite">
          {elegidos.length} de {maximo} asientos
        </p>
      </div>

      {aviso && <MensajeEstado tipo="error">{aviso}</MensajeEstado>}

      {elegidos.length === 0 ? (
        <p className="resumen-vacio">
          Todavía no eliges asientos. Toca un asiento disponible para agregarlo.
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
          </ul>
          <button
            type="button"
            className="resumen-quitar-todos"
            onClick={onQuitarTodos}
          >
            Quitar todos
          </button>
        </>
      )}

      <div className="resumen-pie">
        <p className="resumen-nota">
          Los precios y el total se agregarán en la Etapa 9.
        </p>
        <button type="button" className="boton" disabled>
          Continuar <span aria-hidden="true">→</span>
        </button>
      </div>
    </aside>
  )
}
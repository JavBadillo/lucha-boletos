import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useEvento } from '../hooks/useEventos.js'
import { useAsientos } from '../hooks/useAsientos.js'
import { SECCIONES, nombreDeSeccion, seccionDe } from '../utils/plano.js'
import { formatearFecha, formatearHora } from '../utils/formato.js'
import MensajeEstado from '../components/MensajeEstado.jsx'
import PlanoGeneral from '../components/PlanoGeneral.jsx'
import VistaSeccion from '../components/VistaSeccion.jsx'
import ResumenSeleccion from '../components/ResumenSeleccion.jsx'
import NoEncontrado from './NoEncontrado.jsx'
import './Paginas.css'
import './ElegirAsientos.css'

// Máximo de asientos por compra. El servidor también lo revisará en la Etapa 10.
const MAXIMO_ASIENTOS = 10

// Cuenta cuántos asientos hay en cada estado, sección por sección.
function contarPorSeccion(asientos) {
  const conteo = {}
  for (const seccion of SECCIONES) {
    conteo[seccion.id] = { available: 0, reserved: 0, sold: 0, total: 0 }
  }
  for (const asiento of asientos) {
    const fila = conteo[seccionDe(asiento)]
    if (!fila) continue
    fila[asiento.estado] += 1
    fila.total += 1
  }
  return conteo
}

export default function ElegirAsientos() {
  const { id } = useParams()
  const evento = useEvento(id)
  const asientos = useAsientos(id)
  const [seccionActiva, setSeccionActiva] = useState(null)
  const [seleccionados, setSeleccionados] = useState(() => new Set())
  const [aviso, setAviso] = useState('')
  const refDetalle = useRef(null)

  // Al elegir una sección, la página baja hasta sus asientos.
  useEffect(() => {
    if (seccionActiva && refDetalle.current) {
      refDetalle.current.scrollIntoView({ block: 'start' })
    }
  }, [seccionActiva])

  // Agrega o quita un asiento de la selección.
  function alternarAsiento(asiento) {
    if (asiento.estado !== 'available') return

    const nuevos = new Set(seleccionados)

    if (nuevos.has(asiento.id)) {
      nuevos.delete(asiento.id)
    } else if (nuevos.size >= MAXIMO_ASIENTOS) {
      setAviso(`Puedes elegir hasta ${MAXIMO_ASIENTOS} asientos por compra.`)
      return
    } else {
      nuevos.add(asiento.id)
    }

    setAviso('')
    setSeleccionados(nuevos)
  }

  function quitarAsiento(asientoId) {
    const nuevos = new Set(seleccionados)
    nuevos.delete(asientoId)
    setAviso('')
    setSeleccionados(nuevos)
  }

  function quitarTodos() {
    setAviso('')
    setSeleccionados(new Set())
  }

  if (evento.cargando || asientos.cargando) {
    return (
      <section className="pagina">
        <div className="contenedor">
          <MensajeEstado>Cargando el plano…</MensajeEstado>
        </div>
      </section>
    )
  }

  if (evento.error || asientos.error) {
    return (
      <section className="pagina">
        <div className="contenedor">
          <MensajeEstado tipo="error">
            No se pudieron cargar los asientos. Revisa tu conexión a internet y
            vuelve a intentarlo.
          </MensajeEstado>
        </div>
      </section>
    )
  }

  if (!evento.evento) {
    return <NoEncontrado />
  }

  const datos = evento.evento
  const conteo = contarPorSeccion(asientos.asientos)
  const elegidos = asientos.asientos.filter((a) => seleccionados.has(a.id))

  const elegidosPorSeccion = {}
  for (const asiento of elegidos) {
    const seccionId = seccionDe(asiento)
    elegidosPorSeccion[seccionId] = (elegidosPorSeccion[seccionId] ?? 0) + 1
  }

  return (
    <section className="pagina" aria-labelledby="titulo-asientos">
      <div className="contenedor">
        <Link to={`/evento/${datos.id}`} className="asientos-volver">
          <span aria-hidden="true">←</span> {datos.nombre}
        </Link>

        <p className="pagina-etiqueta">
          {formatearFecha(datos.inicio)} · {formatearHora(datos.inicio)}
        </p>
        <h1 id="titulo-asientos">Elige tus asientos</h1>
        <span className="pagina-linea" aria-hidden="true"></span>
        <p className="pagina-intro">
          Toca una sección del plano o de la lista para ver sus asientos.
        </p>

        <div id="plano-general" className="asientos-general">
          <PlanoGeneral
            seccionActiva={seccionActiva}
            onElegir={setSeccionActiva}
          />

          <div>
            <h2 className="asientos-subtitulo">Secciones</h2>
            <ul className="secciones-lista">
              {SECCIONES.map((s) => {
                const libres = conteo[s.id].available
                const enSeleccion = elegidosPorSeccion[s.id] ?? 0
                const activa = s.id === seccionActiva
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      className={activa ? 'seccion-boton activa' : 'seccion-boton'}
                      aria-pressed={activa}
                      onClick={() => setSeccionActiva(s.id)}
                    >
                      <span className="seccion-nombre">{s.nombre}</span>
                      <span className="seccion-info">
                        <span className="seccion-libres">
                          {libres === 0 ? 'Agotada' : `${libres} disponibles`}
                        </span>
                        {enSeleccion > 0 && (
                          <span className="seccion-elegidos">
                            {enSeleccion} {enSeleccion === 1 ? 'elegido' : 'elegidos'}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <p className="asientos-nota">
              Entrada general: sin asiento numerado. Se elegirá por cantidad
              próximamente.
            </p>
          </div>
        </div>

        <div ref={refDetalle} className="asientos-detalle">
          <div className="asientos-seleccion">
            <div>
              {seccionActiva ? (
                <>
                  <a href="#plano-general" className="asientos-volver">
                    <span aria-hidden="true">↑</span> Cambiar sección
                  </a>
                  <h2>{nombreDeSeccion(seccionActiva)}</h2>
                  <VistaSeccion
                    asientos={asientos.asientos}
                    seccionId={seccionActiva}
                    seleccionados={seleccionados}
                    onAlternar={alternarAsiento}
                  />
                </>
              ) : (
                <MensajeEstado>
                  Elige una sección para ver sus asientos.
                </MensajeEstado>
              )}
            </div>

            <ResumenSeleccion
              elegidos={elegidos}
              maximo={MAXIMO_ASIENTOS}
              aviso={aviso}
              onQuitar={quitarAsiento}
              onQuitarTodos={quitarTodos}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
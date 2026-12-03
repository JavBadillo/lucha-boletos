import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useEvento } from '../hooks/useEventos.js'
import { useAsientos } from '../hooks/useAsientos.js'
import { usePrecios } from '../hooks/usePrecios.js'
import { useGeneralDisponible } from '../hooks/useGeneralDisponible.js'
import { useSesion } from '../hooks/useSesion.js'
import { clavePrecio, precioDeAsiento } from '../lib/preciosApi.js'
import { reservarBoletos } from '../lib/pedidosApi.js'
import {
  borrarSeleccion,
  guardarSeleccion,
  leerSeleccion,
} from '../utils/seleccionGuardada.js'
import { SECCIONES, nombreDeSeccion, seccionDe } from '../utils/plano.js'
import { formatearFecha, formatearHora } from '../utils/formato.js'
import MensajeEstado from '../components/MensajeEstado.jsx'
import PlanoGeneral from '../components/PlanoGeneral.jsx'
import VistaSeccion from '../components/VistaSeccion.jsx'
import EntradaGeneral from '../components/EntradaGeneral.jsx'
import ResumenSeleccion from '../components/ResumenSeleccion.jsx'
import NoEncontrado from './NoEncontrado.jsx'
import './Paginas.css'
import './ElegirAsientos.css'

// Máximo de boletos por compra (asientos + entradas generales).
// El servidor también lo revisa al reservar.
const MAXIMO_BOLETOS = 10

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
  const navigate = useNavigate()
  const location = useLocation()
  const sesion = useSesion()
  const evento = useEvento(id)
  const asientos = useAsientos(id)
  const precios = usePrecios(id)
  const general = useGeneralDisponible(id)
  const [seccionActiva, setSeccionActiva] = useState(null)
  const [seleccionados, setSeleccionados] = useState(
    () => leerSeleccion(id)?.asientos ?? new Set(),
  )
  const [generales, setGenerales] = useState(() => {
    const guardada = leerSeleccion(id)
    return { adultos: guardada?.adultos ?? 0, ninos: guardada?.ninos ?? 0 }
  })
  const [aviso, setAviso] = useState('')
  const [continuando, setContinuando] = useState(false)
  const [errorContinuar, setErrorContinuar] = useState('')
  const refDetalle = useRef(null)

  // Al elegir una sección, la página baja hasta sus asientos.
  useEffect(() => {
    if (seccionActiva && refDetalle.current) {
      refDetalle.current.scrollIntoView({ block: 'start' })
    }
  }, [seccionActiva])

  // Guarda la selección en el navegador cada vez que cambia.
  useEffect(() => {
    guardarSeleccion(id, seleccionados, generales.adultos, generales.ninos)
  }, [id, seleccionados, generales])

  const totalGenerales = generales.adultos + generales.ninos
  const totalBoletos = seleccionados.size + totalGenerales
  const mensajeLimite = `Puedes comprar hasta ${MAXIMO_BOLETOS} boletos por compra.`

  function limpiarMensajes() {
    setAviso('')
    setErrorContinuar('')
  }

  // Agrega o quita un asiento de la selección.
  function alternarAsiento(asiento) {
    if (asiento.estado !== 'available') return

    const nuevos = new Set(seleccionados)

    if (nuevos.has(asiento.id)) {
      nuevos.delete(asiento.id)
    } else if (totalBoletos >= MAXIMO_BOLETOS) {
      setAviso(mensajeLimite)
      return
    } else {
      nuevos.add(asiento.id)
    }

    limpiarMensajes()
    setSeleccionados(nuevos)
  }

  function quitarAsiento(asientoId) {
    const nuevos = new Set(seleccionados)
    nuevos.delete(asientoId)
    limpiarMensajes()
    setSeleccionados(nuevos)
  }

  // Suma o resta un boleto general ('adultos' o 'ninos').
  function cambiarGeneral(tipo, cambio) {
    const nuevo = generales[tipo] + cambio
    if (nuevo < 0) return

    if (cambio > 0) {
      if (totalBoletos >= MAXIMO_BOLETOS) {
        setAviso(mensajeLimite)
        return
      }
      if (totalGenerales >= general.disponibles) {
        setAviso('Ya no quedan más lugares en la entrada general.')
        return
      }
    }

    limpiarMensajes()
    setGenerales({ ...generales, [tipo]: nuevo })
  }

  function quitarGeneral(tipo) {
    limpiarMensajes()
    setGenerales({ ...generales, [tipo]: 0 })
  }

  function quitarTodos() {
    limpiarMensajes()
    setSeleccionados(new Set())
    setGenerales({ adultos: 0, ninos: 0 })
  }

  if (
    evento.cargando ||
    asientos.cargando ||
    precios.cargando ||
    general.cargando
  ) {
    return (
      <section className="pagina">
        <div className="contenedor">
          <MensajeEstado>Cargando el plano…</MensajeEstado>
        </div>
      </section>
    )
  }

  if (evento.error || asientos.error || precios.error || general.error) {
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
  const seccion = SECCIONES.find((s) => s.id === seccionActiva)

  // Solo cuentan los asientos guardados que siguen disponibles.
  const idsDisponibles = new Set(
    asientos.asientos.filter((a) => a.estado === 'available').map((a) => a.id),
  )
  const seleccionVigente = new Set(
    [...seleccionados].filter((asientoId) => idsDisponibles.has(asientoId)),
  )

  // Asientos elegidos, cada uno con su precio.
  const elegidos = asientos.asientos
    .filter((a) => seleccionVigente.has(a.id))
    .map((a) => ({ ...a, precio: precioDeAsiento(precios.precios, a) }))

  // Precios de la entrada general.
  const precioAdulto = precios.precios.get(
    clavePrecio('Entrada general', null, 'adult'),
  )
  const precioNino = precios.precios.get(
    clavePrecio('Entrada general', null, 'child'),
  )

  // Renglones de entrada general para el resumen (solo los que tienen cantidad).
  const lineasGenerales = [
    { tipo: 'adultos', etiqueta: 'Adultos', cantidad: generales.adultos, precio: precioAdulto },
    { tipo: 'ninos', etiqueta: 'Niños', cantidad: generales.ninos, precio: precioNino },
  ].filter((linea) => linea.cantidad > 0)

  const elegidosPorSeccion = {}
  for (const asiento of elegidos) {
    const seccionId = seccionDe(asiento)
    elegidosPorSeccion[seccionId] = (elegidosPorSeccion[seccionId] ?? 0) + 1
  }

  // Precio de una fila de la sección elegida.
  function precioDeFila(numeroFila) {
    if (!seccion) return undefined
    return precios.precios.get(clavePrecio(seccion.zona, numeroFila, 'standard'))
  }

  // Aparta los boletos en el servidor y lleva al carrito.
  async function continuar() {
    setContinuando(true)
    setErrorContinuar('')

    try {
      await reservarBoletos({
        slug: id,
        asientos: [...seleccionVigente],
        adultos: generales.adultos,
        ninos: generales.ninos,
      })
      borrarSeleccion(id)
      navigate('/carrito')
    } catch (error) {
      console.error('Error al apartar los boletos:', error)
      setErrorContinuar(
        error.message || 'No se pudieron apartar tus boletos. Intenta de nuevo.',
      )
      setContinuando(false)
    }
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

            <EntradaGeneral
              disponibles={general.disponibles}
              precioAdulto={precioAdulto}
              precioNino={precioNino}
              adultos={generales.adultos}
              ninos={generales.ninos}
              onCambiar={cambiarGeneral}
            />
          </div>
        </div>

        <div ref={refDetalle} className="asientos-detalle">
          <div className="asientos-seleccion">
            <div>
              {seccion ? (
                <>
                  <a href="#plano-general" className="asientos-volver">
                    <span aria-hidden="true">↑</span> Cambiar sección
                  </a>
                  <h2>{nombreDeSeccion(seccion.id)}</h2>
                  <VistaSeccion
                    asientos={asientos.asientos}
                    seccionId={seccion.id}
                    seleccionados={seleccionVigente}
                    onAlternar={alternarAsiento}
                    precioDeFila={precioDeFila}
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
              generales={lineasGenerales}
              totalBoletos={seleccionVigente.size + totalGenerales}
              maximo={MAXIMO_BOLETOS}
              aviso={aviso}
              necesitaSesion={!sesion.usuario}
              rutaVolver={location.pathname}
              continuando={continuando}
              errorContinuar={errorContinuar}
              onContinuar={continuar}
              onQuitar={quitarAsiento}
              onQuitarGeneral={quitarGeneral}
              onQuitarTodos={quitarTodos}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
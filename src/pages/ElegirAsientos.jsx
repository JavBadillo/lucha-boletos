import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useEvento } from '../hooks/useEventos.js'
import { useAsientos } from '../hooks/useAsientos.js'
import { usePrecios } from '../hooks/usePrecios.js'
import { useGeneralDisponible } from '../hooks/useGeneralDisponible.js'
import { clavePrecio, precioDeAsiento } from '../lib/preciosApi.js'
import { cotizarCompra } from '../lib/cotizacionApi.js'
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
// El servidor también lo revisa en cotizar_compra.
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
  const evento = useEvento(id)
  const asientos = useAsientos(id)
  const precios = usePrecios(id)
  const general = useGeneralDisponible(id)
  const [seccionActiva, setSeccionActiva] = useState(null)
  const [seleccionados, setSeleccionados] = useState(() => new Set())
  const [generales, setGenerales] = useState({ adultos: 0, ninos: 0 })
  const [aviso, setAviso] = useState('')
  const [verificacion, setVerificacion] = useState({
    firma: null,
    estado: 'inicial',
    total: 0,
    mensaje: '',
  })
  const refDetalle = useRef(null)

  // Al elegir una sección, la página baja hasta sus asientos.
  useEffect(() => {
    if (seccionActiva && refDetalle.current) {
      refDetalle.current.scrollIntoView({ block: 'start' })
    }
  }, [seccionActiva])

  const totalGenerales = generales.adultos + generales.ninos
  const totalBoletos = seleccionados.size + totalGenerales
  const mensajeLimite = `Puedes comprar hasta ${MAXIMO_BOLETOS} boletos por compra.`

  // "Huella" de la selección actual: si cambia, la verificación anterior ya no sirve.
  const firmaActual = JSON.stringify({
    asientos: [...seleccionados].sort(),
    adultos: generales.adultos,
    ninos: generales.ninos,
  })

  const verificacionVigente =
    verificacion.firma === firmaActual
      ? verificacion
      : { estado: 'inicial', total: 0, mensaje: '' }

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

    setAviso('')
    setSeleccionados(nuevos)
  }

  function quitarAsiento(asientoId) {
    const nuevos = new Set(seleccionados)
    nuevos.delete(asientoId)
    setAviso('')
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

    setAviso('')
    setGenerales({ ...generales, [tipo]: nuevo })
  }

  function quitarGeneral(tipo) {
    setAviso('')
    setGenerales({ ...generales, [tipo]: 0 })
  }

  function quitarTodos() {
    setAviso('')
    setSeleccionados(new Set())
    setGenerales({ adultos: 0, ninos: 0 })
  }

  // Pide al servidor el total de la selección actual.
  async function verificarTotal() {
    const firma = firmaActual
    setVerificacion({ firma, estado: 'cargando', total: 0, mensaje: '' })

    try {
      const resultado = await cotizarCompra({
        slug: id,
        asientos: [...seleccionados],
        adultos: generales.adultos,
        ninos: generales.ninos,
      })
      setVerificacion({
        firma,
        estado: 'ok',
        total: Number(resultado.total),
        mensaje: '',
      })
    } catch (error) {
      console.error('Error al verificar el total:', error)
      setVerificacion({
        firma,
        estado: 'error',
        total: 0,
        mensaje: error.message || 'No se pudo verificar el total. Intenta de nuevo.',
      })
    }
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

  // Asientos elegidos, cada uno con su precio.
  const elegidos = asientos.asientos
    .filter((a) => seleccionados.has(a.id))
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
                    seleccionados={seleccionados}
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
              totalBoletos={totalBoletos}
              maximo={MAXIMO_BOLETOS}
              aviso={aviso}
              verificacion={verificacionVigente}
              onVerificar={verificarTotal}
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
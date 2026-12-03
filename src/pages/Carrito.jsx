import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSesion } from '../hooks/useSesion.js'
import { useCarritoActual } from '../hooks/useCarritoActual.js'
import { cancelarPedido, reservarBoletos } from '../lib/pedidosApi.js'
import { pagarPedidoSimulado } from '../lib/pagosApi.js'
import {
  formatearFecha,
  formatearHora,
  formatearPrecio,
} from '../utils/formato.js'
import MensajeEstado from '../components/MensajeEstado.jsx'
import './Paginas.css'
import './Carrito.css'

export default function Carrito() {
  const { usuario, cargando: cargandoSesion } = useSesion()
  const carrito = useCarritoActual()
  const { recargar } = carrito
  const [compra, setCompra] = useState(null)

  // Al entrar a la página, pide el carrito más reciente.
  useEffect(() => {
    recargar()
  }, [recargar])

  // Se llama cuando un pedido se paga: guarda el aviso y recarga el carrito.
  function registrarCompra(datos) {
    setCompra(datos)
    recargar()
  }

  let contenido
  if (cargandoSesion || carrito.cargando) {
    contenido = <MensajeEstado>Cargando tu carrito…</MensajeEstado>
  } else if (!usuario) {
    contenido = (
      <>
        <MensajeEstado>Inicia sesión para ver tu carrito.</MensajeEstado>
        <Link
          to="/mi-cuenta"
          state={{ volver: '/carrito' }}
          className="boton carrito-accion"
        >
          Iniciar sesión <span aria-hidden="true">→</span>
        </Link>
      </>
    )
  } else if (carrito.error) {
    contenido = (
      <MensajeEstado tipo="error">
        No se pudo cargar tu carrito. Revisa tu conexión a internet y vuelve a
        intentarlo.
      </MensajeEstado>
    )
  } else if (carrito.pedidos.length === 0) {
    contenido = compra ? null : (
      <>
        <MensajeEstado>Tu carrito está vacío.</MensajeEstado>
        <Link to="/cartelera" className="boton carrito-accion">
          Ver cartelera <span aria-hidden="true">→</span>
        </Link>
      </>
    )
  } else {
    contenido = (
      <div className="carrito-pedidos">
        {carrito.pedidos.map((pedido) => (
          <PedidoCarrito
            key={pedido.id}
            pedido={pedido}
            onCambio={recargar}
            onPagado={registrarCompra}
          />
        ))}
      </div>
    )
  }

  return (
    <section className="pagina" aria-labelledby="titulo-carrito">
      <div className="contenedor">
        <p className="pagina-etiqueta">LuchaBoletos</p>
        <h1 id="titulo-carrito">Carrito</h1>
        <span className="pagina-linea" aria-hidden="true"></span>

        {compra && (
          <div className="carrito-pedidos">
            <MensajeEstado>
              ¡Compra confirmada! Se{' '}
              {compra.boletos === 1 ? 'emitió 1 boleto' : `emitieron ${compra.boletos} boletos`}{' '}
              para {compra.evento}, por un total de {formatearPrecio(compra.total)}.
              Fue un pago de demostración: no se realizó ningún cobro.
            </MensajeEstado>
            <Link to="/cartelera" className="boton carrito-accion">
              Ver cartelera <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}

        {contenido}
      </div>
    </section>
  )
}

// Tiempo que falta para que venza la reserva, en formato "9:05".
function tiempoRestante(vence, ahora) {
  const ms = Math.max(0, new Date(vence).getTime() - ahora)
  const minutos = Math.floor(ms / 60000)
  const segundos = Math.floor((ms % 60000) / 1000)
  return { ms, texto: `${minutos}:${String(segundos).padStart(2, '0')}` }
}

// Un pedido apartado, con su cuenta regresiva y sus controles.
function PedidoCarrito({ pedido, onCambio, onPagado }) {
  const [ahora, setAhora] = useState(() => Date.now())
  const [trabajando, setTrabajando] = useState(false)
  const [confirmandoPago, setConfirmandoPago] = useState(false)
  const [error, setError] = useState('')

  // Actualiza el reloj cada segundo.
  useEffect(() => {
    const intervalo = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(intervalo)
  }, [])

  const restante = tiempoRestante(pedido.vence, ahora)
  const vencido = restante.ms === 0
  const bloqueado = vencido || trabajando

  // Lo que hay ahora en el pedido.
  const asientos = pedido.renglones
    .filter((r) => r.tipo === 'asiento')
    .map((r) => r.eventSeatId)
  const adultos = pedido.renglones
    .filter((r) => r.tipoBoleto === 'adult')
    .reduce((suma, r) => suma + r.cantidad, 0)
  const ninos = pedido.renglones
    .filter((r) => r.tipoBoleto === 'child')
    .reduce((suma, r) => suma + r.cantidad, 0)

  // Vuelve a apartar con la selección cambiada; si queda vacía, cancela.
  async function aplicarCambio(nuevosAsientos, nuevosAdultos, nuevosNinos) {
    setTrabajando(true)
    setConfirmandoPago(false)
    setError('')

    try {
      if (nuevosAsientos.length + nuevosAdultos + nuevosNinos === 0) {
        await cancelarPedido(pedido.id)
      } else {
        await reservarBoletos({
          slug: pedido.evento.slug,
          asientos: nuevosAsientos,
          adultos: nuevosAdultos,
          ninos: nuevosNinos,
        })
      }
      onCambio()
    } catch (e) {
      console.error('Error al modificar el carrito:', e)
      setError(e.message || 'No se pudo modificar tu carrito. Intenta de nuevo.')
      setTrabajando(false)
    }
  }

  function quitarAsiento(eventSeatId) {
    aplicarCambio(
      asientos.filter((asientoId) => asientoId !== eventSeatId),
      adultos,
      ninos,
    )
  }

  function cambiarGeneral(tipoBoleto, cambio) {
    if (tipoBoleto === 'adult') aplicarCambio(asientos, adultos + cambio, ninos)
    if (tipoBoleto === 'child') aplicarCambio(asientos, adultos, ninos + cambio)
  }

  async function cancelar() {
    setTrabajando(true)
    setConfirmandoPago(false)
    setError('')
    try {
      await cancelarPedido(pedido.id)
      onCambio()
    } catch (e) {
      console.error('Error al cancelar el pedido:', e)
      setError(e.message || 'No se pudo cancelar. Intenta de nuevo.')
      setTrabajando(false)
    }
  }

  // Confirma el pago de demostración en el servidor.
  async function pagar() {
    setTrabajando(true)
    setError('')
    try {
      const boletos = await pagarPedidoSimulado(pedido.id)
      onPagado({ boletos, evento: pedido.evento.nombre, total: pedido.total })
    } catch (e) {
      console.error('Error al pagar el pedido:', e)
      setError(e.message || 'No se pudo completar el pago. Intenta de nuevo.')
      setConfirmandoPago(false)
      setTrabajando(false)
    }
  }

  return (
    <article className="carrito-pedido" aria-labelledby={`pedido-${pedido.id}`}>
      <div className="carrito-encabezado">
        <div>
          <h2 id={`pedido-${pedido.id}`}>{pedido.evento.nombre}</h2>
          {pedido.evento.inicio && (
            <p className="carrito-fecha">
              {formatearFecha(pedido.evento.inicio)} ·{' '}
              {formatearHora(pedido.evento.inicio)}
            </p>
          )}
        </div>

        {!vencido && (
          <div className="carrito-tiempo">
            <span className="carrito-reloj" aria-hidden="true">
              {restante.texto}
            </span>
            <span className="carrito-tiempo-texto">
              Apartados hasta las {formatearHora(pedido.vence)}
            </span>
          </div>
        )}
      </div>

      {vencido && (
        <MensajeEstado tipo="error">
          Tu reserva venció y los boletos se liberaron. Puedes elegirlos de
          nuevo si siguen disponibles.
        </MensajeEstado>
      )}

      <ul className="carrito-lista">
        {pedido.renglones.map((renglon) => (
          <li key={renglon.id}>
            <span className="carrito-renglon">
              <strong>{renglon.titulo}</strong>
              <br />
              {renglon.detalle}
            </span>

            <span className="carrito-precio">
              {formatearPrecio(renglon.subtotal)}
            </span>

            <span className="carrito-renglon-acciones">
              {renglon.tipo === 'asiento' ? (
                <button
                  type="button"
                  className="carrito-quitar"
                  disabled={bloqueado}
                  aria-label={`Quitar ${renglon.titulo.toLowerCase()}, ${renglon.detalle}`}
                  onClick={() => quitarAsiento(renglon.eventSeatId)}
                >
                  Quitar
                </button>
              ) : (
                <span className="carrito-cantidad">
                  <button
                    type="button"
                    disabled={bloqueado}
                    aria-label={`Quitar un boleto: ${renglon.detalle}`}
                    onClick={() => cambiarGeneral(renglon.tipoBoleto, -1)}
                  >
                    −
                  </button>
                  <span aria-hidden="true">{renglon.cantidad}</span>
                  <button
                    type="button"
                    disabled={bloqueado}
                    aria-label={`Agregar un boleto: ${renglon.detalle}`}
                    onClick={() => cambiarGeneral(renglon.tipoBoleto, 1)}
                  >
                    +
                  </button>
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>

      <div className="carrito-total">
        <span>Total</span>
        <strong>{formatearPrecio(pedido.total)}</strong>
      </div>

      {error && <MensajeEstado tipo="error">{error}</MensajeEstado>}
      {trabajando && <MensajeEstado>Procesando…</MensajeEstado>}

      {confirmandoPago && !trabajando ? (
        <>
          <MensajeEstado>
            Pago de demostración: no se pedirá ninguna tarjeta ni se realizará
            ningún cobro. Total a confirmar: {formatearPrecio(pedido.total)}.
          </MensajeEstado>
          <div className="carrito-acciones">
            <button
              type="button"
              className="boton"
              onClick={pagar}
              disabled={vencido}
            >
              Confirmar pago <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              className="carrito-cancelar"
              onClick={() => setConfirmandoPago(false)}
            >
              Volver
            </button>
          </div>
        </>
      ) : (
        <div className="carrito-acciones">
          <button
            type="button"
            className="boton"
            onClick={() => setConfirmandoPago(true)}
            disabled={bloqueado}
          >
            Pagar <span aria-hidden="true">→</span>
          </button>
          {!vencido && (
            <button
              type="button"
              className="carrito-cancelar"
              onClick={cancelar}
              disabled={trabajando}
            >
              Cancelar y liberar boletos
            </button>
          )}
          {pedido.evento.slug && (
            <Link
              to={`/evento/${pedido.evento.slug}/asientos`}
              className="carrito-enlace"
            >
              Volver al plano
            </Link>
          )}
        </div>
      )}

      <p className="carrito-nota">
        Al modificar tu carrito, el tiempo vuelve a 10 minutos. El pago es de
        demostración.
      </p>
    </article>
  )
}
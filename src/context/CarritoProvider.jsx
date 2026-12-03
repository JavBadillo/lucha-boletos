import { useEffect } from 'react'
import { useSesion } from '../hooks/useSesion.js'
import { useCarrito } from '../hooks/useCarrito.js'
import { CarritoContexto } from './carritoContexto.js'

export default function CarritoProvider({ children }) {
  const { usuario } = useSesion()
  const carrito = useCarrito(usuario?.id ?? null)
  const { pedidos, recargar } = carrito

  // Cuando vence la reserva más próxima, vuelve a cargar el carrito.
  useEffect(() => {
    if (pedidos.length === 0) return

    const proximoVencimiento = Math.min(
      ...pedidos.map((pedido) => new Date(pedido.vence).getTime()),
    )
    const espera = Math.max(0, proximoVencimiento - Date.now()) + 1000
    const temporizador = setTimeout(recargar, espera)

    return () => clearTimeout(temporizador)
  }, [pedidos, recargar])

  // Total de boletos apartados en todos los pedidos.
  const boletosApartados = pedidos.reduce(
    (suma, pedido) =>
      suma + pedido.renglones.reduce((total, r) => total + r.cantidad, 0),
    0,
  )

  const valor = { ...carrito, boletosApartados }

  return (
    <CarritoContexto.Provider value={valor}>{children}</CarritoContexto.Provider>
  )
}
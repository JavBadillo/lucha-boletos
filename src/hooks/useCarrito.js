import { useCallback, useEffect, useState } from 'react'
import { obtenerCarrito } from '../lib/pedidosApi.js'

export function useCarrito(usuarioId) {
  const [version, setVersion] = useState(0)
  const [resultado, setResultado] = useState({
    clave: null,
    pedidos: [],
    error: null,
  })

  // La clave cambia si cambia el usuario o si se pide recargar.
  const clave = usuarioId ? `${usuarioId}:${version}` : null

  useEffect(() => {
    if (!usuarioId) return

    let activo = true
    const claveActual = `${usuarioId}:${version}`

    obtenerCarrito(usuarioId)
      .then((pedidos) => {
        if (activo) setResultado({ clave: claveActual, pedidos, error: null })
      })
      .catch((error) => {
        console.error('Error al cargar el carrito:', error)
        if (activo) setResultado({ clave: claveActual, pedidos: [], error })
      })

    return () => {
      activo = false
    }
  }, [usuarioId, version])

  // Siempre es la misma función, aunque la página se vuelva a dibujar.
  const recargar = useCallback(() => setVersion((v) => v + 1), [])

  const cargando = Boolean(clave) && resultado.clave !== clave
  const listo = Boolean(clave) && !cargando

  return {
    cargando,
    pedidos: listo ? resultado.pedidos : [],
    error: listo ? resultado.error : null,
    recargar,
  }
}
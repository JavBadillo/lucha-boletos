import { useEffect, useState } from 'react'
import { obtenerAsientosDelEvento } from '../lib/asientosApi.js'

export function useAsientos(slug) {
  const [resultado, setResultado] = useState({
    slug: null,
    asientos: [],
    error: null,
  })

  useEffect(() => {
    let activo = true

    obtenerAsientosDelEvento(slug)
      .then((asientos) => {
        if (activo) setResultado({ slug, asientos, error: null })
      })
      .catch((error) => {
        console.error('Error al cargar los asientos:', error)
        if (activo) setResultado({ slug, asientos: [], error })
      })

    return () => {
      activo = false
    }
  }, [slug])

  const cargando = resultado.slug !== slug

  return {
    cargando,
    asientos: cargando ? [] : resultado.asientos,
    error: cargando ? null : resultado.error,
  }
}
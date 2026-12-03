import { useEffect, useState } from 'react'
import { obtenerPreciosDelEvento } from '../lib/preciosApi.js'

export function usePrecios(slug) {
  const [resultado, setResultado] = useState({
    slug: null,
    precios: new Map(),
    error: null,
  })

  useEffect(() => {
    let activo = true

    obtenerPreciosDelEvento(slug)
      .then((precios) => {
        if (activo) setResultado({ slug, precios, error: null })
      })
      .catch((error) => {
        console.error('Error al cargar los precios:', error)
        if (activo) setResultado({ slug, precios: new Map(), error })
      })

    return () => {
      activo = false
    }
  }, [slug])

  const cargando = resultado.slug !== slug

  return {
    cargando,
    precios: cargando ? new Map() : resultado.precios,
    error: cargando ? null : resultado.error,
  }
}
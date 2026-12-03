import { useEffect, useState } from 'react'
import { obtenerGeneralDisponible } from '../lib/generalApi.js'

export function useGeneralDisponible(slug) {
  const [resultado, setResultado] = useState({
    slug: null,
    disponibles: 0,
    error: null,
  })

  useEffect(() => {
    let activo = true

    obtenerGeneralDisponible(slug)
      .then((disponibles) => {
        if (activo) setResultado({ slug, disponibles, error: null })
      })
      .catch((error) => {
        console.error('Error al cargar la entrada general:', error)
        if (activo) setResultado({ slug, disponibles: 0, error })
      })

    return () => {
      activo = false
    }
  }, [slug])

  const cargando = resultado.slug !== slug

  return {
    cargando,
    disponibles: cargando ? 0 : resultado.disponibles,
    error: cargando ? null : resultado.error,
  }
}
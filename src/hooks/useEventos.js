import { useEffect, useState } from 'react'
import { obtenerEventoPorSlug, obtenerEventos } from '../lib/eventosApi.js'

// Lista de eventos publicados.
export function useEventos() {
  const [estado, setEstado] = useState({
    cargando: true,
    eventos: [],
    error: null,
  })

  useEffect(() => {
    let activo = true

    obtenerEventos()
      .then((eventos) => {
        if (activo) setEstado({ cargando: false, eventos, error: null })
      })
      .catch((error) => {
        console.error('Error al cargar los eventos:', error)
        if (activo) setEstado({ cargando: false, eventos: [], error })
      })

    return () => {
      activo = false
    }
  }, [])

  return estado
}

// Un solo evento, según el slug de la dirección.
export function useEvento(slug) {
  const [resultado, setResultado] = useState({
    slug: null,
    evento: null,
    error: null,
  })

  useEffect(() => {
    let activo = true

    obtenerEventoPorSlug(slug)
      .then((evento) => {
        if (activo) setResultado({ slug, evento, error: null })
      })
      .catch((error) => {
        console.error('Error al cargar el evento:', error)
        if (activo) setResultado({ slug, evento: null, error })
      })

    return () => {
      activo = false
    }
  }, [slug])

  // Si el resultado guardado es de otro evento, todavía estamos cargando.
  const cargando = resultado.slug !== slug

  return {
    cargando,
    evento: cargando ? null : resultado.evento,
    error: cargando ? null : resultado.error,
  }
}
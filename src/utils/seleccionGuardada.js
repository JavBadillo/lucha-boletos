// Guarda la selección de cada función en el navegador (solo mientras la pestaña está abierta).
const PREFIJO = 'luchaboletos-seleccion-'

export function leerSeleccion(slug) {
  try {
    const texto = sessionStorage.getItem(PREFIJO + slug)
    if (!texto) return null

    const datos = JSON.parse(texto)
    return {
      asientos: new Set(Array.isArray(datos.asientos) ? datos.asientos : []),
      adultos: Number(datos.adultos) || 0,
      ninos: Number(datos.ninos) || 0,
    }
  } catch {
    return null
  }
}

export function guardarSeleccion(slug, asientos, adultos, ninos) {
  try {
    sessionStorage.setItem(
      PREFIJO + slug,
      JSON.stringify({ asientos: [...asientos], adultos, ninos }),
    )
  } catch {
    // Si el navegador no permite guardar, la página sigue funcionando sin esto.
  }
}

export function borrarSeleccion(slug) {
  try {
    sessionStorage.removeItem(PREFIJO + slug)
  } catch {
    // Nada que hacer.
  }
}
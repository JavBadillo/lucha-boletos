// Secciones del plano aprobado en el Paso 8.1.
// pasarelaDespuesDe indica dónde la pasarela divide la sección.
export const SECCIONES = [
  { id: 'filas-1', nombre: '1–20', zona: 'Filas' },
  { id: 'filas-2', nombre: '21–40', zona: 'Filas', pasarelaDespuesDe: 10 },
  { id: 'filas-3', nombre: '41–60', zona: 'Filas' },
  { id: 'filas-4', nombre: '61–80', zona: 'Filas' },
  { id: 'especial', nombre: 'Zona especial', zona: 'Zona especial' },
]

// Cada lado del ring tiene 20 asientos por fila.
const ASIENTOS_POR_LADO = 20

// Devuelve el id de la sección de un asiento.
// Ejemplo: el asiento 25 de cualquier fila está en la sección 21–40.
export function seccionDe(asiento) {
  if (asiento.zona === 'Zona especial') return 'especial'
  const lado = Math.ceil(asiento.numero / ASIENTOS_POR_LADO)
  return `filas-${lado}`
}

// Posición del asiento dentro de su sección (de 1 a 20, o de 1 a 30 en la zona especial).
export function posicionEnSeccion(asiento) {
  if (asiento.zona === 'Zona especial') return asiento.numero
  return ((asiento.numero - 1) % ASIENTOS_POR_LADO) + 1
}

// Nombre para mostrar: "Sección 1–20" o "Zona especial".
export function nombreDeSeccion(seccionId) {
  const seccion = SECCIONES.find((s) => s.id === seccionId)
  if (!seccion) return ''
  return seccion.id === 'especial' ? 'Zona especial' : `Sección ${seccion.nombre}`
}
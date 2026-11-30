
export function formatearPrecio(cantidad) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cantidad)
}


export function formatearFecha(fechaTexto) {

  const fecha = new Date(`${fechaTexto}T12:00:00`)
  return fecha.toLocaleDateString('es-MX', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatearHora(horaTexto) {
  const fecha = new Date(`2026-01-01T${horaTexto}:00`)
  return fecha.toLocaleTimeString('es-MX', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}
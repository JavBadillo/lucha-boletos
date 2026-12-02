// Oaxaca usa la hora del centro de México.
const ZONA_HORARIA = 'America/Mexico_City'

// Convierte un número en pesos mexicanos: 250 -> "$250"
export function formatearPrecio(cantidad) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cantidad)
}

// Convierte un momento de la base de datos en "domingo, 29 de noviembre de 2026"
export function formatearFecha(instante) {
  return new Date(instante).toLocaleDateString('es-MX', {
    timeZone: ZONA_HORARIA,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// Convierte un momento de la base de datos en "5:30 p.m."
export function formatearHora(instante) {
  return new Date(instante).toLocaleTimeString('es-MX', {
    timeZone: ZONA_HORARIA,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}
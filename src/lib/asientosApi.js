import { supabase } from './supabaseClient.js'

// Cada fila de event_seats, con los datos del asiento físico y su zona.
// events!inner permite filtrar por el slug del evento.
const CAMPOS = `
  id,
  status,
  reserved_until,
  seat:seats (
    row_number,
    seat_number,
    label,
    zone:zones ( name, sort_order )
  ),
  events!inner ( slug )
`

// Una reserva que ya venció deja de apartar el asiento.
function estadoActual(fila) {
  if (
    fila.status === 'reserved' &&
    fila.reserved_until &&
    new Date(fila.reserved_until) < new Date()
  ) {
    return 'available'
  }
  return fila.status
}

function convertirAsiento(fila) {
  return {
    id: fila.id,
    estado: estadoActual(fila),
    fila: fila.seat.row_number,
    numero: fila.seat.seat_number,
    etiqueta: fila.seat.label,
    zona: fila.seat.zone.name,
    ordenZona: fila.seat.zone.sort_order,
  }
}

// Todos los asientos numerados de un evento, ordenados por zona, fila y número.
export async function obtenerAsientosDelEvento(slug) {
  const { data, error } = await supabase
    .from('event_seats')
    .select(CAMPOS)
    .eq('events.slug', slug)

  if (error) throw error

  return data
    .map(convertirAsiento)
    .sort(
      (a, b) =>
        a.ordenZona - b.ordenZona || a.fila - b.fila || a.numero - b.numero,
    )
}
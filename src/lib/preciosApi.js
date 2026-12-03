import { supabase } from './supabaseClient.js'

// Clave para buscar un precio: zona, fila (0 = toda la zona) y tipo de boleto.
// Ejemplo: "Filas|1|standard" o "Entrada general|0|child".
export function clavePrecio(zona, fila, tipo) {
  return `${zona}|${fila ?? 0}|${tipo}`
}

// Todos los precios de un evento, listos para buscarlos por clave.
export async function obtenerPreciosDelEvento(slug) {
  const { data, error } = await supabase
    .from('event_prices')
    .select('price, row_number, ticket_type, zone:zones ( name ), events!inner ( slug )')
    .eq('events.slug', slug)

  if (error) throw error

  const precios = new Map()
  for (const fila of data) {
    precios.set(
      clavePrecio(fila.zone.name, fila.row_number, fila.ticket_type),
      Number(fila.price),
    )
  }
  return precios
}

// Precio de un asiento numerado según su zona y su fila.
// En asientos numerados no hay boleto de niño: todos pagan el precio "standard".
export function precioDeAsiento(precios, asiento) {
  return precios.get(clavePrecio(asiento.zona, asiento.fila, 'standard'))
}
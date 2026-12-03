import { supabase } from './supabaseClient.js'
import { nombreDeSeccion, seccionDe } from '../utils/plano.js'

const NOMBRES_TIPO = {
  adult: 'Adultos',
  child: 'Niños',
  standard: 'General',
}

// Aparta los boletos en el servidor. Devuelve el id del pedido.
export async function reservarBoletos({ slug, asientos, adultos, ninos }) {
  const { data, error } = await supabase.rpc('reservar_boletos', {
    p_slug: slug,
    p_asientos: asientos,
    p_adultos: adultos,
    p_ninos: ninos,
  })

  if (error) throw error
  return data
}

// Cancela un pedido pendiente y libera sus asientos.
export async function cancelarPedido(pedidoId) {
  const { error } = await supabase.rpc('cancelar_pedido', {
    p_pedido: pedidoId,
  })

  if (error) throw error
}

// Datos del pedido: la función y cada renglón (asiento o entrada general).
const CAMPOS_PEDIDO = `
  id,
  total,
  expires_at,
  created_at,
  event:events ( slug, name, starts_at ),
  order_items (
    id,
    ticket_type,
    quantity,
    subtotal,
    zone:zones ( name, sort_order ),
    event_seat:event_seats (
      id,
      seat:seats ( label, row_number, seat_number )
    )
  )
`

// Convierte un renglón de la base de datos en texto para mostrar.
function convertirRenglon(item) {
  const asiento = item.event_seat?.seat

  if (asiento) {
    const seccion = seccionDe({ zona: item.zone.name, numero: asiento.seat_number })
    return {
      id: item.id,
      tipo: 'asiento',
      eventSeatId: item.event_seat.id,
      titulo: `Asiento ${asiento.label}`,
      detalle: `Fila ${asiento.row_number} · ${nombreDeSeccion(seccion)}`,
      orden: [item.zone.sort_order, asiento.row_number, asiento.seat_number],
      cantidad: 1,
      subtotal: Number(item.subtotal),
    }
  }

  return {
    id: item.id,
    tipo: 'general',
    tipoBoleto: item.ticket_type,
    titulo: 'Entrada general',
    detalle: `${NOMBRES_TIPO[item.ticket_type] ?? 'General'} × ${item.quantity}`,
    orden: [item.zone.sort_order, item.ticket_type === 'adult' ? 0 : 1, 0],
    cantidad: item.quantity,
    subtotal: Number(item.subtotal),
  }
}

// Ordena los renglones: primero los asientos por zona, fila y número; luego los generales.
function compararOrden(a, b) {
  for (let i = 0; i < a.orden.length; i++) {
    if (a.orden[i] !== b.orden[i]) return a.orden[i] - b.orden[i]
  }
  return 0
}

function convertirPedido(fila) {
  return {
    id: fila.id,
    total: Number(fila.total),
    vence: fila.expires_at,
    evento: {
      slug: fila.event?.slug ?? '',
      nombre: fila.event?.name ?? 'Función',
      inicio: fila.event?.starts_at,
    },
    renglones: fila.order_items.map(convertirRenglon).sort(compararOrden),
  }
}

// Tu carrito: tus pedidos pendientes que todavía no vencen.
export async function obtenerCarrito(usuarioId) {
  const { data, error } = await supabase
    .from('orders')
    .select(CAMPOS_PEDIDO)
    .eq('user_id', usuarioId)
    .eq('status', 'pending')
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })

  if (error) throw error
  return data.map(convertirPedido)
}
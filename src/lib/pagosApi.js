import { supabase } from './supabaseClient.js'

// Confirma un pedido con el pago de demostración (no hay cobro real).
// Devuelve cuántos boletos se emitieron.
export async function pagarPedidoSimulado(pedidoId) {
  const { data, error } = await supabase.rpc('pagar_pedido_simulado', {
    p_pedido: pedidoId,
  })

  if (error) throw error
  return data
}
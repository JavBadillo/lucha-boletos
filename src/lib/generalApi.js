import { supabase } from './supabaseClient.js'

// Lugares que quedan en la entrada general del evento (lo calcula el servidor).
export async function obtenerGeneralDisponible(slug) {
  const { data, error } = await supabase.rpc('general_disponibles', {
    p_slug: slug,
  })

  if (error) throw error
  return data ?? 0
}
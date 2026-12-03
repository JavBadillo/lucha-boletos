import { supabase } from './supabaseClient.js'

// Pide al servidor que calcule el total de la selección.
// Si algo no es válido, el servidor responde con un mensaje de error.
export async function cotizarCompra({ slug, asientos, adultos, ninos }) {
  const { data, error } = await supabase.rpc('cotizar_compra', {
    p_slug: slug,
    p_asientos: asientos,
    p_adultos: adultos,
    p_ninos: ninos,
  })

  if (error) throw error
  return data
}
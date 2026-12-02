import { supabase } from './supabaseClient.js'

// Columnas que pedimos: el evento y sus precios, con el nombre de la zona.
const CAMPOS = `
  id,
  slug,
  name,
  starts_at,
  poster_url,
  event_prices (
    price,
    row_number,
    ticket_type,
    zone:zones ( name, sort_order )
  )
`

const NOMBRES_FILA = [
  'Primera fila',
  'Segunda fila',
  'Tercera fila',
  'Cuarta fila',
  'Quinta fila',
]

const NOMBRES_TIPO = {
  standard: 'General',
  adult: 'Adultos',
  child: 'Niños',
}

const ORDEN_TIPO = { standard: 0, adult: 1, child: 2 }

// Texto que se muestra junto a cada precio.
function etiquetaPrecio(precio) {
  if (precio.row_number) {
    return NOMBRES_FILA[precio.row_number - 1] ?? `Fila ${precio.row_number}`
  }
  return NOMBRES_TIPO[precio.ticket_type] ?? 'General'
}

// Agrupa los precios por zona: Filas, Zona especial, Entrada general.
function agruparPrecios(precios) {
  const ordenados = [...precios].sort(
    (a, b) =>
      a.zone.sort_order - b.zone.sort_order ||
      (a.row_number ?? 0) - (b.row_number ?? 0) ||
      ORDEN_TIPO[a.ticket_type] - ORDEN_TIPO[b.ticket_type],
  )

  const grupos = []
  for (const precio of ordenados) {
    let grupo = grupos.find((g) => g.zona === precio.zone.name)
    if (!grupo) {
      grupo = { zona: precio.zone.name, items: [] }
      grupos.push(grupo)
    }
    grupo.items.push({
      etiqueta: etiquetaPrecio(precio),
      precio: Number(precio.price),
    })
  }
  return grupos
}

// Traduce una fila de Supabase al formato que usan los componentes.
function convertirEvento(fila) {
  const precios = agruparPrecios(fila.event_prices ?? [])
  const montos = precios.flatMap((grupo) => grupo.items.map((i) => i.precio))

  return {
    id: fila.slug,
    nombre: fila.name,
    inicio: fila.starts_at,
    cartel: fila.poster_url,
    precioDesde: montos.length > 0 ? Math.min(...montos) : undefined,
    precios,
  }
}

// Todos los eventos publicados, del más próximo al más lejano.
export async function obtenerEventos() {
  const { data, error } = await supabase
    .from('events')
    .select(CAMPOS)
    .eq('status', 'published')
    .order('starts_at', { ascending: true })

  if (error) throw error
  return data.map(convertirEvento)
}

// Un evento publicado, buscado por su slug (la parte final de la dirección).
export async function obtenerEventoPorSlug(slug) {
  const { data, error } = await supabase
    .from('events')
    .select(CAMPOS)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle()

  if (error) throw error
  return data ? convertirEvento(data) : null
}
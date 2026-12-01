// Datos de prueba tomados de los carteles de la arena.
// Más adelante vendrán de la base de datos (Supabase).
export const eventos = [
  {
    id: 'dia-de-la-lucha-libre',
    nombre: 'Celebrando el Día de la Lucha Libre',
    fecha: '2026-09-27',
    hora: '17:30',
    cartel: '/images/events/cartel27.jpg',
    precioDesde: 100,
    
    precios: [],
  },
  {
    id: 'ofrenda-extrema',
    nombre: 'Ofrenda Extrema en el Ring',
    fecha: '2026-11-29',
    hora: '17:30',
    cartel: '/images/events/cartel29.jpg',
    precioDesde: 100,
    precios: [
      {
        zona: 'Filas',
        items: [
          { etiqueta: 'Primera fila', precio: 450 },
          { etiqueta: 'Segunda fila', precio: 400 },
          { etiqueta: 'Tercera fila', precio: 380 },
          { etiqueta: 'Cuarta fila', precio: 350 },
        ],
      },
      {
        zona: 'Zona especial',
        items: [
          { etiqueta: 'Primera fila', precio: 380 },
          { etiqueta: 'Segunda fila', precio: 350 },
          { etiqueta: 'Tercera fila', precio: 300 },
        ],
      },
      {
        zona: 'Entrada general',
        items: [
          { etiqueta: 'Adultos', precio: 250 },
          { etiqueta: 'Niños', precio: 100 },
        ],
      },
    ],
  },
]
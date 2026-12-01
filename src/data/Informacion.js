// Datos de prueba de la página de Información.

export const informacion = [
  {
    id: 'horarios',
    titulo: 'Horarios',
    bloques: [
      {
        filas: [
          { etiqueta: 'Taquilla', valor: 'Abre a las 4:30 p.m.' },
          { etiqueta: 'Puertas', valor: 'Abren a las 5:30 p.m.' },
          { etiqueta: 'Duración de la función', valor: 'Aproximadamente 3 horas' },
        ],
      },
    ],
  },
  {
    id: 'pagos',
    titulo: 'Pagos en taquilla',
    bloques: [
      {
        filas: [
          {
            etiqueta: 'Formas de pago',
            valor: 'Efectivo, tarjeta de débito o crédito',
          },
        ],
      },
    ],
  },
  {
    id: 'ninos',
    titulo: 'Boletos de niños',
    bloques: [
      {
        items: [
          'Se considera niño hasta los 12 años.',
          'Quien tenga 12 años o más, o mida más de 1.50 m, paga boleto de adulto.',
          'No se permiten niños menores de 3 años en la primera ni en la segunda fila.',
        ],
      },
    ],
  },
  {
    id: 'ingreso',
    titulo: 'Reglas de ingreso',
    bloques: [
      {
        subtitulo: 'Se permite',
        items: [
          'Gorras, máscaras y sombreros',
          'Lentes de sol y bufandas',
          'Carteles',
          'Bolsas pequeñas, sujetas a revisión',
          'Llaves, teléfonos, carteras y monederos',
          'Medicamentos personales necesarios',
          'Artículos de asistencia para personas con discapacidad',
          'Comprar comida y bebida dentro del recinto',
          'Fumar solo en el exterior, alejado de los asientos',
        ],
      },
      {
        subtitulo: 'No se permite',
        items: [
          'Entrar con comida o bebida',
          'Armas de fuego y armas blancas',
          'Objetos punzocortantes',
          'Explosivos, pirotecnia o bengalas',
          'Sustancias ilegales',
          'Aerosoles inflamables',
        ],
      },
      {
        subtitulo: 'Conductas prohibidas',
        items: [
          'Agredir físicamente a otros asistentes',
          'Lanzar objetos al cuadrilátero o hacia el público',
          'Ingresar al ring sin autorización',
          'Golpear a los luchadores',
          'Invadir zonas restringidas, como los vestidores',
          'Acosar a otros asistentes o al personal',
          'Provocar peleas o disturbios',
          'Grabar o fotografiar en áreas restringidas',
          'Dañar instalaciones, sillas o equipo del recinto',
          'Obstruir pasillos, áreas de emergencia y accesos',
          'Ingresar en estado de ebriedad o bajo los efectos de drogas',
        ],
      },
    ],
  },
  {
    id: 'incumplimiento',
    titulo: 'Si no se cumplen las reglas',
    bloques: [
      {
        texto:
          'Según la gravedad, la arena puede aplicar las siguientes medidas:',
        items: [
          'Advertencia verbal',
          'Retención de objetos prohibidos, conforme a las políticas del recinto y la legislación aplicable',
          'Negación de acceso',
          'Retiro del recinto',
          'Cancelación de la entrada sin reembolso, cuando corresponda conforme a las condiciones de venta',
          'Aviso a las autoridades cuando exista una conducta posiblemente delictiva',
        ],
      },
    ],
  },
  {
    id: 'accesibilidad',
    titulo: 'Accesibilidad',
    bloques: [
      {
        texto:
          'La arena aún no cuenta con una política de accesibilidad definida. Para personas en silla de ruedas o con movilidad restringida se recomienda la zona especial, porque no requiere subir ni bajar escaleras.',
      },
    ],
  },
  {
    id: 'cambios',
    titulo: 'Cambios y cancelaciones',
    bloques: [{ texto: 'Por confirmar.' }],
  },
  {
    id: 'contacto',
    titulo: 'Contacto',
    bloques: [
      {
        filas: [
          { etiqueta: 'Correo', valor: 'arenacisneros@example.com' },
          { etiqueta: 'Facebook', valor: '@arenacisneros' },
          { etiqueta: 'Instagram', valor: '@arenacisneros' },
        ],
      },
      { texto: 'Datos de contacto de prueba.' },
    ],
  },
]
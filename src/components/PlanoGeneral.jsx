import './Plano.css'

// Rectángulos de cada sección, en las coordenadas del dibujo.
// La sección 21–40 tiene dos rectángulos porque la pasarela la divide.
const FORMAS = [
  { seccion: 'filas-4', x: 262, y: 72, ancho: 126, alto: 62, lineas: ['61–80'] },
  { seccion: 'filas-3', x: 185, y: 150, ancho: 62, alto: 130, lineas: ['41–60'] },
  { seccion: 'filas-1', x: 396, y: 150, ancho: 62, alto: 130, lineas: ['1–20'] },
  { seccion: 'filas-2', x: 340, y: 296, ancho: 62, alto: 62, lineas: ['21–30'] },
  { seccion: 'filas-2', x: 248, y: 296, ancho: 62, alto: 62, lineas: ['31–40'] },
  {
    seccion: 'especial',
    x: 478,
    y: 105,
    ancho: 80,
    alto: 215,
    lineas: ['ZONA', 'ESPECIAL'],
  },
]

// Calcula la altura de cada línea de texto para centrarla en su rectángulo.
function posicionTexto(forma, indice) {
  const centro = forma.y + forma.alto / 2
  const inicio = centro - (forma.lineas.length - 1) * 9 + 5
  return inicio + indice * 18
}

export default function PlanoGeneral({ seccionActiva, onElegir }) {
  return (
    // El dibujo es para la vista; la lista de secciones de al lado
    // hace lo mismo con botones accesibles para teclado y lector de pantalla.
    <svg className="plano-general" viewBox="50 60 520 365" aria-hidden="true">
      <rect className="plano-general-entrada" x="60" y="105" width="105" height="215" />
      <text x="112" y="207" textAnchor="middle">ENTRADA</text>
      <text x="112" y="225" textAnchor="middle">GENERAL</text>
      <text className="plano-texto-suave" x="112" y="245" textAnchor="middle">
        sin número
      </text>

      <rect className="plano-general-ring" x="270" y="150" width="110" height="130" />
      <text className="plano-texto-ring" x="325" y="222" textAnchor="middle">
        RING
      </text>

      <rect className="plano-general-pasarela" x="316" y="280" width="18" height="120" />
      <text className="plano-texto-suave" x="325" y="416" textAnchor="middle">
        PASARELA
      </text>

      {FORMAS.map((forma, indice) => {
        const activa = forma.seccion === seccionActiva
        return (
          <g
            key={indice}
            className={activa ? 'plano-seccion activa' : 'plano-seccion'}
            onClick={() => onElegir(forma.seccion)}
          >
            <rect x={forma.x} y={forma.y} width={forma.ancho} height={forma.alto} />
            {forma.lineas.map((linea, i) => (
              <text
                key={linea}
                x={forma.x + forma.ancho / 2}
                y={posicionTexto(forma, i)}
                textAnchor="middle"
              >
                {linea}
              </text>
            ))}
          </g>
        )
      })}
    </svg>
  )
}
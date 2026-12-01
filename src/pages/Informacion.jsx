import { informacion } from '../data/informacion.js'
import './Paginas.css'
import './Informacion.css'

export default function Informacion() {
  return (
    <section className="pagina" aria-labelledby="titulo-informacion">
      <div className="contenedor">
        <p className="pagina-etiqueta">Arena Pepe Cisneros · Oaxaca</p>
        <h1 id="titulo-informacion">Información</h1>
        <span className="pagina-linea" aria-hidden="true"></span>
        <p className="pagina-intro">
          Lo que necesitas saber antes de asistir a una función.
        </p>

        {informacion.map((seccion) => (
          <section
            key={seccion.id}
            className="info-seccion"
            aria-labelledby={`info-${seccion.id}`}
          >
            <h2 id={`info-${seccion.id}`}>{seccion.titulo}</h2>

            <div className="info-contenido">
              {seccion.bloques.map((bloque, indice) => (
                <div key={indice} className="info-bloque">
                  {bloque.subtitulo && <h3>{bloque.subtitulo}</h3>}

                  {bloque.texto && <p className="info-texto">{bloque.texto}</p>}

                  {bloque.filas && (
                    <dl className="info-filas">
                      {bloque.filas.map((fila) => (
                        <div key={fila.etiqueta}>
                          <dt>{fila.etiqueta}</dt>
                          <dd>{fila.valor}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {bloque.items && (
                    <ul className="info-lista">
                      {bloque.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </section>
  )
}
import { recinto } from '../data/recinto.js'
import './Recinto.css'

export default function Recinto() {
  return (
    <section id="recinto" className="recinto" aria-labelledby="titulo-recinto">
      <div className="contenedor recinto-contenido">
        <img
          className="recinto-foto"
          src={recinto.foto}
          alt="Interior de la Arena Pepe Cisneros con el ring y el público"
          loading="lazy"
        />

        <div className="recinto-datos">
          <p className="recinto-etiqueta">Recinto</p>
          <h2 id="titulo-recinto">{recinto.nombre}</h2>
          <span className="recinto-linea" aria-hidden="true"></span>

          <dl className="recinto-lista">
            <div>
              <dt>Dirección</dt>
              <dd>
                {recinto.direccion}
                <br />
                {recinto.ciudad}
              </dd>
            </div>
            <div>
              <dt>Informes y ventas</dt>
              <dd>
                {recinto.telefonos.map((telefono) => (
                  <a
                    key={telefono.enlace}
                    href={telefono.enlace}
                    className="recinto-telefono"
                  >
                    {telefono.texto}
                  </a>
                ))}
              </dd>
            </div>
          </dl>

          <a
            href={recinto.mapa}
            className="recinto-enlace"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Cómo llegar a ${recinto.nombre} (se abre en una pestaña nueva)`}
          >
            Cómo llegar <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  )
}
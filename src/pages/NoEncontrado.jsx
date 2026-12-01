import { Link } from 'react-router-dom'
import './Paginas.css'

export default function NoEncontrado() {
  return (
    <section className="pagina" aria-labelledby="titulo-no-encontrado">
      <div className="contenedor">
        <p className="pagina-etiqueta">Error 404</p>
        <h1 id="titulo-no-encontrado">Página no encontrada</h1>
        <span className="pagina-linea" aria-hidden="true"></span>
        <p className="pagina-intro">
          La dirección que buscas no existe o fue movida.
        </p>
        <Link to="/" className="boton">
          Volver al inicio <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}
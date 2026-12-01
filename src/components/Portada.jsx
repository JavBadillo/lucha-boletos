import { Link } from 'react-router-dom'

export default function Portada() {
  return (
    <section className="portada" aria-labelledby="titulo-portada">
      <img
        className="portada-imagen"
        src="/images/venue/portada-arena.jpg"
        alt="Interior de la Arena Pepe Cisneros durante una función, con el ring y el público"
      />
      <div className="portada-capa" aria-hidden="true"></div>

      <div className="contenedor portada-contenido">
        <p className="portada-etiqueta">Arena Pepe Cisneros · Oaxaca</p>
        <h1 id="titulo-portada">Lucha libre en vivo</h1>
        <span className="portada-linea" aria-hidden="true"></span>
        <p className="portada-frase">
          Elige tu lugar en la arena y compra tus boletos para la próxima
          función.
        </p>
        <Link to="/cartelera" className="boton">
          Ver cartelera <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}
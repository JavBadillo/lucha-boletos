import ListaEventos from '../components/ListaEventos.jsx'
import './Paginas.css'

export default function Cartelera() {
  return (
    <section className="pagina" aria-labelledby="titulo-cartelera">
      <div className="contenedor">
        <p className="pagina-etiqueta">Arena Pepe Cisneros · Oaxaca</p>
        <h1 id="titulo-cartelera">Cartelera</h1>
        <span className="pagina-linea" aria-hidden="true"></span>
        <p className="pagina-intro">Todas las funciones de la arena.</p>

        <ListaEventos />
      </div>
    </section>
  )
}
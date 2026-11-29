const apartados = [
  'Inicio',
  'Cartelera',
  'Recinto',
  'Información',
  'Mi cuenta',
  'Carrito',
]

export default function Encabezado() {
  return (
    <header className="encabezado">
      <div className="contenedor encabezado-contenido">
        <a href="#" className="logotipo">
          Lucha<span>Boletos</span>
        </a>
        <nav aria-label="Navegación principal">
          <ul className="navegacion">
            {apartados.map((apartado) => (
              <li key={apartado}>
                <a href="#">{apartado}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
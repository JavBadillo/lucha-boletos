import { useState } from 'react'

const apartados = [
  'Inicio',
  'Cartelera',
  'Recinto',
  'Información',
  'Mi cuenta',
  'Carrito',
]

export default function Encabezado() {
  const [menuAbierto, setMenuAbierto] = useState(false)

  return (
    <header className="encabezado">
      <div className="contenedor encabezado-contenido">
        <a href="#" className="logotipo">
          Lucha<span>Boletos</span>
        </a>

        <button
          type="button"
          className="boton-menu"
          aria-expanded={menuAbierto}
          aria-controls="navegacion-principal"
          onClick={() => setMenuAbierto(!menuAbierto)}
        >
          {menuAbierto ? 'Cerrar' : 'Menú'}
        </button>

        <nav
          id="navegacion-principal"
          className={menuAbierto ? 'navegacion abierta' : 'navegacion'}
          aria-label="Navegación principal"
        >
          <ul>
            {apartados.map((apartado) => (
              <li key={apartado}>
                <a href="#" onClick={() => setMenuAbierto(false)}>
                  {apartado}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
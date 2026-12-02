import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import './Encabezado.css'

// Los apartados con ruta ya funcionan.
// Los que tienen ruta: null se conectarán más adelante.
const apartados = [
  { nombre: 'Inicio', ruta: '/' },
  { nombre: 'Cartelera', ruta: '/cartelera' },
  { nombre: 'Recinto', ruta: '/recinto' },
  { nombre: 'Información', ruta: '/informacion' },
  { nombre: 'Mi cuenta', ruta: '/mi-cuenta' },
  { nombre: 'Carrito', ruta: null },
]

export default function Encabezado() {
  const [menuAbierto, setMenuAbierto] = useState(false)

  function cerrarMenu() {
    setMenuAbierto(false)
  }

  return (
    <header className="encabezado">
      <div className="contenedor encabezado-contenido">
        <Link to="/" className="logotipo" onClick={cerrarMenu}>
          Lucha<span>Boletos</span>
        </Link>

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
              <li key={apartado.nombre}>
                {apartado.ruta ? (
                  <NavLink
                    to={apartado.ruta}
                    end={apartado.ruta === '/'}
                    onClick={cerrarMenu}
                  >
                    {apartado.nombre}
                  </NavLink>
                ) : (
                  <a
                    href="#"
                    onClick={(evento) => {
                      evento.preventDefault()
                      cerrarMenu()
                    }}
                  >
                    {apartado.nombre}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
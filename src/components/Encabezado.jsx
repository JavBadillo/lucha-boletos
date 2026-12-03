import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useCarritoActual } from '../hooks/useCarritoActual.js'
import './Encabezado.css'

// Los apartados con ruta ya funcionan.
// Si en el futuro un apartado tiene ruta: null, se muestra sin destino.
const apartados = [
  { nombre: 'Inicio', ruta: '/' },
  { nombre: 'Cartelera', ruta: '/cartelera' },
  { nombre: 'Recinto', ruta: '/recinto' },
  { nombre: 'Información', ruta: '/informacion' },
  { nombre: 'Mi cuenta', ruta: '/mi-cuenta' },
  { nombre: 'Carrito', ruta: '/carrito' },
]

function textoBoletos(cantidad) {
  return cantidad === 1 ? '1 boleto apartado' : `${cantidad} boletos apartados`
}

export default function Encabezado() {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const { boletosApartados } = useCarritoActual()
  const hayBoletos = boletosApartados > 0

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
          aria-label={
            hayBoletos && !menuAbierto
              ? `Menú, tienes ${textoBoletos(boletosApartados)}`
              : undefined
          }
          onClick={() => setMenuAbierto(!menuAbierto)}
        >
          {menuAbierto ? 'Cerrar' : 'Menú'}
          {hayBoletos && !menuAbierto && (
            <span className="punto-carrito" aria-hidden="true"></span>
          )}
        </button>

        <nav
          id="navegacion-principal"
          className={menuAbierto ? 'navegacion abierta' : 'navegacion'}
          aria-label="Navegación principal"
        >
          <ul>
            {apartados.map((apartado) => {
              const esCarrito = apartado.ruta === '/carrito'
              const conAviso = esCarrito && hayBoletos

              return (
                <li key={apartado.nombre}>
                  {apartado.ruta ? (
                    <NavLink
                      to={apartado.ruta}
                      end={apartado.ruta === '/'}
                      onClick={cerrarMenu}
                      aria-label={
                        conAviso
                          ? `${apartado.nombre}, ${textoBoletos(boletosApartados)}`
                          : undefined
                      }
                    >
                      {apartado.nombre}
                      {conAviso && (
                        <span className="aviso-carrito" aria-hidden="true">
                          {boletosApartados}
                        </span>
                      )}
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
              )
            })}
          </ul>
        </nav>
      </div>
    </header>
  )
}
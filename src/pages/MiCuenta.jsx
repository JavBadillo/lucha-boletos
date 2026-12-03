import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import { useSesion } from '../hooks/useSesion.js'
import MensajeEstado from '../components/MensajeEstado.jsx'
import './Paginas.css'
import './MiCuenta.css'

const NOMBRES_ROL = {
  customer: 'Cliente',
  box_office: 'Taquilla',
  admin: 'Administrador',
}

// Traduce los errores de Supabase a mensajes en español.
const MENSAJES_ERROR = {
  invalid_credentials: 'Correo o contraseña incorrectos.',
  user_already_exists: 'Ya existe una cuenta con ese correo. Inicia sesión.',
  email_exists: 'Ya existe una cuenta con ese correo. Inicia sesión.',
  email_not_confirmed:
    'Tu correo aún no está confirmado. Revisa tu bandeja de entrada.',
  weak_password: 'La contraseña es muy débil. Usa al menos 8 caracteres.',
  over_email_send_rate_limit:
    'Se enviaron demasiados correos. Espera un momento e intenta de nuevo.',
  over_request_rate_limit:
    'Demasiados intentos. Espera un momento e intenta de nuevo.',
  validation_failed: 'Revisa que el correo esté bien escrito.',
}

function traducirError(error) {
  console.error('Error de autenticación:', error)
  return (
    MENSAJES_ERROR[error.code] ??
    'No se pudo completar la operación. Intenta de nuevo.'
  )
}

// Solo se acepta regresar a una página de esta misma aplicación.
function rutaSegura(ruta) {
  if (typeof ruta !== 'string') return null
  if (!ruta.startsWith('/') || ruta.startsWith('//')) return null
  return ruta
}

export default function MiCuenta() {
  const { usuario, perfil, cargando } = useSesion()
  const location = useLocation()
  const volver = rutaSegura(location.state?.volver)

  // Si venías del plano o del carrito y ya iniciaste sesión, regresas allá.
  if (!cargando && usuario && volver) {
    return <Navigate to={volver} replace />
  }

  let contenido
  if (cargando) {
    contenido = <MensajeEstado>Cargando tu cuenta…</MensajeEstado>
  } else if (usuario) {
    contenido = <PanelCuenta usuario={usuario} perfil={perfil} />
  } else {
    contenido = (
      <>
        {volver && (
          <MensajeEstado>
            Inicia sesión o crea una cuenta para apartar tus boletos. Tu
            selección está guardada.
          </MensajeEstado>
        )}
        <FormularioAcceso />
      </>
    )
  }

  return (
    <section className="pagina" aria-labelledby="titulo-cuenta">
      <div className="contenedor">
        <p className="pagina-etiqueta">LuchaBoletos</p>
        <h1 id="titulo-cuenta">Mi cuenta</h1>
        <span className="pagina-linea" aria-hidden="true"></span>
        {contenido}
      </div>
    </section>
  )
}

// Lo que ve una persona con sesión iniciada.
function PanelCuenta({ usuario, perfil }) {
  const [saliendo, setSaliendo] = useState(false)

  async function cerrarSesion() {
    setSaliendo(true)
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error('Error al cerrar sesión:', error)
      setSaliendo(false)
    }
  }

  return (
    <div className="cuenta-panel">
      <p className="pagina-intro">
        Hola{perfil?.full_name ? `, ${perfil.full_name}` : ''}. Aquí verás tus
        pedidos y boletos cuando la compra en línea esté activa.
      </p>

      <dl className="cuenta-datos">
        <div>
          <dt>Correo</dt>
          <dd>{usuario.email}</dd>
        </div>
        <div>
          <dt>Nombre</dt>
          <dd>{perfil?.full_name || 'Sin nombre'}</dd>
        </div>
        <div>
          <dt>Tipo de cuenta</dt>
          <dd>{perfil ? NOMBRES_ROL[perfil.role] : 'No disponible'}</dd>
        </div>
      </dl>

      <button
        type="button"
        className="boton-secundario"
        onClick={cerrarSesion}
        disabled={saliendo}
      >
        {saliendo ? 'Cerrando sesión…' : 'Cerrar sesión'}
      </button>
    </div>
  )
}

// Lo que ve una persona sin sesión: entrar o crear cuenta.
function FormularioAcceso() {
  const [modo, setModo] = useState('entrar')
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  const esRegistro = modo === 'registro'

  function cambiarModo(nuevoModo) {
    setModo(nuevoModo)
    setError('')
    setAviso('')
  }

  async function enviar(evento) {
    evento.preventDefault()
    setEnviando(true)
    setError('')
    setAviso('')

    if (esRegistro) {
      const { data, error } = await supabase.auth.signUp({
        email: correo.trim(),
        password: contrasena,
        options: { data: { full_name: nombre.trim() } },
      })
      if (error) {
        setError(traducirError(error))
      } else if (!data.session) {
        setAviso(
          'Te enviamos un correo para confirmar tu cuenta. Ábrelo y después inicia sesión.',
        )
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: correo.trim(),
        password: contrasena,
      })
      if (error) setError(traducirError(error))
    }

    setEnviando(false)
  }

  return (
    <div className="acceso">
      <div className="acceso-modos" role="group" aria-label="Elige una opción">
        <button
          type="button"
          className={esRegistro ? 'acceso-modo' : 'acceso-modo activo'}
          aria-pressed={!esRegistro}
          onClick={() => cambiarModo('entrar')}
        >
          Iniciar sesión
        </button>
        <button
          type="button"
          className={esRegistro ? 'acceso-modo activo' : 'acceso-modo'}
          aria-pressed={esRegistro}
          onClick={() => cambiarModo('registro')}
        >
          Crear cuenta
        </button>
      </div>

      <form className="acceso-formulario" onSubmit={enviar}>
        {esRegistro && (
          <div className="campo">
            <label htmlFor="campo-nombre">Nombre</label>
            <input
              id="campo-nombre"
              type="text"
              autoComplete="name"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
          </div>
        )}

        <div className="campo">
          <label htmlFor="campo-correo">Correo electrónico</label>
          <input
            id="campo-correo"
            type="email"
            autoComplete="email"
            required
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
          />
        </div>

        <div className="campo">
          <label htmlFor="campo-contrasena">Contraseña</label>
          <input
            id="campo-contrasena"
            type="password"
            autoComplete={esRegistro ? 'new-password' : 'current-password'}
            required
            minLength={esRegistro ? 8 : undefined}
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
          />
          {esRegistro && <p className="campo-ayuda">Al menos 8 caracteres.</p>}
        </div>

        {error && <MensajeEstado tipo="error">{error}</MensajeEstado>}
        {aviso && <MensajeEstado>{aviso}</MensajeEstado>}

        <button type="submit" className="boton" disabled={enviando}>
          {enviando
            ? 'Un momento…'
            : esRegistro
              ? 'Crear cuenta'
              : 'Iniciar sesión'}
          {!enviando && <span aria-hidden="true">→</span>}
        </button>
      </form>
    </div>
  )
}
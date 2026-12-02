import './MensajeEstado.css'

export default function MensajeEstado({ tipo = 'info', children }) {
  const esError = tipo === 'error'

  return (
    <p
      className={esError ? 'mensaje-estado mensaje-estado-error' : 'mensaje-estado'}
      role={esError ? 'alert' : 'status'}
    >
      {children}
    </p>
  )
}
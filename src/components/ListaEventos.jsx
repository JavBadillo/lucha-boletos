import { useEventos } from '../hooks/useEventos.js'
import TarjetaEvento from './TarjetaEvento.jsx'
import MensajeEstado from './MensajeEstado.jsx'
import './ProximosEventos.css'

export default function ListaEventos() {
  const { eventos, cargando, error } = useEventos()

  if (cargando) {
    return <MensajeEstado>Cargando funciones…</MensajeEstado>
  }

  if (error) {
    return (
      <MensajeEstado tipo="error">
        No se pudieron cargar las funciones. Revisa tu conexión a internet y
        vuelve a intentarlo.
      </MensajeEstado>
    )
  }

  if (eventos.length === 0) {
    return <MensajeEstado>Por ahora no hay funciones publicadas.</MensajeEstado>
  }

  return (
    <div className="rejilla-eventos">
      {eventos.map((evento) => (
        <TarjetaEvento key={evento.id} evento={evento} />
      ))}
    </div>
  )
}
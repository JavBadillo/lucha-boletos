import { useContext } from 'react'
import { SesionContexto } from '../context/sesionContexto.js'

export function useSesion() {
  const valor = useContext(SesionContexto)

  if (!valor) {
    throw new Error('useSesion debe usarse dentro de <SesionProvider>.')
  }

  return valor
}
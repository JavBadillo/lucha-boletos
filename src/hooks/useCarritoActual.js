import { useContext } from 'react'
import { CarritoContexto } from '../context/carritoContexto.js'

export function useCarritoActual() {
  const valor = useContext(CarritoContexto)

  if (!valor) {
    throw new Error('useCarritoActual debe usarse dentro de <CarritoProvider>.')
  }

  return valor
}
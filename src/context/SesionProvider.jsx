import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import { SesionContexto } from './sesionContexto.js'

export default function SesionProvider({ children }) {
  const [sesion, setSesion] = useState(null)
  const [cargandoSesion, setCargandoSesion] = useState(true)
  const [perfil, setPerfil] = useState({ userId: null, datos: null })

  // 1) Saber si hay una sesión abierta y escuchar cuando cambia.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSesion(data.session)
      setCargandoSesion(false)
    })

    const { data } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => {
      setSesion(nuevaSesion)
      setCargandoSesion(false)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  const usuario = sesion?.user ?? null
  const userId = usuario?.id ?? null

  // 2) Cuando hay un usuario, cargar su perfil (nombre y rol).
  useEffect(() => {
    if (!userId) return

    let activo = true

    supabase
      .from('profiles')
      .select('full_name, role')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) console.error('Error al cargar el perfil:', error)
        if (activo) setPerfil({ userId, datos: data ?? null })
      })

    return () => {
      activo = false
    }
  }, [userId])

  // El perfil guardado solo cuenta si es del usuario actual.
  const perfilActual = perfil.userId === userId ? perfil.datos : null
  const cargandoPerfil = Boolean(userId) && perfil.userId !== userId

  const valor = {
    sesion,
    usuario,
    perfil: perfilActual,
    cargando: cargandoSesion || cargandoPerfil,
  }

  return (
    <SesionContexto.Provider value={valor}>{children}</SesionContexto.Provider>
  )
}
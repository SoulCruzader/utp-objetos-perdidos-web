import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { requireSupabase, supabase } from '../services/supabase.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(null)
  const [cargando, setCargando] = useState(Boolean(supabase))

  useEffect(() => {
    if (!supabase) return undefined
    let vigente = true
    requireSupabase()
      .auth.getSession()
      .then(({ data }) => {
        if (vigente) setSesion(data.session)
      })
      .finally(() => {
        if (vigente) setCargando(false)
      })
    const { data } = requireSupabase().auth.onAuthStateChange((_evento, nuevaSesion) => {
      setSesion(nuevaSesion)
      setCargando(false)
    })
    return () => {
      vigente = false
      data.subscription.unsubscribe()
    }
  }, [])

  const valor = useMemo(
    () => ({ sesion, usuario: sesion?.user ?? null, cargando }),
    [sesion, cargando],
  )

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}

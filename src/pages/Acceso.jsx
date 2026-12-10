import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { registrarUsuario } from '../services/registro.js'
import { requireSupabase } from '../services/supabase.js'

export default function Acceso() {
  const { usuario } = useAuth()
  const navegar = useNavigate()
  const [modo, setModo] = useState('ingresar')
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  if (usuario) {
    return (
      <section className="page-section narrow-section">
        <h1>Ya iniciaste sesión</h1>
        <p>Tu cuenta es {usuario.email}. Ya puedes reportar objetos y enviar solicitudes.</p>
        <Link className="button-link" to="/reportar">Reportar un objeto</Link>
      </section>
    )
  }

  async function enviarFormulario(evento) {
    evento.preventDefault()
    setError('')
    setMensaje('')
    setEnviando(true)
    try {
      const cliente = requireSupabase()
      if (modo === 'registro') {
        const validacion = registrarUsuario({ correo, contrasena })
        if (!validacion.ok) throw new Error(validacion.error)
        const { error: authError } = await cliente.auth.signUp({
          email: validacion.usuario.correo,
          password: contrasena,
        })
        if (authError) throw authError
        setMensaje('Revisa tu correo institucional para confirmar la cuenta y luego inicia sesión.')
      } else {
        const { error: authError } = await cliente.auth.signInWithPassword({
          email: correo.trim().toLowerCase(),
          password: contrasena,
        })
        if (authError) throw authError
        navegar('/reportar')
      }
    } catch (fallo) {
      setError(fallo.message || 'No se pudo completar la operación.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="page-section narrow-section">
      <h1>{modo === 'registro' ? 'Crear cuenta UTP' : 'Iniciar sesión'}</h1>
      <p>Usa tu correo institucional para reportar objetos y solicitar una devolución.</p>
      <form className="form-grid" onSubmit={enviarFormulario}>
        <label htmlFor="correo">Correo institucional</label>
        <input id="correo" type="email" autoComplete="email" required value={correo} onChange={(evento) => setCorreo(evento.target.value)} placeholder="nombre@utp.edu.pe" />
        <label htmlFor="contrasena">Contraseña</label>
        <input id="contrasena" type="password" autoComplete={modo === 'registro' ? 'new-password' : 'current-password'} minLength={8} required value={contrasena} onChange={(evento) => setContrasena(evento.target.value)} />
        {error && <p className="status-message error-message" role="alert">{error}</p>}
        {mensaje && <p className="status-message success-message" role="status">{mensaje}</p>}
        <button type="submit" disabled={enviando}>
          {enviando ? 'Procesando…' : modo === 'registro' ? 'Crear cuenta' : 'Iniciar sesión'}
        </button>
      </form>
      <p className="form-switch">
        {modo === 'registro' ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}{' '}
        <button className="text-button" type="button" onClick={() => { setModo(modo === 'registro' ? 'ingresar' : 'registro'); setError(''); setMensaje('') }}>
          {modo === 'registro' ? 'Inicia sesión' : 'Regístrate'}
        </button>
      </p>
    </section>
  )
}

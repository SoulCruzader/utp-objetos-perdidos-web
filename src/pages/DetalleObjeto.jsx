import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { obtenerReporte, solicitarDevolucion } from '../services/reportes.js'
import { supabase } from '../services/supabase.js'

export default function DetalleObjeto() {
  const { id } = useParams()
  const location = useLocation()
  const { usuario } = useAuth()
  const [reporte, setReporte] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    let vigente = true
    if (!supabase) {
      setError('Supabase aún no está configurado.')
      setCargando(false)
      return undefined
    }
    obtenerReporte(id)
      .then((dato) => { if (vigente) setReporte(dato) })
      .catch((fallo) => { if (vigente) setError(fallo.message || 'No se pudo cargar el reporte.') })
      .finally(() => { if (vigente) setCargando(false) })
    return () => { vigente = false }
  }, [id])

  async function solicitar(evento) {
    evento.preventDefault()
    setError('')
    setEnviando(true)
    try {
      await solicitarDevolucion({ reporteId: id, usuarioId: usuario.id, mensaje })
      setMensaje('Tu solicitud fue enviada. El equipo de la universidad coordinará la devolución.')
      setError('')
      setMensaje('Solicitud enviada correctamente.')
    } catch (fallo) {
      setError(fallo.message || 'No se pudo enviar la solicitud.')
    } finally {
      setEnviando(false)
    }
  }

  if (cargando) return <section className="page-section"><p role="status">Cargando detalle…</p></section>
  if (error && !reporte) return <section className="page-section"><h1>No se pudo abrir el reporte</h1><p className="status-message error-message">{error}</p><Link to="/objetos">Volver a buscar</Link></section>
  if (!reporte) return <section className="page-section"><h1>Reporte no encontrado</h1><Link to="/objetos">Volver a buscar</Link></section>

  return (
    <section className="page-section detail-layout">
      <div>
        <Link to="/objetos">← Volver a buscar</Link>
        {location.state?.notificacion && <p className="status-message success-message" role="status">{location.state.notificacion}</p>}
        {reporte.foto_url && <img className="detail-image" src={reporte.foto_url} alt={`Foto del objeto: ${reporte.categoria}`} />}
      </div>
      <div>
        <span className={`tag ${reporte.tipo === 'perdido' ? 'tag-lost' : 'tag-found'}`}>{reporte.tipo}</span>
        <h1>{reporte.categoria}</h1>
        <p>{reporte.descripcion}</p>
        <dl className="detail-list"><dt>Fecha</dt><dd>{reporte.fecha}</dd><dt>Lugar</dt><dd>{reporte.lugar}</dd>{reporte.lugar_entrega && <><dt>Lugar de entrega</dt><dd>{reporte.lugar_entrega}</dd></>}</dl>
        {reporte.tipo === 'encontrado' && reporte.usuario_id !== usuario?.id && (
          usuario ? (
            <form className="form-grid claim-form" onSubmit={solicitar}>
              <label htmlFor="mensaje-reclamo">Solicitar devolución</label>
              <textarea id="mensaje-reclamo" required minLength={10} maxLength={500} rows={3} value={mensaje} onChange={(evento) => setMensaje(evento.target.value)} placeholder="Describe una característica que permita verificar que te pertenece." />
              {error && <p className="status-message error-message" role="alert">{error}</p>}
              {mensaje === 'Solicitud enviada correctamente.' && <p className="status-message success-message" role="status">{mensaje}</p>}
              <button type="submit" disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar solicitud'}</button>
            </form>
          ) : <p><Link to="/acceso">Inicia sesión</Link> para solicitar la devolución.</p>
        )}
      </div>
    </section>
  )
}

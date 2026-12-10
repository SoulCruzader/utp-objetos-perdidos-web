import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { crearReporte } from '../services/reportes.js'
import { supabase } from '../services/supabase.js'

const CATEGORIAS = ['Accesorios', 'Documentos', 'Electrónica', 'Ropa', 'Otros']
const fechaHoy = new Date().toISOString().slice(0, 10)

export default function ReportarObjeto() {
  const { usuario } = useAuth()
  const navegar = useNavigate()
  const [formulario, setFormulario] = useState({ tipo: 'encontrado', descripcion: '', categoria: '', fecha: fechaHoy, lugar: '', lugar_entrega: '' })
  const [imagen, setImagen] = useState(null)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  if (!supabase) {
    return <section className="page-section"><h1>Reportar un objeto</h1><p className="status-message error-message">Supabase aún no está configurado. Revisa las variables de entorno antes de publicar reportes.</p></section>
  }
  if (!usuario) {
    return (
      <section className="page-section narrow-section">
        <h1>Inicia sesión para reportar</h1>
        <p>Los reportes deben estar vinculados a una cuenta institucional verificada.</p>
        <Link className="button-link" to="/acceso">Iniciar sesión o crear cuenta</Link>
      </section>
    )
  }

  function actualizar(campo, valor) {
    setFormulario((actual) => ({ ...actual, [campo]: valor }))
  }

  async function enviar(evento) {
    evento.preventDefault()
    setError('')
    setEnviando(true)
    try {
      const reporte = await crearReporte({ reporte: formulario, imagen, usuarioId: usuario.id })
      navegar(`/objetos/${reporte.id}`, { state: { notificacion: 'Tu reporte fue publicado.' } })
    } catch (fallo) {
      setError(fallo.message || 'No se pudo publicar el reporte. Inténtalo nuevamente.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="page-section">
      <h1>Reportar un objeto</h1>
      <p>Describe el objeto con precisión. No publiques números de teléfono, documentos ni otra información sensible.</p>
      <form className="form-grid two-column-form" onSubmit={enviar}>
        <label htmlFor="tipo">¿Qué ocurrió?</label>
        <select id="tipo" required value={formulario.tipo} onChange={(evento) => actualizar('tipo', evento.target.value)}><option value="encontrado">Encontré un objeto</option><option value="perdido">Perdí un objeto</option></select>
        <label htmlFor="categoria">Categoría</label>
        <select id="categoria" required value={formulario.categoria} onChange={(evento) => actualizar('categoria', evento.target.value)}><option value="">Selecciona una categoría</option>{CATEGORIAS.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        <label htmlFor="descripcion">Descripción</label>
        <textarea id="descripcion" required minLength={10} maxLength={1000} rows={4} value={formulario.descripcion} onChange={(evento) => actualizar('descripcion', evento.target.value)} placeholder="Color, marca y características que permitan identificarlo" />
        <label htmlFor="fecha">Fecha</label>
        <input id="fecha" type="date" required max={fechaHoy} value={formulario.fecha} onChange={(evento) => actualizar('fecha', evento.target.value)} />
        <label htmlFor="lugar">Lugar donde se perdió o encontró</label>
        <input id="lugar" required maxLength={160} value={formulario.lugar} onChange={(evento) => actualizar('lugar', evento.target.value)} placeholder="Sede, edificio o ambiente" />
        <label htmlFor="lugar-entrega">Lugar de entrega (si ya está contigo)</label>
        <input id="lugar-entrega" maxLength={160} value={formulario.lugar_entrega} onChange={(evento) => actualizar('lugar_entrega', evento.target.value)} placeholder="Opcional" />
        <label htmlFor="foto">Foto (JPG, PNG o WebP; máximo 5 MB)</label>
        <input id="foto" type="file" accept="image/jpeg,image/png,image/webp" onChange={(evento) => setImagen(evento.target.files?.[0] ?? null)} />
        {error && <p className="status-message error-message" role="alert">{error}</p>}
        <button type="submit" disabled={enviando}>{enviando ? 'Publicando…' : 'Publicar reporte'}</button>
      </form>
    </section>
  )
}

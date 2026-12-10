import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { listarReportes } from '../services/reportes.js'
import { supabase } from '../services/supabase.js'

const CATEGORIAS = ['Accesorios', 'Documentos', 'Electrónica', 'Ropa', 'Otros']

export default function BuscarObjetos() {
  const [reportes, setReportes] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [tipo, setTipo] = useState('')
  const [categoria, setCategoria] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let vigente = true
    if (!supabase) {
      setError('El servicio aún no está configurado. Agrega las variables de Supabase para habilitar la búsqueda.')
      setCargando(false)
      return undefined
    }
    listarReportes({ tipo, categoria })
      .then((datos) => { if (vigente) setReportes(datos) })
      .catch((fallo) => { if (vigente) setError(fallo.message || 'No se pudieron cargar los reportes.') })
      .finally(() => { if (vigente) setCargando(false) })
    return () => { vigente = false }
  }, [tipo, categoria])

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLocaleLowerCase('es')
    return reportes.filter((reporte) => {
      const coincideTexto = !texto || [reporte.descripcion, reporte.categoria, reporte.lugar]
        .some((valor) => valor?.toLocaleLowerCase('es').includes(texto))
      return coincideTexto && (!reporte.estado || reporte.estado === 'activo')
    })
  }, [busqueda, reportes])

  return (
    <section className="page-section">
      <h1>Buscar objetos</h1>
      <p>Explora reportes recientes y filtra por tipo, categoría o palabras clave.</p>
      <div className="filter-grid" aria-label="Filtros de búsqueda">
        <label htmlFor="buscar-texto">Palabra clave</label>
        <input id="buscar-texto" type="search" value={busqueda} onChange={(evento) => setBusqueda(evento.target.value)} placeholder="Ej. mochila, biblioteca…" />
        <label htmlFor="buscar-tipo">Tipo de reporte</label>
        <select id="buscar-tipo" value={tipo} onChange={(evento) => setTipo(evento.target.value)}>
          <option value="">Todos</option><option value="perdido">Perdido</option><option value="encontrado">Encontrado</option>
        </select>
        <label htmlFor="buscar-categoria">Categoría</label>
        <select id="buscar-categoria" value={categoria} onChange={(evento) => setCategoria(evento.target.value)}>
          <option value="">Todas</option>{CATEGORIAS.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      {cargando && <p role="status">Cargando reportes…</p>}
      {error && <p className="status-message error-message" role="alert">{error}</p>}
      {!cargando && !error && visibles.length === 0 && <p className="empty-state">No encontramos reportes con esos filtros. Prueba otra búsqueda o reporta un objeto.</p>}
      <div className="report-grid">
        {visibles.map((reporte) => (
          <article className="report-card" key={reporte.id}>
            {reporte.foto_url && <img src={reporte.foto_url} alt={`Foto de ${reporte.categoria}`} loading="lazy" />}
            <div className="report-card-content">
              <span className={`tag ${reporte.tipo === 'perdido' ? 'tag-lost' : 'tag-found'}`}>{reporte.tipo}</span>
              <h2>{reporte.categoria}</h2>
              <p>{reporte.descripcion}</p>
              <p className="muted">{reporte.lugar} · {reporte.fecha}</p>
              <Link className="button-link" to={`/objetos/${reporte.id}`}>Ver detalles</Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

import { requireSupabase } from './supabase.js'

const TABLA_REPORTES = 'reportes_objetos'
const BUCKET_IMAGENES = 'reportes-objetos'
const CAMPOS_REPORTE =
  'id,tipo,descripcion,categoria,fecha,lugar,foto_url,lugar_entrega,usuario_id,creado_en,estado'
const TAMANO_MAXIMO_IMAGEN = 5 * 1024 * 1024
const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp']

export async function listarReportes({ tipo, categoria } = {}) {
  let consulta = requireSupabase()
    .from(TABLA_REPORTES)
    .select(CAMPOS_REPORTE)
    .order('creado_en', { ascending: false })
    .limit(100)

  if (tipo) consulta = consulta.eq('tipo', tipo)
  if (categoria) consulta = consulta.eq('categoria', categoria)

  const { data, error } = await consulta
  if (error) throw error
  return data ?? []
}

export async function obtenerReporte(id) {
  const { data, error } = await requireSupabase()
    .from(TABLA_REPORTES)
    .select(CAMPOS_REPORTE)
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  return data
}

async function subirImagen(imagen, usuarioId) {
  if (!imagen) return null
  if (!TIPOS_IMAGEN.includes(imagen.type)) {
    throw new Error('La imagen debe ser JPG, PNG o WebP.')
  }
  if (imagen.size > TAMANO_MAXIMO_IMAGEN) {
    throw new Error('La imagen no puede superar los 5 MB.')
  }

  const extension = imagen.name.split('.').pop()?.toLowerCase() || 'jpg'
  const ruta = `${usuarioId}/${crypto.randomUUID()}.${extension}`
  const cliente = requireSupabase()
  const { error } = await cliente.storage.from(BUCKET_IMAGENES).upload(ruta, imagen, {
    contentType: imagen.type,
    upsert: false,
  })
  if (error) throw error

  return cliente.storage.from(BUCKET_IMAGENES).getPublicUrl(ruta).data.publicUrl
}

export async function crearReporte({ reporte, imagen, usuarioId }) {
  const fotoUrl = await subirImagen(imagen, usuarioId)
  const nuevoReporte = {
    ...reporte,
    foto_url: fotoUrl,
    usuario_id: usuarioId,
    estado: 'activo',
  }
  const { data, error } = await requireSupabase()
    .from(TABLA_REPORTES)
    .insert(nuevoReporte)
    .select(CAMPOS_REPORTE)
    .single()

  if (error) {
    if (fotoUrl) {
      const ruta = new URL(fotoUrl).pathname.split(`/${BUCKET_IMAGENES}/`).pop()
      if (ruta) await requireSupabase().storage.from(BUCKET_IMAGENES).remove([ruta])
    }
    throw error
  }
  return data
}

export async function solicitarDevolucion({ reporteId, usuarioId, mensaje }) {
  const { error } = await requireSupabase().from('solicitudes_reclamo').insert({
    reporte_id: reporteId,
    usuario_id: usuarioId,
    mensaje: mensaje.trim(),
  })
  if (error) throw error
}

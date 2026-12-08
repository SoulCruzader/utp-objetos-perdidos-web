// Módulo: validación de correo electrónico (registro de usuarios)
// Versión 2.0.0: CAMBIO INCOMPATIBLE. Ahora devuelve un objeto con el motivo
// del rechazo en lugar de un booleano, para mostrar mensajes específicos.

const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const MOTIVOS = Object.freeze({
  VACIO: 'VACIO',
  FORMATO: 'FORMATO',
  DOMINIO_EXTERNO: 'DOMINIO_EXTERNO',
})

function rechazar(motivo, mensaje) {
  return { valido: false, motivo, mensaje }
}

/**
 * Valida un correo electrónico y explica el motivo cuando no es válido.
 * @param {unknown} correo Texto ingresado por la persona usuaria.
 * @param {{ dominioPermitido?: string }} [opciones] Dominio exacto exigido (ej.: 'utp.edu.pe').
 * @returns {{ valido: boolean, motivo: string | null, mensaje: string }}
 */
export function validarCorreo(correo, { dominioPermitido } = {}) {
  if (typeof correo !== 'string' || correo.trim() === '') {
    return rechazar(MOTIVOS.VACIO, 'Ingresa tu correo electrónico.')
  }
  const texto = correo.trim().toLowerCase()
  if (!FORMATO_CORREO.test(texto)) {
    return rechazar(MOTIVOS.FORMATO, 'El formato del correo no es válido.')
  }
  if (dominioPermitido !== undefined && texto.split('@')[1] !== dominioPermitido.toLowerCase()) {
    return rechazar(MOTIVOS.DOMINIO_EXTERNO, `Usa tu correo institucional (@${dominioPermitido}).`)
  }
  return { valido: true, motivo: null, mensaje: '' }
}

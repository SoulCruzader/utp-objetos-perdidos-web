// Módulo: validación de correo electrónico (registro de usuarios)
// Versión 1.1.0: agrega el parámetro opcional `dominioPermitido`.
// Sin ese parámetro el comportamiento es idéntico al de la versión 1.0.0.

const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Indica si el texto recibido es un correo electrónico válido.
 * @param {unknown} correo Texto ingresado por la persona usuaria.
 * @param {{ dominioPermitido?: string }} [opciones] Dominio exacto exigido (ej.: 'utp.edu.pe').
 * @returns {boolean} true si el correo es válido y pertenece al dominio exigido (si se indicó).
 */
export function validarCorreo(correo, { dominioPermitido } = {}) {
  if (typeof correo !== 'string') return false
  const texto = correo.trim().toLowerCase()
  if (texto === '') return false
  if (!FORMATO_CORREO.test(texto)) return false
  if (dominioPermitido === undefined) return true
  return texto.split('@')[1] === dominioPermitido.toLowerCase()
}

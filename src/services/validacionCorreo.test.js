import { describe, expect, it } from 'vitest'
import { MOTIVOS, validarCorreo } from './validacionCorreo.js'

describe('validarCorreo (v2.0.0)', () => {
  it('devuelve valido=true para un correo con formato válido', () => {
    expect(validarCorreo('ana@gmail.com')).toEqual({ valido: true, motivo: null, mensaje: '' })
  })

  it('ignora los espacios y las mayúsculas', () => {
    expect(validarCorreo('  ANA@UTP.EDU.PE  ').valido).toBe(true)
  })

  it('explica el rechazo de un texto vacío o que no es texto', () => {
    expect(validarCorreo('   ').motivo).toBe(MOTIVOS.VACIO)
    expect(validarCorreo(undefined).motivo).toBe(MOTIVOS.VACIO)
    expect(validarCorreo(42).motivo).toBe(MOTIVOS.VACIO)
  })

  it('explica el rechazo de un formato inválido', () => {
    const resultado = validarCorreo('ana.utp.edu.pe')
    expect(resultado.valido).toBe(false)
    expect(resultado.motivo).toBe(MOTIVOS.FORMATO)
    expect(resultado.mensaje).toMatch(/formato/)
  })

  describe('con dominioPermitido', () => {
    const opciones = { dominioPermitido: 'utp.edu.pe' }

    it('acepta el dominio institucional', () => {
      expect(validarCorreo('ana@utp.edu.pe', opciones).valido).toBe(true)
    })

    it('rechaza otro dominio indicando el dominio esperado', () => {
      const resultado = validarCorreo('ana@gmail.com', opciones)
      expect(resultado.valido).toBe(false)
      expect(resultado.motivo).toBe(MOTIVOS.DOMINIO_EXTERNO)
      expect(resultado.mensaje).toContain('@utp.edu.pe')
    })

    it('rechaza dominios parecidos al institucional', () => {
      expect(validarCorreo('ana@miutp.edu.pe', opciones).valido).toBe(false)
      expect(validarCorreo('ana@utp.edu.pe.ejemplo.com', opciones).valido).toBe(false)
    })
  })
})

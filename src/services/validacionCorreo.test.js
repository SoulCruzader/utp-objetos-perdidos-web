import { describe, expect, it } from 'vitest'
import { validarCorreo } from './validacionCorreo.js'

describe('validarCorreo (v1.0.0)', () => {
  it('acepta un correo con formato válido', () => {
    expect(validarCorreo('ana@utp.edu.pe')).toBe(true)
  })

  it('acepta correos de cualquier dominio', () => {
    expect(validarCorreo('ana@gmail.com')).toBe(true)
  })

  it('ignora los espacios al inicio y al final', () => {
    expect(validarCorreo('  ana@utp.edu.pe  ')).toBe(true)
  })

  it('rechaza un texto vacío o con solo espacios', () => {
    expect(validarCorreo('')).toBe(false)
    expect(validarCorreo('   ')).toBe(false)
  })

  it('rechaza un correo sin arroba', () => {
    expect(validarCorreo('ana.utp.edu.pe')).toBe(false)
  })

  it('rechaza un correo sin dominio', () => {
    expect(validarCorreo('ana@')).toBe(false)
  })

  it('rechaza valores que no son texto', () => {
    expect(validarCorreo(undefined)).toBe(false)
    expect(validarCorreo(null)).toBe(false)
    expect(validarCorreo(42)).toBe(false)
  })
})

describe('validarCorreo con dominioPermitido (v1.1.0)', () => {
  const opciones = { dominioPermitido: 'utp.edu.pe' }

  it('acepta un correo del dominio institucional', () => {
    expect(validarCorreo('ana@utp.edu.pe', opciones)).toBe(true)
  })

  it('rechaza un correo de otro dominio', () => {
    expect(validarCorreo('ana@gmail.com', opciones)).toBe(false)
  })

  it('no distingue mayúsculas de minúsculas en el dominio', () => {
    expect(validarCorreo('ANA@UTP.EDU.PE', opciones)).toBe(true)
  })

  it('rechaza dominios parecidos al institucional', () => {
    expect(validarCorreo('ana@utp.edu.pe.ejemplo.com', opciones)).toBe(false)
    expect(validarCorreo('ana@miutp.edu.pe', opciones)).toBe(false)
  })

  it('sigue rechazando formatos inválidos aunque el dominio coincida', () => {
    expect(validarCorreo('@utp.edu.pe', opciones)).toBe(false)
  })
})

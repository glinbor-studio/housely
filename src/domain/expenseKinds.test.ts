import { describe, expect, it } from 'vitest'
import { expenseKind } from './expenseKinds'

describe('expenseKind', () => {
  it('recognizes the shopping by its name, in English and in Spanish', () => {
    expect(['Compra del súper', 'Mercadona', 'Groceries', 'Supermarket'].map(expenseKind)).toEqual(
      Array(4).fill('shopping'),
    )
  })

  it('recognizes the bills of light, water and gas', () => {
    expect(
      ['Luz de octubre', 'Factura del agua', 'Gas', 'Electricity bill'].map(expenseKind),
    ).toEqual(Array(4).fill('utilities'))
  })

  it('recognizes the internet', () => {
    expect(['Internet', 'Fibra', 'WiFi de casa'].map(expenseKind)).toEqual(
      Array(3).fill('internet'),
    )
  })

  it('does not care about accents or case, and leaves the rest as other', () => {
    expect(expenseKind('COMPRA DEL SÚPER')).toBe('shopping')
    expect(expenseKind('Cena de Navidad')).toBe('other')
    expect(expenseKind('')).toBe('other')
  })
})

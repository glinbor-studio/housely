// @vitest-environment jsdom
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ExpenseIcon } from './ExpenseIcon'

const iconOf = (title: string, payment = false) => {
  const { container } = render(<ExpenseIcon title={title} payment={payment} />)
  return container.querySelector('svg')?.getAttribute('data-icon')
}

describe('ExpenseIcon', () => {
  it('draws the kind of the expense, guessed from its title', () => {
    expect(iconOf('Compra del súper')).toBe('cart')
    expect(iconOf('Luz de octubre')).toBe('bolt')
    expect(iconOf('Fibra')).toBe('wifi')
    expect(iconOf('Cena de Navidad')).toBe('receipt')
  })

  it('draws a payment between two people as two arrows, whatever its title', () => {
    expect(iconOf('Payment', true)).toBe('transfer')
  })

  it('is decoration only: the title next to it already says it', () => {
    const { container } = render(<ExpenseIcon title="Internet" />)
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  })
})

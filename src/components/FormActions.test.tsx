// @vitest-environment jsdom
import { Button } from '@mui/material'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FormActions } from './FormActions'

describe('FormActions', () => {
  it('puts the way back first and lets the main button take the rest of the row', async () => {
    const onBack = vi.fn()
    render(
      <FormActions backLabel="Back" onBack={onBack}>
        <Button variant="contained">Next</Button>
      </FormActions>,
    )
    const buttons = screen.getAllByRole('button')
    expect(buttons.map((button) => button.textContent)).toEqual(['Back', 'Next'])
    expect(getComputedStyle(buttons[1]).flexGrow).toBe('1')
    await userEvent.click(buttons[0])
    expect(onBack).toHaveBeenCalledTimes(1)
  })
})

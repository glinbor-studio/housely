// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FlatHeader } from './FlatHeader'

const renderHeader = (props: Partial<Parameters<typeof FlatHeader>[0]> = {}) =>
  render(
    <FlatHeader
      flatId="flat-1"
      name="Piso Calle Mayor"
      isOwner
      savedFlats={[
        { flatId: 'flat-1', name: 'Piso Calle Mayor' },
        { flatId: 'flat-2', name: 'Casa de la playa' },
      ]}
      renameBusy={false}
      renameError={null}
      onRename={vi.fn().mockResolvedValue(true)}
      onSwitchFlat={vi.fn()}
      onChangeFlat={vi.fn()}
      onOpenSwitcher={vi.fn()}
      {...props}
    />,
  )

describe('FlatHeader', () => {
  it('shows the name of the home as the main heading', () => {
    renderHeader()
    expect(screen.getByRole('heading', { level: 1, name: 'Piso Calle Mayor' })).toBeTruthy()
  })

  it('explains in words why an empty name cannot be saved, not with the code of the error', async () => {
    const onRename = vi.fn().mockResolvedValue(true)
    renderHeader({ onRename })
    await userEvent.click(screen.getByRole('button', { name: /rename home/i }))
    await userEvent.clear(screen.getByLabelText(/home name/i))
    await userEvent.click(screen.getByRole('button', { name: /save/i }))
    expect(screen.getByText('Give the home a name.')).toBeTruthy()
    expect(screen.queryByText('flat-name-required')).toBeNull()
    expect(onRename).not.toHaveBeenCalled()
  })

  it('saves a valid name and goes back to the heading', async () => {
    const onRename = vi.fn().mockResolvedValue(true)
    renderHeader({ onRename })
    await userEvent.click(screen.getByRole('button', { name: /rename home/i }))
    const field = screen.getByLabelText(/home name/i)
    await userEvent.clear(field)
    await userEvent.type(field, 'Piso nuevo')
    await userEvent.click(screen.getByRole('button', { name: /save/i }))
    expect(onRename).toHaveBeenCalledWith('Piso nuevo')
    expect(screen.queryByLabelText(/home name/i)).toBeNull()
  })

  it('does not offer renaming to a member who is not the owner', () => {
    renderHeader({ isOwner: false })
    expect(screen.queryByRole('button', { name: /rename home/i })).toBeNull()
  })

  it('switches to another saved home from the menu', async () => {
    const onSwitchFlat = vi.fn()
    renderHeader({ onSwitchFlat })
    await userEvent.click(screen.getByRole('button', { name: /show my homes/i }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Casa de la playa' }))
    expect(onSwitchFlat).toHaveBeenCalledWith('flat-2')
  })
})

// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Group, GroupItem, MascotSays, PageBand, PageSheet, SectionLabel } from './Page'

describe('Page', () => {
  it('draws a band on top and a sheet under it, each with what it is given', () => {
    render(
      <>
        <PageBand>
          <h1>Piso Calle Mayor</h1>
        </PageBand>
        <PageSheet>
          <p>The list</p>
        </PageSheet>
      </>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Piso Calle Mayor' })).toBeTruthy()
    expect(screen.getByText('The list')).toBeTruthy()
  })

  it('names each block with a second-level heading, right under the name of the flat', () => {
    render(<SectionLabel>Your zone</SectionLabel>)
    expect(screen.getByRole('heading', { level: 2, name: 'Your zone' })).toBeTruthy()
  })

  it('groups rows in one list, so a block reads as one thing', () => {
    render(
      <Group aria-label="People">
        <GroupItem>Guille</GroupItem>
        <GroupItem>Ben</GroupItem>
      </Group>,
    )
    const list = screen.getByRole('list', { name: 'People' })
    expect(list.querySelectorAll('li')).toHaveLength(2)
  })

  it('lets the mascot say a line in a bubble, beside it', () => {
    render(<MascotSays mood="happy" text="All clean this week." />)
    expect(screen.getByText('All clean this week.')).toBeTruthy()
    expect(screen.getByRole('img', { name: /housy/i })).toBeTruthy()
    // Nothing to press when the line leads nowhere
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('fits the bubble to its words and keeps it beside the mascot, with no blank tail on a wide screen', () => {
    render(<MascotSays mood="happy" text="All clean this week." />)
    const bubble = screen.getByTestId('mascot-line').parentElement as HTMLElement
    expect(getComputedStyle(bubble).flexGrow).toBe('0')
    expect(getComputedStyle(bubble.parentElement as HTMLElement).justifyContent).toBe('flex-end')
  })

  it('makes the bubble a button when the line leads somewhere, named by what it says', async () => {
    const onPress = vi.fn()
    render(<MascotSays mood="angry" text="2 cleanings to settle." onPress={onPress} />)
    await userEvent.click(screen.getByRole('button', { name: '2 cleanings to settle.' }))
    expect(onPress).toHaveBeenCalledOnce()
  })
})

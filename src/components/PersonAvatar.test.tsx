// @vitest-environment jsdom
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SIZE } from '../theme'
import { CornerIcon, PersonAvatar } from './PersonAvatar'
import { EditIcon } from './icons'

describe('PersonAvatar', () => {
  it('shows the initial in the color of the person, hidden from screen readers next to the name', () => {
    const { container } = render(<PersonAvatar name="carla" color="#f57c00" />)
    const avatar = container.firstElementChild as HTMLElement
    expect(avatar.textContent).toBe('C')
    expect(avatar.getAttribute('aria-hidden')).toBe('true')
    expect(getComputedStyle(avatar).backgroundColor).toBe('rgb(245, 124, 0)')
  })

  it('writes the initial in black on a light color and in white on a dark one, so it can be read', () => {
    const light = render(<PersonAvatar name="Ana" color="#fbc02d" />)
    expect(getComputedStyle(light.container.firstElementChild as Element).color).toBe(
      'rgb(0, 0, 0)',
    )
    const dark = render(<PersonAvatar name="Ben" color="#1a237e" />)
    expect(getComputedStyle(dark.container.firstElementChild as Element).color).toBe(
      'rgb(255, 255, 255)',
    )
  })

  it('is medium by default and takes the sizes of the theme', () => {
    const medium = render(<PersonAvatar name="Ana" color="#1976d2" />)
    expect(getComputedStyle(medium.container.firstElementChild as Element).width).toBe(
      `${SIZE.avatarMd}px`,
    )
    const small = render(<PersonAvatar name="Ana" color="#1976d2" size={SIZE.avatarSm} />)
    expect(getComputedStyle(small.container.firstElementChild as Element).width).toBe(
      `${SIZE.avatarSm}px`,
    )
  })
})

describe('CornerIcon', () => {
  it('puts a small icon on the corner of what it wraps, hidden from screen readers', () => {
    const { container, getByText } = render(
      <CornerIcon icon={<EditIcon />}>
        <span>9</span>
      </CornerIcon>,
    )
    expect(getByText('9')).toBeTruthy()
    const corner = container.querySelector('[data-corner]') as HTMLElement
    expect(corner.getAttribute('aria-hidden')).toBe('true')
    expect(corner.querySelector('svg')).toBeTruthy()
  })
})

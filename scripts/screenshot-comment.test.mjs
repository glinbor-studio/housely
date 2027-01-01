import { describe, expect, it } from 'vitest'
import {
  buildComment,
  changedScreens,
  groupScreens,
  repeatedScreens,
} from './screenshot-comment.mjs'

const meta = { pr: '7', sha: 'abcdef1234567', baseSha: '1234567abcdef', repo: 'owner/housely' }

// A portrait phone screenshot unless a test says otherwise
const portrait = { width: 780, height: 1688 }

describe('changedScreens', () => {
  it('lists the screens that are new or whose image differs, in natural order', () => {
    const after = { 'light-week-10.png': 'a', 'light-week-2.png': 'b', 'dark-week.png': 'c' }
    const before = { 'light-week-10.png': 'a', 'light-week-2.png': 'x' }
    expect(changedScreens(after, before)).toEqual(['dark-week.png', 'light-week-2.png'])
  })

  it('ignores screens that only exist before: a removed screen is not a change to review', () => {
    expect(changedScreens({}, { 'light-week.png': 'a' })).toEqual([])
  })
})

describe('repeatedScreens', () => {
  it('groups the screens whose images are identical', () => {
    const digests = { 'light-a.png': '1', 'light-b.png': '1', 'light-c.png': '2' }
    expect(repeatedScreens(digests)).toEqual([['light-a.png', 'light-b.png']])
  })
})

describe('groupScreens', () => {
  it('groups by theme and then by part of the app, in display order', () => {
    const groups = groupScreens([
      'dark-expenses.png',
      'light-settings.png',
      'light-week.png',
      'light-welcome.png',
      'light-something.png',
    ])
    expect(groups).toEqual([
      [
        'Tema claro',
        [
          ['Bienvenida', ['light-welcome.png']],
          ['Semana', ['light-week.png']],
          ['Ajustes', ['light-settings.png']],
          ['Otras', ['light-something.png']],
        ],
      ],
      ['Tema oscuro', [['Gastos', ['dark-expenses.png']]]],
    ])
  })
})

describe('buildComment', () => {
  it('says that nothing changed when no screen differs', () => {
    const body = buildComment({ ...meta, changed: [], before: {}, sizes: {}, repeated: [] })
    expect(body).toContain('<!-- screenshots:7 -->')
    expect(body).toContain('Sin cambios visuales respecto a la base (`1234567`)')
  })

  it('shows the before and after of each changed screen from the screenshots branch', () => {
    const body = buildComment({
      ...meta,
      changed: ['light-week.png'],
      before: { 'light-week.png': true },
      sizes: { 'light-week.png': portrait },
      repeated: [],
    })
    expect(body).toContain('1 pantalla cambia respecto a la base (`1234567`)')
    expect(body).toContain(
      'src="https://github.com/owner/housely/blob/ci/screenshots/pr-7/before/light-week.png?raw=true&v=abcdef1234567"',
    )
    expect(body).toContain(
      'src="https://github.com/owner/housely/blob/ci/screenshots/pr-7/after/light-week.png?raw=true&v=abcdef1234567"',
    )
    expect(body).toContain('width="180"')
    // Few screens: the blocks start open
    expect(body).toContain('<details open>')
  })

  it('marks a screen without a before as new', () => {
    const body = buildComment({
      ...meta,
      changed: ['light-week.png'],
      before: {},
      sizes: { 'light-week.png': portrait },
      repeated: [],
    })
    expect(body).toContain('— (nueva)')
    expect(body).not.toContain('/before/light-week.png')
  })

  it('starts the blocks closed when many screens change', () => {
    const changed = Array.from({ length: 7 }, (_, index) => `light-week-${index}.png`)
    const sizes = Object.fromEntries(changed.map((name) => [name, portrait]))
    const body = buildComment({ ...meta, changed, before: {}, sizes, repeated: [] })
    expect(body).toContain('7 pantallas cambian')
    expect(body).not.toContain('<details open>')
  })

  it('warns about identical screenshots, as one of them is not needed', () => {
    const body = buildComment({
      ...meta,
      changed: [],
      before: {},
      sizes: {},
      repeated: [['light-a.png', 'light-b.png']],
    })
    expect(body).toContain('> [!WARNING]')
    expect(body).toContain('> - `light-a` = `light-b`')
  })
})

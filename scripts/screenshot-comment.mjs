import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

// Compares the screenshots of a pull request with those of its base and prints the PR comment.
// Run by .github/workflows/screenshots.yml from the repository root: it reads build/screenshots (the
// pull request) and build/screenshots-base (its base), writes the names that changed to
// build/changed.txt and prints the comment, grouped in collapsible blocks by theme and part of the app.

const AFTER = 'build/screenshots'
const BEFORE = 'build/screenshots-base'

// With this many screens or fewer, the blocks start open
const OPEN_LIMIT = 6

const THEMES = [
  ['light', 'Tema claro'],
  ['dark', 'Tema oscuro'],
]
const OTHER = 'Otras'

// The part of the app each screenshot belongs to, by its name (see scripts/ci-screenshots.mjs)
const SECTIONS = [
  ['Bienvenida', /welcome|create|join|homes/],
  ['Semana', /week/],
  ['Historial', /history/],
  ['Personas', /people/],
  ['Gastos', /expense/],
  ['Ajustes', /settings/],
]

// Sorts 2 before 10
const natural = (a, b) => a.localeCompare(b, 'en', { numeric: true })

export const changedScreens = (after, before) =>
  Object.keys(after)
    .filter((name) => before[name] !== after[name])
    .sort(natural)

export const repeatedScreens = (digests) => {
  const groups = new Map()
  for (const name of Object.keys(digests).sort(natural)) {
    groups.set(digests[name], [...(groups.get(digests[name]) ?? []), name])
  }
  return [...groups.values()].filter((names) => names.length > 1)
}

const themeOf = (name) => THEMES.find(([prefix]) => name.startsWith(`${prefix}-`))?.[1] ?? OTHER
const sectionOf = (name) => SECTIONS.find(([, pattern]) => pattern.test(name))?.[0] ?? OTHER

// [[theme, [[section, names]]]] in display order
export const groupScreens = (names) => {
  const themeOrder = [...THEMES.map(([, label]) => label), OTHER]
  const sectionOrder = [...SECTIONS.map(([label]) => label), OTHER]
  const grouped = new Map()
  for (const name of [...names].sort(natural)) {
    const sections = grouped.get(themeOf(name)) ?? new Map()
    sections.set(sectionOf(name), [...(sections.get(sectionOf(name)) ?? []), name])
    grouped.set(themeOf(name), sections)
  }
  return themeOrder
    .filter((theme) => grouped.has(theme))
    .map((theme) => {
      const sections = grouped.get(theme)
      return [theme, sectionOrder.filter((s) => sections.has(s)).map((s) => [s, sections.get(s)])]
    })
}

// Small, as GitHub opens the full image on click
const widthOf = ({ width, height }) => (height > width ? 180 : 360)

// The blank line after the summary lets GitHub read Markdown inside
const details = (title, count, open, tag = 'b') =>
  `<details${open ? ' open' : ''}><summary><${tag}>${title} (${count})</${tag}></summary>\n`

const stem = (name) => name.replace(/\.png$/, '')

export const buildComment = ({ changed, before, sizes, repeated, pr, sha, baseSha, repo }) => {
  const image = (side, name) =>
    `<img alt="${side}" width="${widthOf(sizes[name])}" src="https://github.com/${repo}` +
    `/blob/ci/screenshots/pr-${pr}/${side}/${name}?raw=true&v=${sha}">`

  const lines = [`<!-- screenshots:${pr} -->`, '## Capturas', '']
  if (repeated.length > 0) {
    lines.push('> [!WARNING]', '> Capturas idénticas, sobra alguna:')
    for (const names of repeated)
      lines.push(`> - ${names.map((n) => `\`${stem(n)}\``).join(' = ')}`)
    lines.push('')
  }
  const base = `\`${baseSha.slice(0, 7)}\``
  if (changed.length === 0) {
    lines.push(`Sin cambios visuales respecto a la base (${base}): ninguna pantalla difiere.`)
    return lines.join('\n')
  }

  const open = changed.length <= OPEN_LIMIT
  const screens = changed.length === 1 ? 'pantalla cambia' : 'pantallas cambian'
  lines.push(
    `${changed.length} ${screens} respecto a la base (${base}). ` +
      'Despliega cada parte para ver el antes y el después.',
  )
  for (const [theme, sections] of groupScreens(changed)) {
    const total = sections.reduce((sum, [, names]) => sum + names.length, 0)
    // Big title and indented content, to tell a theme from its sections
    lines.push('', details(theme, total, open, 'h2'), '<blockquote>', '')
    for (const [section, names] of sections) {
      lines.push(details(section, names.length, open))
      for (const name of names) {
        const old = before[name] ? image('before', name) : '— (nueva)'
        lines.push(
          `#### \`${stem(name)}\``,
          '<table><tr><th>Antes</th><th>Después</th></tr><tr>' +
            `<td valign="top">${old}</td>` +
            `<td valign="top">${image('after', name)}</td>` +
            '</tr></table>',
          '',
        )
      }
      lines.push('</details>', '')
    }
    lines.push('</blockquote>', '</details>')
  }
  return lines.join('\n')
}

const pngsIn = (folder) =>
  existsSync(folder) ? readdirSync(folder).filter((name) => name.endsWith('.png')) : []

const digestsIn = (folder) =>
  Object.fromEntries(
    pngsIn(folder).map((name) => [
      name,
      createHash('sha256')
        .update(readFileSync(join(folder, name)))
        .digest('hex'),
    ]),
  )

// The width and height of a PNG are in its header
const sizeOf = (path) => {
  const header = readFileSync(path).subarray(16, 24)
  return { width: header.readUInt32BE(0), height: header.readUInt32BE(4) }
}

const main = () => {
  const after = digestsIn(AFTER)
  const before = digestsIn(BEFORE)
  const changed = changedScreens(after, before)
  writeFileSync('build/changed.txt', changed.map((name) => `${name}\n`).join(''))
  const sizes = Object.fromEntries(changed.map((name) => [name, sizeOf(join(AFTER, name))]))
  const body = buildComment({
    changed,
    before,
    sizes,
    repeated: repeatedScreens(after),
    pr: process.env.PR,
    sha: process.env.SHA,
    baseSha: process.env.BASE_SHA,
    repo: process.env.GITHUB_REPOSITORY,
  })
  process.stdout.write(`${body}\n`)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main()

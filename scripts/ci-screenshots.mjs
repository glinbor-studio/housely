import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium, devices } from '@playwright/test'
import { openTab, signInWithGoogleEmulator } from '../e2e/support.ts'

// Takes a screenshot of every screen of the app, in the light and the dark theme, for the before and
// after comment of a pull request (see .github/workflows/screenshots.yml and screenshot-comment.mjs).
//
//   OUT_DIR   where the PNG files go (required)
//   APP_DIR   the checkout whose build (firebase/dist) is served; the current folder by default, so the
//             same script can capture the base of the pull request from another worktree
//
// It runs against the Firebase emulators loaded with scripts/seed.mjs, so the screens show the demo home
// of Carla. A screen that cannot be reached (it does not exist yet in the base, or a label changed) is
// skipped with a warning: the comment then shows it as new instead of failing the run.
// Names are <theme>-<screen>.png; the screen part decides the section of the comment.
const OUT_DIR = process.env.OUT_DIR
if (!OUT_DIR) throw new Error('Set OUT_DIR to the folder for the screenshots')
const APP_DIR = resolve(process.env.APP_DIR ?? '.')
mkdirSync(OUT_DIR, { recursive: true })

const PORT = 4173
const baseURL = `http://localhost:${PORT}`
const preview = spawn(`npx vite preview --port ${PORT} --strictPort`, {
  cwd: APP_DIR,
  shell: true,
  stdio: 'ignore',
  // Its own process group, so stopping it also stops vite and not only the shell that started it
  detached: process.platform !== 'win32',
})
const stopPreview = () => {
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(preview.pid), '/T', '/F'], { stdio: 'ignore' })
    return
  }
  try {
    process.kill(-preview.pid, 'SIGTERM')
  } catch {
    // Already gone
  }
}
process.on('exit', stopPreview)

let ready = false
for (let attempt = 0; attempt < 120 && !ready; attempt += 1) {
  ready = await fetch(baseURL).then(
    (response) => response.ok,
    () => false,
  )
  if (!ready) await new Promise((done) => setTimeout(done, 500))
}
if (!ready) throw new Error(`vite preview did not answer on ${baseURL}`)

const THEMES = ['light', 'dark']
const browser = await chromium.launch()
const phone = {
  ...devices['Pixel 7'],
  locale: 'en-US',
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  // Springs and fades end at once, so two runs of the same code give the same pixels
  reducedMotion: 'reduce',
}

const missed = []

const settle = async (page) => {
  await page.waitForLoadState('networkidle').catch(() => {})
  await page.waitForTimeout(1200)
}

const capture = async (page, theme, name) => {
  await settle(page)
  await page.screenshot({
    path: `${OUT_DIR}/${theme}-${name}.png`,
    animations: 'disabled',
    caret: 'hide',
  })
  console.log('captured', `${theme}-${name}`)
}

// The top of the screen and, when the page is longer than the phone, its end too. A full page screenshot
// would draw the floating tab bar in the middle of the image.
const captureScrolled = async (page, theme, name) => {
  await page.evaluate(() => window.scrollTo(0, 0))
  await capture(page, theme, name)
  const longer = await page.evaluate(
    () => document.documentElement.scrollHeight > window.innerHeight + 1,
  )
  if (!longer) return
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await capture(page, theme, `${name}-end`)
  await page.evaluate(() => window.scrollTo(0, 0))
}

// One screen in both themes. `open` brings the page to the screen; it runs once per theme.
const screen = async (page, name, open, { scrolled = false } = {}) => {
  for (const theme of THEMES) {
    try {
      await page.emulateMedia({ colorScheme: theme })
      await open()
      await (scrolled ? captureScrolled : capture)(page, theme, name)
    } catch (error) {
      missed.push(`${theme}-${name}`)
      console.warn('skipped', `${theme}-${name}:`, error.message.split('\n')[0])
    }
  }
}

const TIMEOUT = 20_000

// --- Before signing in ---------------------------------------------------------------------
const visitor = await browser.newContext({ ...phone, baseURL })
const start = await visitor.newPage()
start.setDefaultTimeout(TIMEOUT)
const home = async () => {
  await start.goto('/')
  await start.getByRole('button', { name: /create a home/i }).waitFor()
}

await screen(start, 'welcome', home)
await screen(start, 'create', async () => {
  await home()
  await start.getByRole('button', { name: /create a home/i }).click()
})
await screen(start, 'join', async () => {
  await home()
  await start.getByRole('button', { name: /join a home/i }).click()
})
// The second step of joining: the people of the home, with the code of the seeded beach house
await screen(start, 'join-who', async () => {
  await home()
  await start.getByRole('button', { name: /join a home/i }).click()
  await start.getByLabel(/invite code/i).fill('PLAYA1')
  await start.getByRole('button', { name: /continue/i }).click()
  await start.getByText(/who are you/i).waitFor()
})
await visitor.close()

// --- A member of the demo home --------------------------------------------------------------
const member = await browser.newContext({ ...phone, baseURL })
const page = await member.newPage()
page.setDefaultTimeout(TIMEOUT)

// The emulated Google popup is timing sensitive (see e2e/emulator.config.ts): a few attempts
let signedIn = false
for (let attempt = 1; attempt <= 3 && !signedIn; attempt += 1) {
  try {
    await page.goto('/')
    await signInWithGoogleEmulator(
      page,
      () => page.getByRole('button', { name: /sign in with google/i }).click(),
      'carla@demo.com',
    )
    await page.getByText('Piso Calle Mayor').first().waitFor()
    signedIn = true
  } catch (error) {
    console.warn(`sign in attempt ${attempt} failed:`, error.message.split('\n')[0])
  }
}

if (signedIn) {
  // Signing in lists the homes of the account
  await screen(page, 'homes', async () => {
    await page.getByText('Piso Calle Mayor').first().waitFor()
  })
  await page.getByText('Piso Calle Mayor').first().click()
  await page.getByRole('navigation', { name: /sections/i }).waitFor()

  const tab = (name) => async () => {
    await openTab(page, name)
  }
  await screen(page, 'week', tab('Week'), { scrolled: true })
  await screen(page, 'history', tab('History'), { scrolled: true })
  await screen(page, 'people', tab('People'), { scrolled: true })
  await screen(page, 'expenses', tab('Expenses'), { scrolled: true })
  await screen(page, 'expense-form', async () => {
    await openTab(page, 'Expenses')
    // The form replaces the button that opens it: the second theme finds it already open
    const add = page.getByRole('button', { name: /add expense/i })
    if (await add.isVisible()) await add.click()
    await page.evaluate(() => window.scrollTo(0, 0))
  })
  await screen(page, 'settings', tab('Settings'), { scrolled: true })
} else {
  missed.push('every screen of the demo home (could not sign in)')
}

await member.close()
await browser.close()
stopPreview()

if (missed.length > 0) console.warn(`Missed ${missed.length}:`, missed.join(', '))

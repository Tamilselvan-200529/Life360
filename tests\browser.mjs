import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'
import path from 'node:path'
import fs from 'node:fs'

const PORT = 4179
const URL = `http://127.0.0.1:${PORT}`
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR || ''

if (SCREENSHOT_DIR) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true })
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      // retry
    }
    await new Promise(r => setTimeout(r, 250))
  }
  throw new Error(`Preview server did not start at ${url}`)
}

async function checkNoHorizontalOverflow(page, label) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth
  }))
  assert.ok(
    scrollWidth <= clientWidth + 1,
    `Horizontal overflow on ${label}: scrollWidth=${scrollWidth}, clientWidth=${clientWidth}`
  )
}

const offline = process.env.LOCAL_ASSETS === "1"
const server = offline ? null : spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview','--configLoader','runner', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
  { stdio: ['ignore', 'pipe', 'pipe'] }
)
server?.stderr.on('data', d => process.stderr.write(d))

const consoleErrors = []
const pageErrors = []
let browser

try {
  if(!offline)await waitForServer(URL)
  browser = await chromium.launch({ headless: true, channel: 'chrome' }).catch(() =>
    chromium.launch({ headless: true, channel: 'msedge' })
  )
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  page.setDefaultTimeout(7000)
  await page.clock.setSystemTime(new Date('2027-01-01T09:00:00Z'))
  if(offline) await page.route('**/*',r=>{
    const u=new globalThis.URL(r.request().url())
    if(u.origin!==URL)return r.abort()
    const name='dist'+u.pathname
    return r.fulfill({path:u.pathname.includes('.')&&fs.existsSync(name)?name:'dist/index.html'})
  })

  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text())
      console.error('CONSOLE ERROR:', msg.text())
    }
  })
  page.on('pageerror', err => {
    pageErrors.push(err.message)
    console.error('PAGE ERROR:', err.message)
  })

  // 1. Landing page (Desktop)
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.getByText(/365 Days\. 12 Chapters\./).waitFor()
  await checkNoHorizontalOverflow(page, 'Landing desktop')
  if (SCREENSHOT_DIR) await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'landing-desktop-light.png'), fullPage: false })
  console.log('PASS: Landing desktop renders headline & tagline with no horizontal overflow')

  // Tamil switch on Landing
  await page.getByRole('button', { name: 'Switch to Tamil' }).click()
  await page.getByText(/365 நாட்கள்\. 12 அத்தியாயங்கள்\./).waitFor()
  console.log('PASS: Tamil language switch on Landing')
  if (SCREENSHOT_DIR) await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'landing-desktop-tamil.png'), fullPage: false })

  // Switch back to English & toggle dark mode
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await page.getByText(/365 Days\. 12 Chapters\./).waitFor()
  await page.locator('button[title="Toggle theme"]').click()
  const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'))
  assert.equal(isDark, true, 'Dark class should be applied')
  if (SCREENSHOT_DIR) await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'landing-desktop-dark.png'), fullPage: false })
  await page.locator('button[title="Toggle theme"]').click()
  console.log('PASS: Dark / Light mode toggle works')

  // Tablet & Mobile overflow checks on Landing
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.waitForTimeout(150)
  await checkNoHorizontalOverflow(page, 'Landing tablet')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(150)
  await checkNoHorizontalOverflow(page, 'Landing mobile')
  if (SCREENSHOT_DIR) await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'landing-mobile.png'), fullPage: false })
  await page.setViewportSize({ width: 1280, height: 800 })
  console.log('PASS: Landing tablet & mobile have zero horizontal overflow')

  // 2. Protected route redirect
  await page.goto(`${URL}/dashboard`, { waitUntil: 'networkidle' })
  assert.ok(page.url().endsWith('/auth'), `Expected redirect to /auth, got ${page.url()}`)
  await page.getByText(/Local Browser Mode/i).first().waitFor()
  console.log('PASS: Protected route redirects to /auth with honest Local Browser Mode notice')

  // 3. Sign up Account A (Alice) + Onboarding + Clean Empty States
  await page.getByRole('button', { name: 'Sign up' }).click()
  await page.fill('#auth-email', 'alice@life365.test')
  await page.fill('#auth-password', 'test1234')
  await page.fill('#auth-confirm', 'test1234')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.waitForURL('**/onboarding')
  await page.fill('#onb-name', 'Alice')
  await page.getByRole('button', { name: 'Enter My 2027 Planner' }).click()
  await page.waitForURL('**/dashboard')
  await page.getByText(/Alice\./).waitFor()
  await page.getByText('A calm, open day').waitFor()
  await checkNoHorizontalOverflow(page, 'Dashboard desktop')
  if (SCREENSHOT_DIR) await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'dashboard-empty.png'), fullPage: false })
  console.log('PASS: Account A signup, onboarding & clean empty states')

  // 4. Goals CRUD + Milestone
  await page.goto(`${URL}/goals`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'New Goal' }).click()
  await page.fill('#g-title', 'Run 5K in 2027')
  await page.selectOption('#g-cat', '3')
  await page.getByRole('button', { name: 'Save Goal' }).click()
  await page.getByText('Run 5K in 2027').waitFor()
  await page.getByPlaceholder('Add a milestone...').fill('Buy running shoes')
  await page.getByRole('button', { name: 'Add', exact: true }).click()
  await page.getByText('Buy running shoes').waitFor()
  console.log('PASS: Goal & milestone creation')

  // 5. Daily & Weekly Planner CRUD + Completion + History
  await page.goto(`${URL}/planner`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'New Task' }).click()
  await page.fill('#t-title', 'Read Chapter 1')
  await page.fill('#t-day', '2027-01-01')
  await page.check('input[type="checkbox"]')
  await page.getByRole('button', { name: 'Save Task' }).click()
  await page.getByText('Read Chapter 1').first().waitFor()
  await page.getByRole('button', { name: 'Complete task' }).click()
  await page.getByText(/History \(1\)/).waitFor()
  await page.getByRole('button', { name: 'Weekly' }).click()
  await page.getByText('Read Chapter 1').first().waitFor()
  await page.getByRole('button', { name: 'Daily' }).click()
  console.log('PASS: Task create, Top 3 pin, complete, history log & weekly view')

  // 6. 12-Month Planner (February 2027 accuracy & exact dialogue)
  await page.goto(`${URL}/months/2`, { waitUntil: 'networkidle' })
  await page.getByText(/February — Self Love/i).waitFor()
  await page.getByText(/Become the person you deserve to be\./i).waitFor()
  await page.getByText('28 days').waitFor()
  if (SCREENSHOT_DIR) await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'monthly-feb.png'), fullPage: false })
  console.log('PASS: February 2027 has 28 days, exact theme & exact opening dialogue')

  // 7. Habits CRUD + Completion + Streak
  await page.goto(`${URL}/habits`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'New Habit' }).click()
  await page.fill('#h-title', 'Morning walk')
  await page.fill('#h-start', '2027-01-01')
  await page.getByRole('button', { name: 'Save Habit' }).click()
  await page.getByText('Morning walk').waitFor()
  await page.locator('button[title^="2027-01-01"]').click()
  await page.getByText(/1 current/).waitFor()
  console.log('PASS: Habit creation, daily toggle & streak calculation')

  // 8. Journal CRUD
  await page.goto(`${URL}/journal`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'New Entry' }).click()
  await page.fill('#j-title', 'First Day of 2027')
  await page.fill('#j-body', 'Excited to build steady habits this year.')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await page.getByText('First Day of 2027').waitFor()
  console.log('PASS: Journal entry creation')

  // 9. Mood Check-in
  await page.goto(`${URL}/mood`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /Amazing/i }).click()
  await page.getByText('1/365 logged').waitFor()
  if (SCREENSHOT_DIR) await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mood-tracker.png'), fullPage: false })
  console.log('PASS: Mood check-in & Year in Pixels foundation grid')

  // 10. Full Refresh Persistence Check
  await page.goto(`${URL}/dashboard`, { waitUntil: 'networkidle' })
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByText('Read Chapter 1').first().waitFor()
  await page.getByText('Morning walk').first().waitFor()
  await page.getByText('First Day of 2027').first().waitFor()
  await page.getByText(/Logged today: Amazing/i).waitFor()
  if (SCREENSHOT_DIR) await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'dashboard-populated.png'), fullPage: false })
  console.log('PASS: All Alice data persists after full browser reload')

  // Mobile authenticated check
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(200)
  await checkNoHorizontalOverflow(page, 'Dashboard mobile')
  if (SCREENSHOT_DIR) await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'dashboard-mobile.png'), fullPage: false })
  await page.setViewportSize({ width: 1280, height: 800 })
  console.log('PASS: Mobile authenticated Dashboard has no horizontal overflow')

  // 11. Sign Out & Account Isolation (Bob sees ZERO of Alice's records)
  await page.goto(`${URL}/settings`, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Sign out' }).last().click()
  await page.waitForURL('**/auth')
  await page.getByRole('button', { name: 'Sign up' }).click()
  await page.fill('#auth-email', 'bob@life365.test')
  await page.fill('#auth-password', 'test1234')
  await page.fill('#auth-confirm', 'test1234')
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.waitForURL('**/onboarding')
  await page.fill('#onb-name', 'Bob')
  await page.getByRole('button', { name: 'Enter My 2027 Planner' }).click()
  await page.waitForURL('**/dashboard')
  await page.getByText(/Bob\./).waitFor()
  assert.equal(await page.getByText('Read Chapter 1').count(), 0, 'Bob must not see Alice task')
  assert.equal(await page.getByText('Morning walk').count(), 0, 'Bob must not see Alice habit')
  assert.equal(await page.getByText('First Day of 2027').count(), 0, 'Bob must not see Alice journal')
  await page.getByText('A calm, open day').waitFor()
  console.log('PASS: Account isolation verified (Bob sees zero of Alice records)')

  // Check zero console/page errors
  assert.equal(pageErrors.length, 0, `Uncaught page errors: ${pageErrors.join(' | ')}`)
  assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join(' | ')}`)
  console.log('PASS: Zero console errors and zero uncaught page errors')
  console.log('ALL BROWSER QA CHECKS PASSED')
} finally {
  if (browser) await browser.close()
  server?.kill('SIGTERM')
}

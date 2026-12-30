import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  goalProgressFromMilestones,
  moodCounts,
  isValidTimeRange,
  formatTimeShort
} from '../src/model.ts'
import { MONTHS, companionLine } from '../src/content.ts'

test('all 12 months match documented themes and opening dialogues', () => {
  assert.equal(MONTHS.length, 12)
  assert.equal(MONTHS[0].themeEn, 'New Beginning')
  assert.equal(MONTHS[0].dialogueEn, 'This is your year. Make it count.')
  assert.equal(MONTHS[11].themeEn, 'Reflection')
  assert.equal(MONTHS[11].dialogueEn, "Celebrate the person you've become.")
  for (const m of MONTHS) {
    assert.ok(m.dialogueTa.trim().length > 0, `Missing Tamil dialogue for ${m.en}`)
    assert.ok(m.themeTa.trim().length > 0, `Missing Tamil theme for ${m.en}`)
  }
})

test('goal progress, mood counts, and time range validation', () => {
  assert.equal(goalProgressFromMilestones([]), null)
  assert.equal(
    goalProgressFromMilestones([{ done: true }, { done: false }, { done: true }]),
    67
  )
  assert.deepEqual(
    moodCounts([{ mood: 0 }, { mood: 0 }, { mood: 4 }]),
    [2, 0, 0, 0, 1]
  )
  assert.equal(isValidTimeRange('09:00', '10:30'), true)
  assert.equal(isValidTimeRange('10:30', '09:00'), false)
  assert.equal(isValidTimeRange(null, '10:00'), false)
  assert.equal(isValidTimeRange(null, null), true)
  assert.equal(formatTimeShort('14:05'), '2:05 PM')
  assert.equal(formatTimeShort('00:30'), '12:30 AM')
})

test('companion voice stays kind on zero activity even in Tamil Roast Mode', () => {
  const msg = companionLine(2, 'en', {
    completedTasks: 0,
    totalTasks: 0,
    rescheduled: 0,
    completedGoals: 0,
    totalGoals: 0,
    bestStreak: 0
  })
  assert.match(msg.toLowerCase(), /no shame|clean slate/)
  const taRoast = companionLine(2, 'ta', {
    completedTasks: 2,
    totalTasks: 4,
    rescheduled: 0,
    completedGoals: 0,
    totalGoals: 0,
    bestStreak: 0
  })
  assert.ok(taRoast.includes('4'))
  assert.ok(taRoast.includes('2'))
})

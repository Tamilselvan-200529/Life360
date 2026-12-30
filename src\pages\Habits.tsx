import React, { useMemo, useState } from 'react'
import { Check, Edit2, Flame, Plus, Repeat, Trash2, Trophy } from 'lucide-react'
import { Badge, Card, EmptyState, Modal, PageHeader, ProgressBar } from '../components/ui/primitives'
import { Button } from '../components/ui/button'
import { usePlatform } from '../platform'
import { MONTHS } from '../content'
import { clampDay, monthDays, monthOf, scheduled, stats, type Habit } from '../model'

const DAY_LABELS = [
  { id: 0, en: 'S', ta: 'ஞா' },
  { id: 1, en: 'M', ta: 'தி' },
  { id: 2, en: 'T', ta: 'செ' },
  { id: 3, en: 'W', ta: 'பு' },
  { id: 4, en: 'T', ta: 'வி' },
  { id: 5, en: 'F', ta: 'வெ' },
  { id: 6, en: 'S', ta: 'ச' }
]

const HABIT_COLORS = ['#52796F', '#4A6B82', '#B58445', '#A96B6D', '#5A8259', '#5B6488']

export function HabitsPage() {
  const { user, data, today, t, save, remove, showNotice } = usePlatform()
  const [monthIdx, setMonthIdx] = useState(monthOf(today))
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Habit | null>(null)

  const [title, setTitle] = useState('')
  const [startDay, setStartDay] = useState(today)
  const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6])
  const [color, setColor] = useState('#52796F')
  const [err, setErr] = useState<string | null>(null)

  const mDays = useMemo(() => monthDays(monthIdx), [monthIdx])
  const chapter = MONTHS[monthIdx - 1]

  function openCreate() {
    setEditing(null)
    setTitle('')
    setStartDay(today)
    setDays([0, 1, 2, 3, 4, 5, 6])
    setColor('#52796F')
    setErr(null)
    setModalOpen(true)
  }

  function openEdit(h: Habit) {
    setEditing(h)
    setTitle(h.title)
    setStartDay(h.start_day)
    setDays(h.days)
    setColor(h.color || '#52796F')
    setErr(null)
    setModalOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return
    if (!title.trim()) {
      setErr(t('Habit name is required.', 'பழக்கத்தின் பெயர் அவசியம்.'))
      return
    }
    if (days.length === 0) {
      setErr(t('Select at least one day.', 'குறைந்தது ஒரு நாளைத் தேர்ந்தெடுக்கவும்.'))
      return
    }
    const sortedDays = [...days].sort()
    const now = new Date().toISOString()
    const schedule = editing
      ? [
          ...editing.schedule.filter(s => s.from < today),
          { from: today, days: sortedDays }
        ]
      : [{ from: clampDay(startDay), days: sortedDays }]

    const row: Habit = {
      id: editing?.id || crypto.randomUUID(),
      user_id: user.id,
      created_at: editing?.created_at || now,
      updated_at: now,
      title: title.trim(),
      start_day: editing ? editing.start_day : clampDay(startDay),
      days: sortedDays,
      schedule,
      color
    }
    const res = await save('habits', row)
    if (!res.ok) {
      setErr(res.error || t('Could not save habit.', 'பழக்கத்தைச் சேமிக்க முடியவில்லை.'))
      return
    }
    setModalOpen(false)
    showNotice(editing ? t('Habit updated.', 'பழக்கம் புதுப்பிக்கப்பட்டது.') : t('Habit created.', 'பழக்கம் உருவாக்கப்பட்டது.'))
  }

  async function toggleLog(habit: Habit, day: string) {
    if (!user) return
    const existing = data.habit_logs.find(l => l.habit_id === habit.id && l.day === day)
    if (existing) {
      await remove('habit_logs', existing)
    } else {
      const now = new Date().toISOString()
      await save('habit_logs', {
        id: crypto.randomUUID(),
        user_id: user.id,
        created_at: now,
        updated_at: now,
        habit_id: habit.id,
        day
      })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('Consistency engine', 'தொடர்ச்சி இயந்திரம்')}
        title={t('Habit Tracker', 'பழக்கக் கண்காணிப்பு')}
        subtitle={t('Streaks are calculated strictly on your scheduled days — rest days never break your streak.', 'திட்டமிட்ட நாட்களின் அடிப்படையிலேயே தொடர்ச்சி கணக்கிடப்படுகிறது — ஓய்வு நாட்கள் தடையாகாது.')}
        action={
          <Button onClick={openCreate} className="px-4 py-2.5 text-sm font-semibold">
            <Plus className="h-4 w-4" />
            {t('New Habit', 'புதிய பழக்கம்')}
          </Button>
        }
      />

      {/* Month Selector */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {MONTHS.map(m => (
          <button
            key={m.index}
            type="button"
            onClick={() => setMonthIdx(m.index)}
            className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              monthIdx === m.index ? 'bg-[var(--primary)] text-[var(--primary-fg)]' : 'bg-[var(--bg-elevated)] border border-[var(--border)] text-soft'
            }`}
          >
            {t(m.shortEn, m.ta)}
          </button>
        ))}
      </div>

      {data.habits.length === 0 ? (
        <EmptyState
          icon={<Repeat className="h-6 w-6" />}
          title={t('Build your daily rhythm', 'உங்கள் தினசரி தாளத்தை உருவாக்குங்கள்')}
          description={t('Track reading, coding, walking, meditation, or any custom habit that shapes your 2027.', 'வாசிப்பு, கோடிங், நடைப்பயிற்சி, தியானம் அல்லது எந்தப் பழக்கத்தையும் கண்காணிக்கவும்.')}
          action={
            <Button onClick={openCreate} className="px-4 py-2 text-sm">
              <Plus className="h-4 w-4" /> {t('Create First Habit', 'முதல் பழக்கத்தை உருவாக்கு')}
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {data.habits.map(h => {
            const st = stats(h, data.habit_logs, today, monthIdx)
            const doneSet = new Set(data.habit_logs.filter(l => l.habit_id === h.id).map(l => l.day))
            const hColor = h.color || '#52796F'
            return (
              <Card key={h.id} className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: hColor }} />
                      <h3 className="font-display text-xl font-medium">{h.title}</h3>
                      <Badge tone="gold"><Flame className="h-3 w-3" /> {st.current} {t('current', 'தற்போது')}</Badge>
                      <Badge tone="sage"><Trophy className="h-3 w-3" /> {st.longest} {t('best', 'சிறந்தது')}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {t('Started', 'தொடக்கம்')}: {h.start_day} · {t(`${chapter.en}: ${st.count}/${st.total} scheduled (${st.pct}%)`, `${chapter.ta}: ${st.count}/${st.total} (${st.pct}%)`)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button type="button" onClick={() => openEdit(h)} className="outline-btn flex h-8 w-8 items-center justify-center rounded-lg" aria-label="Edit habit">
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => void remove('habits', h)} className="outline-btn flex h-8 w-8 items-center justify-center rounded-lg text-rose-600" aria-label="Delete habit">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <ProgressBar value={st.pct} color={hColor} label={`${h.title} monthly completion`} />

                {/* Monthly Tracking Grid */}
                <div className="overflow-x-auto pb-1">
                  <div className="flex gap-1 min-w-max">
                    {mDays.map(d => {
                      const isScheduled = scheduled(h, d)
                      const isDone = doneSet.has(d)
                      const isToday = d === today
                      return (
                        <button
                          key={d}
                          type="button"
                          disabled={!isScheduled||d>today}
                          onClick={() => void toggleLog(h, d)}
                          title={d+' '+(!isScheduled?t('Rest day','ஓய்வு நாள்'):d>today?t('Upcoming','வரவிருக்கும் நாள்'):isDone?t('Completed','முடிந்தது'):t('Mark complete','நிறைவு செய்'))}
                          className={`flex h-9 w-8 flex-col items-center justify-center rounded-lg border text-[10px] font-semibold transition-all ${
                            !isScheduled
                              ? 'border-transparent bg-[var(--bg-muted)]/40 text-muted/40 cursor-default'
                              : isDone
                              ? 'border-transparent text-white shadow-sm'
                              : isToday
                              ? 'border-[var(--primary)] bg-[var(--bg-elevated)] text-[var(--text)]'
                              : 'border-[var(--border)] bg-[var(--bg-elevated)] text-soft hover:bg-[var(--bg-muted)]'
                          }`}
                          style={isDone ? { backgroundColor: hColor } : undefined}
                        >
                          <span>{Number(d.slice(8))}</span>
                          {isDone && <Check className="h-2.5 w-2.5" />}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('Edit Habit', 'பழக்கத்தைத் திருத்து') : t('Create Habit', 'புதிய பழக்கம்')}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text" htmlFor="h-title">{t('Habit name', 'பழக்கத்தின் பெயர்')}</label>
            <input id="h-title" className="field" value={title} onChange={e => setTitle(e.target.value)} placeholder={t('e.g., Read 20 minutes', 'எ.கா., 20 நிமிடம் வாசிப்பு')} required />
          </div>
          {!editing && (
            <div>
              <label className="label-text" htmlFor="h-start">{t('Start date', 'தொடங்கும் தேதி')}</label>
              <input id="h-start" type="date" min="2027-01-01" max="2027-12-31" className="field" value={startDay} onChange={e => setStartDay(e.target.value)} />
            </div>
          )}
          <div>
            <span className="label-text">{t('Scheduled days', 'திட்டமிட்ட நாட்கள்')}</span>
            <div className="flex flex-wrap gap-2">
              {DAY_LABELS.map(dl => {
                const active = days.includes(dl.id)
                return (
                  <button
                    key={dl.id}
                    type="button"
                    onClick={() => setDays(prev => (prev.includes(dl.id) ? prev.filter(x => x !== dl.id) : [...prev, dl.id]))}
                    className={`h-10 w-10 rounded-xl text-xs font-semibold transition-colors ${
                      active ? 'bg-[var(--primary)] text-[var(--primary-fg)]' : 'bg-[var(--bg-muted)] text-soft'
                    }`}
                  >
                    {t(dl.en, dl.ta)}
                  </button>
                )
              })}
            </div>
          </div>
          <div>
            <span className="label-text">{t('Accent color', 'நிறம்')}</span>
            <div className="flex gap-2">
              {HABIT_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-8 w-8 rounded-full transition-transform ${color === c ? 'scale-110 ring-2 ring-offset-2 ring-[var(--text)]' : ''}`}
                  style={{ backgroundColor: c }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
          </div>
          {err && <p className="text-xs font-medium text-rose-600">{err}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" className="px-4 py-2 text-sm" onClick={() => setModalOpen(false)}>{t('Cancel', 'ரத்து')}</Button>
            <Button type="submit" className="px-5 py-2 text-sm">{t('Save Habit', 'சேமி')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

import React, { useState } from 'react'
import { CheckSquare, Target, Repeat, BookOpen, StickyNote, Smile, CalendarDays } from 'lucide-react'
import { Modal } from './ui/primitives'
import { Button } from './ui/button'
import { usePlatform } from '../platform'
import { DATE_CATEGORIES, GOAL_CATEGORIES, JOURNAL_KINDS, MOODS, NOTE_KINDS, PRIORITIES } from '../content'
import { clampDay } from '../model'

type QuickTab = 'task' | 'goal' | 'habit' | 'journal' | 'note' | 'mood' | 'date'

export function QuickAddModal({
  open,
  onClose,
  initialTab = 'task',
  defaultDay
}: {
  open: boolean
  onClose: () => void
  initialTab?: QuickTab
  defaultDay?: string
}) {
  const { user, today, save, t, showNotice, data } = usePlatform()
  const [tab, setTab] = useState<QuickTab>(initialTab)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [day, setDay] = useState(defaultDay || today)
  const [priority, setPriority] = useState(1)
  const [category, setCategory] = useState(0)
  const [kind, setKind] = useState(0)
  const [dateCategory, setDateCategory] = useState('personal')
  const [selectedDays, setSelectedDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6])
  const [mood, setMood] = useState<number|null>(null)

  const tabs: { id: QuickTab; icon: React.ReactNode; en: string; ta: string }[] = [
    { id: 'task', icon: <CheckSquare className="h-3.5 w-3.5" />, en: 'Task', ta: 'பணி' },
    { id: 'goal', icon: <Target className="h-3.5 w-3.5" />, en: 'Goal', ta: 'இலக்கு' },
    { id: 'habit', icon: <Repeat className="h-3.5 w-3.5" />, en: 'Habit', ta: 'பழக்கம்' },
    { id: 'journal', icon: <BookOpen className="h-3.5 w-3.5" />, en: 'Journal', ta: 'நாட்குறிப்பு' },
    { id: 'note', icon: <StickyNote className="h-3.5 w-3.5" />, en: 'Note', ta: 'குறிப்பு' },
    { id: 'mood', icon: <Smile className="h-3.5 w-3.5" />, en: 'Mood', ta: 'மனநிலை' },
    { id: 'date', icon: <CalendarDays className="h-3.5 w-3.5" />, en: 'Date', ta: 'தேதி' }
  ]

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return
    setFormError(null)
    const now = new Date().toISOString()
    const targetDay = clampDay(day || today)

    if (tab !== 'mood' && !title.trim()) {
      setFormError(t('Please enter a title.', 'தலைப்பை உள்ளிடவும்.'))
      return
    }
    if ((tab === 'journal' || tab === 'note') && !body.trim()) {
      setFormError(t('Please write some content.', 'உள்ளடக்கத்தை எழுதவும்.'))
      return
    }
    if (tab === 'habit' && selectedDays.length === 0) {
      setFormError(t('Pick at least one scheduled day.', 'குறைந்தது ஒரு நாளைத் தேர்ந்தெடுக்கவும்.'))
      return
    }

    setBusy(true)
    try {
      let res: { ok: boolean; error?: string } = { ok: false }
      if (tab === 'task') {
        res = await save('tasks', {
          id: crypto.randomUUID(), user_id: user.id, created_at: now, updated_at: now,
          title: title.trim(), day: targetDay, priority, start_time: null, end_time: null, completed_at: null
        })
      } else if (tab === 'goal') {
        res = await save('goals', {
          id: crypto.randomUUID(), user_id: user.id, created_at: now, updated_at: now,
          title: title.trim(), category, progress: 0, priority, archived: false,
          deadline: targetDay, month: null
        })
      } else if (tab === 'habit') {
        res = await save('habits', {
          id: crypto.randomUUID(), user_id: user.id, created_at: now, updated_at: now,
          title: title.trim(), start_day: targetDay, days: [...selectedDays].sort(),
          schedule: [{ from: targetDay, days: [...selectedDays].sort() }]
        })
      } else if (tab === 'journal') {
        res = await save('journal_entries', {
          id: crypto.randomUUID(), user_id: user.id, created_at: now, updated_at: now,
          title: title.trim(), body: body.trim(), day: targetDay, kind
        })
      } else if (tab === 'note') {
        res = await save('notes', {
          id: crypto.randomUUID(), user_id: user.id, created_at: now, updated_at: now,
          title: title.trim(), body: body.trim(), day: targetDay, kind
        })
      } else if (tab === 'mood') {
        if (mood===null) { setFormError(t('Choose your mood first.','முதலில் மனநிலையைத் தேர்ந்தெடுக்கவும்.')); return }
        const existing = data.mood_logs.find(m => m.day === targetDay)
        res = await save('mood_logs', {
          id: existing?.id || crypto.randomUUID(), user_id: user.id,
          created_at: existing?.created_at || now, updated_at: now,
          day: targetDay, mood, note: body.trim() || existing?.note || ''
        })
      } else if (tab === 'date') {
        res = await save('important_dates', {
          id: crypto.randomUUID(), user_id: user.id, created_at: now, updated_at: now,
          title: title.trim(), day: targetDay, category: dateCategory
        })
      }
      if (!res.ok) {
        setFormError(res.error || t('Could not save item.', 'சேமிக்க முடியவில்லை.'))
      } else {
        setTitle('')
        setBody('')
        showNotice(t('Saved to your 2027 story.', 'உங்கள் 2027 கதையில் சேமிக்கப்பட்டது.'))
        onClose()
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('Quick Add', 'விரைவாக சேர்க்க')}
      subtitle={t('Capture an intention, task, mood, or memory in seconds.', 'பணி, இலக்கு, மனநிலை அல்லது குறிப்பை நொடிகளில் பதிவு செய்யுங்கள்.')}
    >
      <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {tabs.map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() => { setTab(item.id); setFormError(null); setBody(''); setKind(0); setMood(null) }}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              tab === item.id
                ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                : 'bg-[var(--bg-muted)] text-soft hover:text-[var(--text)]'
            }`}
          >
            {item.icon}
            {t(item.en, item.ta)}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {tab === 'mood' ? (
          <div>
            <label className="label-text">{t('How are you feeling?', 'இன்று உங்கள் மனநிலை எப்படி?')}</label>
            <div className="grid grid-cols-5 gap-2">
              {MOODS.map(m => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMood(m.id)}
                  className={`flex flex-col items-center gap-1 rounded-2xl border p-2.5 text-center transition-all ${
                    mood === m.id
                      ? 'border-[var(--primary)] bg-[var(--bg-muted)] scale-[1.03]'
                      : 'border-[var(--border)] hover:bg-[var(--bg-muted)]/60'
                  }`}
                >
                  <span className="text-xl" aria-hidden="true">{m.emoji}</span>
                  <span className="text-[11px] font-semibold text-[var(--text)] leading-tight">{t(m.en, m.ta)}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <label className="label-text" htmlFor="qa-title">
              {t('Title', 'தலைப்பு')}
            </label>
            <input
              id="qa-title"
              className="field"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder={
                tab === 'task' ? t('e.g., Finish January reading list', 'எ.கா., ஜனவரி வாசிப்பு பட்டியல்')
                : tab === 'goal' ? t('e.g., Save emergency fund', 'எ.கா., அவசரகால சேமிப்பு')
                : tab === 'habit' ? t('e.g., Morning walk 20 mins', 'எ.கா., காலை நடை 20 நிமிடம்')
                : tab === 'date' ? t('e.g., Amma Birthday', 'எ.கா., அம்மா பிறந்தநாள்')
                : t('Give it a short title...', 'ஒரு சிறிய தலைப்பு...')
              }
              autoFocus
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label-text" htmlFor="qa-day">
              {tab === 'goal' ? t('Deadline', 'கடைசி தேதி') : tab === 'habit' ? t('Start date', 'தொடங்கும் தேதி') : t('Date', 'தேதி')}
            </label>
            <input
              id="qa-day"
              type="date"
              min="2027-01-01"
              max="2027-12-31"
              className="field"
              value={day}
              onChange={e => {setDay(e.target.value);setMood(null)}}
            />
          </div>

          {(tab === 'task' || tab === 'goal') && (
            <div>
              <label className="label-text" htmlFor="qa-priority">{t('Priority', 'முன்னுரிமை')}</label>
              <select id="qa-priority" className="field" value={priority} onChange={e => setPriority(Number(e.target.value))}>
                {PRIORITIES.map(p => (
                  <option key={p.id} value={p.id}>{t(p.en, p.ta)}</option>
                ))}
              </select>
            </div>
          )}

          {tab === 'goal' && (
            <div className="sm:col-span-2">
              <label className="label-text" htmlFor="qa-cat">{t('Category', 'பிரிவு')}</label>
              <select id="qa-cat" className="field" value={category} onChange={e => setCategory(Number(e.target.value))}>
                {GOAL_CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>{t(c.en, c.ta)}</option>
                ))}
              </select>
            </div>
          )}

          {tab === 'journal' && (
            <div>
              <label className="label-text" htmlFor="qa-jkind">{t('Entry type', 'வகை')}</label>
              <select id="qa-jkind" className="field" value={kind} onChange={e => setKind(Number(e.target.value))}>
                {JOURNAL_KINDS.map(k => (
                  <option key={k.id} value={k.id}>{t(k.en, k.ta)}</option>
                ))}
              </select>
            </div>
          )}

          {tab === 'note' && (
            <div>
              <label className="label-text" htmlFor="qa-nkind">{t('Note type', 'குறிப்பு வகை')}</label>
              <select id="qa-nkind" className="field" value={kind} onChange={e => setKind(Number(e.target.value))}>
                {NOTE_KINDS.map(k => (
                  <option key={k.id} value={k.id}>{t(k.en, k.ta)}</option>
                ))}
              </select>
            </div>
          )}

          {tab === 'date' && (
            <div>
              <label className="label-text" htmlFor="qa-dcat">{t('Type', 'வகை')}</label>
              <select id="qa-dcat" className="field" value={dateCategory} onChange={e => setDateCategory(e.target.value)}>
                {DATE_CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>{t(c.en, c.ta)}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {tab === 'habit' && (
          <div>
            <label className="label-text">{t('Scheduled days', 'திட்டமிட்ட நாட்கள்')}</label>
            <div className="flex flex-wrap gap-1.5">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((dLabel, idx) => {
                const active = selectedDays.includes(idx)
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setSelectedDays(prev => (prev.includes(idx) ? prev.filter(x => x !== idx) : [...prev, idx]))
                    }
                    className={`h-9 w-9 rounded-xl text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                        : 'bg-[var(--bg-muted)] text-soft'
                    }`}
                  >
                    {dLabel}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {(tab === 'journal' || tab === 'note' || tab === 'mood') && (
          <div>
            <label className="label-text" htmlFor="qa-body">
              {tab === 'mood' ? t('Optional short note', 'சிறிய குறிப்பு (விருப்பம்)') : t('Content', 'உள்ளடக்கம்')}
            </label>
            <textarea
              id="qa-body"
              rows={tab === 'mood' ? 2 : 4}
              className="field resize-none"
              value={body}
              onChange={e => setBody(e.target.value)}
              placeholder={t('Write freely — this stays private to your account.', 'சுதந்திரமாக எழுதுங்கள் — இது உங்கள் கணக்கிற்கு மட்டுமே தனிப்பட்டது.')}
            />
          </div>
        )}

        {formError && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-200">
            {formError}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button type="button" variant="outline" className="px-4 py-2 text-sm" onClick={onClose}>
            {t('Cancel', 'ரத்து')}
          </Button>
          <Button type="submit" disabled={busy} className="px-5 py-2 text-sm">
            {busy ? t('Saving...', 'சேமிக்கிறது...') : t('Save', 'சேமி')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

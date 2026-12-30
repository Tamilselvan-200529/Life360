import React, { useMemo, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Badge, Card, PageHeader } from '../components/ui/primitives'
import { Button } from '../components/ui/button'
import { usePlatform } from '../platform'
import { MOODS, MONTHS } from '../content'
import { clampDay, monthDays, moodCounts } from '../model'

export function MoodPage() {
  const { user, data, today, t, save, remove, showNotice } = usePlatform()
  const [selectedDay, setSelectedDay] = useState(today)
  const existing = useMemo(() => data.mood_logs.find(m => m.day === selectedDay) ?? null, [data.mood_logs, selectedDay])
  const [note, setNote] = useState(existing?.note??'')
  const [selectedMood, setSelectedMood] = useState<number | null>(existing?.mood ?? null)

  const counts = useMemo(() => moodCounts(data.mood_logs), [data.mood_logs])
  const logMap = useMemo(() => new Map(data.mood_logs.map(m => [m.day, m])), [data.mood_logs])

  function selectDay(day: string) {
    setSelectedDay(day)
    const entry = logMap.get(day)
    setSelectedMood(entry ? entry.mood : null)
    setNote(entry?.note || '')
  }

  async function saveMood(moodId: number) {
    if (!user) return
    const now = new Date().toISOString()
    const current = logMap.get(selectedDay)
    const res = await save('mood_logs', {
      id: current?.id || crypto.randomUUID(),
      user_id: user.id,
      created_at: current?.created_at || now,
      updated_at: now,
      day: clampDay(selectedDay),
      mood: moodId,
      note: note.trim()
    })
    if (res.ok) {
      setSelectedMood(moodId)
      showNotice(t(`Mood saved for ${selectedDay}.`, `${selectedDay} மனநிலை சேமிக்கப்பட்டது.`))
    }
  }

  async function clearMood() {
    const current = logMap.get(selectedDay)
    if (!current) return
    if(!(await remove('mood_logs', current)).ok)return
    setSelectedMood(null)
    setNote('')
    showNotice(t('Mood entry removed.', 'மனநிலை பதிவு நீக்கப்பட்டது.'))
  }

  const recentLogs = useMemo(
    () => [...data.mood_logs].sort((a, b) => b.day.localeCompare(a.day)).slice(0, 14),
    [data.mood_logs]
  )

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('Honest check-ins', 'உண்மையான பதிவுகள்')}
        title={t('Mood Tracker', 'மனநிலை கண்காணிப்பு')}
        subtitle={t('Log one mood per day. Unlogged days stay blank — never inferred from journal text.', 'நாளுக்கு ஒரு மனநிலை மட்டும். பதிவு செய்யாத நாட்கள் எப்போதும் வெற்றாகவே இருக்கும்.')}
      />

      {/* Interactive Check-in Card */}
      <Card className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-medium">{t('How was this day?', 'இந்த நாள் எப்படி இருந்தது?')}</h2>
            <p className="text-xs text-muted">{selectedDay} · {existing ? t('Logged — tap to update', 'பதிவாகியுள்ளது — மாற்றத் தட்டவும்') : t('Not logged yet', 'இன்னும் பதிவு செய்யப்படவில்லை')}</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="date"
              min="2027-01-01"
              max="2027-12-31"
              className="field py-1.5 text-xs w-auto"
              value={selectedDay}
              onChange={e => selectDay(clampDay(e.target.value))}
            />
            {existing && (
              <Button type="button" variant="outline" className="px-3 py-1.5 text-xs text-rose-600" onClick={() => void clearMood()}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {MOODS.map(m => {
            const active = (existing?.mood ?? selectedMood) === m.id && existing !== null
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => void saveMood(m.id)}
                className={`flex flex-col items-center gap-2 rounded-2xl border p-4 transition-all ${
                  active
                    ? 'border-2 border-[var(--primary)] ring-2 ring-[var(--primary)]/25 shadow-soft scale-[1.02]'
                    : 'border-[var(--border)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-muted)]'
                }`}
                style={active ? { backgroundColor: m.bg } : undefined}
              >
                <span className="text-3xl" aria-hidden="true">{m.emoji}</span>
                <span className={`text-sm font-semibold ${active ? 'text-[#202922]' : 'text-[var(--text)]'}`}>{t(m.en, m.ta)}</span>
              </button>
            )
          })}
        </div>

        <div>
          <label className="label-text" htmlFor="mood-note">{t('Optional short note for this day', 'இந்த நாளுக்கான சிறிய குறிப்பு (விருப்பம்)')}</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="mood-note"
              className="field text-sm"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder={t('What shaped your day?', 'உங்கள் நாளை உருவாக்கியது எது?')}
            />
            {existing && (
              <Button type="button" variant="outline" className="px-4 py-2 text-xs shrink-0" onClick={() => void saveMood(existing.mood)}>
                {t('Update note', 'குறிப்பைப் புதுப்பி')}
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Distribution Summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {MOODS.map((m, idx) => (
          <Card key={m.id} className="p-4 text-center">
            <span className="text-xl" aria-hidden="true">{m.emoji}</span>
            <p className="mt-1 font-display text-2xl font-semibold">{counts[idx]}</p>
            <p className="text-xs text-muted">{t(m.en, m.ta)}</p>
          </Card>
        ))}
      </div>

      {/* Year in Pixels Foundation Grid (Data Readiness for Day 2) */}
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-medium">{t('2027 Mood Pixels (Foundation)', '2027 மனநிலை பிக்சல்கள்')}</h2>
            <p className="text-xs text-muted">{t('Prepared for Day 2 Year in Pixels — blank squares strictly mean no mood logged.', 'நாள் 2-க்கான தரவு அடித்தளம் — வெற்று கட்டங்கள் பதிவு செய்யாத நாட்களைக் குறிக்கும்.')}</p>
          </div>
          <Badge tone="neutral">{data.mood_logs.length}/365 {t('logged', 'பதிவு')}</Badge>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="grid grid-cols-12 gap-2 min-w-[680px]">
            {MONTHS.map(m => {
              const days = monthDays(m.index)
              return (
                <div key={m.index} className="space-y-1">
                  <p className="text-[10px] font-bold text-center text-muted">{m.shortEn}</p>
                  {days.map(d => {
                    const log = logMap.get(d)
                    const color = log ? MOODS[log.mood].color : undefined
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => selectDay(d)}
                        title={`${d}: ${log ? MOODS[log.mood].en : 'Not logged'}`}
                        className={`h-3 w-full rounded-[3px] transition-transform hover:scale-125 ${
                          log ? '' : 'bg-[var(--bg-muted)] border border-[var(--border)]'
                        } ${d === selectedDay ? 'ring-1 ring-[var(--text)]' : ''}`}
                        style={color ? { backgroundColor: color } : undefined}
                        aria-label={`${d} mood`}
                      />
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      </Card>

      {/* Recent mood history */}
      {recentLogs.length > 0 && (
        <Card>
          <h2 className="font-display text-xl font-medium mb-3">{t('Recent History', 'சமீபத்திய வரலாறு')}</h2>
          <div className="space-y-2">
            {recentLogs.map(log => {
              const m = MOODS[log.mood]
              return (
                <div key={log.id} className="flex items-center justify-between gap-3 rounded-xl bg-[var(--bg-muted)]/55 px-3.5 py-2.5 text-sm">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg">{m.emoji}</span>
                    <div className="min-w-0">
                      <p className="font-semibold text-xs">{t(m.en, m.ta)} · <span className="text-muted font-normal">{log.day}</span></p>
                      {log.note && <p className="text-xs text-soft truncate">{log.note}</p>}
                    </div>
                  </div>
                  <button type="button" onClick={() => selectDay(log.day)} className="text-xs font-semibold text-[var(--primary)] hover:underline">
                    {t('Edit', 'திருத்து')}
                  </button>
                </div>
              )
            })}
          </div>
        </Card>
      )}
    </div>
  )
}

import React, { useMemo, useState } from 'react'
import {
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit2,
  History,
  Plus,
  Star,
  Trash2
} from 'lucide-react'
import { Badge, Card, EmptyState, Modal, PageHeader } from '../components/ui/primitives'
import { Button } from '../components/ui/button'
import { usePlatform } from '../platform'
import { PRIORITIES } from '../content'
import {
  add,
  clampDay,
  formatDisplayDate,
  formatTimeShort,
  isValidTimeRange,
  rank,
  weekDays,
  type Task
} from '../model'

export function PlannerPage() {
  const { user, data, today, lang, timezone, t, save, remove, showNotice } = usePlatform()
  const [view, setView] = useState<'daily' | 'weekly'>('daily')
  const [selectedDay, setSelectedDay] = useState(today)
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Task | null>(null)
  const [showHistory, setShowHistory] = useState(false)

  const [title, setTitle] = useState('')
  const [day, setDay] = useState(selectedDay)
  const [priority, setPriority] = useState(1)
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [notes, setNotes] = useState('')
  const [isTopThree, setIsTopThree] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  const currentWeek = useMemo(() => weekDays(selectedDay), [selectedDay])

  const dayTasks = useMemo(() => {
    return data.tasks
      .filter(x => x.day === selectedDay)
      .filter(x => (filter === 'pending' ? !x.completed_at : filter === 'completed' ? Boolean(x.completed_at) : true))
      .sort(rank)
  }, [data.tasks, selectedDay, filter])

  const allPending = useMemo(
    () => data.tasks.filter(x => !x.completed_at).sort((a, b) => a.day.localeCompare(b.day) || rank(a, b)),
    [data.tasks]
  )

  const recentHistory = useMemo(
    () => [...data.task_history].sort((a, b) => b.created_at.localeCompare(a.created_at)),
    [data.task_history]
  )

  function openCreate(targetDay = selectedDay) {
    setEditing(null)
    setTitle('')
    setDay(targetDay)
    setPriority(1)
    setStartTime('')
    setEndTime('')
    setNotes('')
    setIsTopThree(false)
    setErr(null)
    setModalOpen(true)
  }

  function openEdit(task: Task) {
    setEditing(task)
    setTitle(task.title)
    setDay(task.day)
    setPriority(task.priority)
    setStartTime(task.start_time?.slice(0,5) || '')
    setEndTime(task.end_time?.slice(0,5) || '')
    setNotes(task.notes || '')
    setIsTopThree(Boolean(task.is_top_three))
    setErr(null)
    setModalOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return
    if (!title.trim()) {
      setErr(t('Task title is required.', 'பணி தலைப்பு அவசியம்.'))
      return
    }
    const s = startTime.trim() || null
    const en = endTime.trim() || null
    if (!isValidTimeRange(s, en)) {
      setErr(t('End time must be after start time.', 'முடிவு நேரம் தொடக்க நேரத்திற்குப் பிறகு இருக்க வேண்டும்.'))
      return
    }
    const now = new Date().toISOString()
    const row: Task = {
      id: editing?.id || crypto.randomUUID(),
      user_id: user.id,
      created_at: editing?.created_at || now,
      updated_at: now,
      title: title.trim(),
      day: clampDay(day || selectedDay),
      priority,
      start_time: s,
      end_time: en,
      completed_at: editing?.completed_at ?? null,
      notes: notes.trim(),
      is_top_three: isTopThree
    }
    const res = await save('tasks', row)
    if (!res.ok) {
      setErr(res.error || t('Could not save task.', 'பணியைச் சேமிக்க முடியவில்லை.'))
      return
    }
    setModalOpen(false)
    showNotice(editing ? t('Task updated.', 'பணி புதுப்பிக்கப்பட்டது.') : t('Task added.', 'பணி சேர்க்கப்பட்டது.'))
  }

  async function quickReschedule(task: Task, newDay: string) {
    if(!(await save('tasks', { ...task, day: clampDay(newDay) })).ok)return
    showNotice(t(`Rescheduled to ${clampDay(newDay)}.`, `${clampDay(newDay)} தேதிக்கு மாற்றப்பட்டது.`))
  }

  async function toggleTopThree(task: Task) {
    const starredToday = data.tasks.filter(x => x.day === task.day && x.is_top_three && x.id !== task.id)
    if (!task.is_top_three && starredToday.length >= 3) {
      showNotice(t('Top 3 is full for this day — unstar one first.', 'இந்த நாளின் முக்கிய 3 நிரம்பிவிட்டது — முதலில் ஒன்றை நீக்குங்கள்.'))
      return
    }
    await save('tasks', { ...task, is_top_three: !task.is_top_three })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('Daily & Weekly', 'தினசரி & வாராந்திர')}
        title={t('Task Planner', 'பணித் திட்டமிடல்')}
        subtitle={t('Plan with calm focus, optional time blocks, and full rescheduling history.', 'அமைதியான கவனம், நேரத் திட்டமிடல் மற்றும் மாற்று வரலாற்றுடன் பணிகளை நிர்வகிக்கவும்.')}
        action={
          <>
            <Button variant="outline" className="px-3.5 py-2 text-xs font-semibold" onClick={() => setShowHistory(v => !v)}>
              <History className="h-3.5 w-3.5" />
              {t('History', 'வரலாறு')} ({data.task_history.length})
            </Button>
            <Button onClick={() => openCreate()} className="px-4 py-2 text-sm font-semibold">
              <Plus className="h-4 w-4" />
              {t('New Task', 'புதிய பணி')}
            </Button>
          </>
        }
      />

      {/* View Switcher & Date Navigation */}
      <div className="surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-[var(--bg-muted)] p-1">
            {(['daily', 'weekly'] as const).map(v => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  view === v ? 'bg-[var(--bg-elevated)] text-[var(--text)] shadow-sm' : 'text-muted'
                }`}
              >
                {v === 'daily' ? t('Daily', 'தினசரி') : t('Weekly', 'வாராந்திர')}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSelectedDay(today)}
            className="outline-btn rounded-xl px-3 py-1.5 text-xs font-semibold"
          >
            {t('Today', 'இன்று')}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={(view==='weekly'?currentWeek[0]:selectedDay)==='2027-01-01'}
            onClick={() => setSelectedDay(clampDay(add(selectedDay, view === 'weekly' ? -7 : -1)))}
            className="outline-btn flex h-9 w-9 items-center justify-center rounded-xl"
            aria-label="Previous"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <input
            type="date"
            min="2027-01-01"
            max="2027-12-31"
            className="field py-1.5 text-xs w-auto"
            value={selectedDay}
            onChange={e => setSelectedDay(clampDay(e.target.value))}
          />
          <button
            type="button"
            disabled={(view==='weekly'?currentWeek.at(-1):selectedDay)==='2027-12-31'}
            onClick={() => setSelectedDay(clampDay(add(selectedDay, view === 'weekly' ? 7 : 1)))}
            className="outline-btn flex h-9 w-9 items-center justify-center rounded-xl"
            aria-label="Next"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filters (Daily View) */}
      {view === 'daily' && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-medium">{formatDisplayDate(selectedDay, lang)}</h2>
          <div className="flex gap-1.5">
            {(['all', 'pending', 'completed'] as const).map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  filter === f ? 'bg-[var(--primary)] text-[var(--primary-fg)]' : 'bg-[var(--bg-muted)] text-soft'
                }`}
              >
                {f === 'all' ? t('All', 'அனைத்தும்') : f === 'pending' ? t('Pending', 'நிலுவை') : t('Completed', 'முடித்தவை')}
              </button>
            ))}
          </div>
        </div>
      )}

      {view === 'daily' ? (
        dayTasks.length === 0 ? (
          <EmptyState
            icon={<CalendarClock className="h-6 w-6" />}
            title={t('No tasks for this view', 'இந்தப் பார்வையில் பணிகள் இல்லை')}
            description={t('Add a task with optional time blocking or mark your top three priorities.', 'விருப்பமான நேரத் திட்டமிடலுடன் பணியைச் சேர்க்கவும்.')}
            action={
              <Button onClick={() => openCreate()} className="px-4 py-2 text-sm">
                <Plus className="h-4 w-4" /> {t('Add Task', 'பணி சேர்க்க')}
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {dayTasks.map(task => {
              const pri = PRIORITIES[task.priority] ?? PRIORITIES[1]
              return (
                <Card key={task.id} className="p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => void save('tasks', { ...task, completed_at: task.completed_at ? null : new Date().toISOString() })}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      task.completed_at
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]'
                        : 'border-[var(--border-strong)] bg-[var(--bg-elevated)]'
                    }`}
                    aria-label={task.completed_at ? 'Reopen task' : 'Complete task'}
                  >
                    {task.completed_at && <Check className="h-3.5 w-3.5" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={`text-sm font-semibold ${task.completed_at ? 'line-through text-muted' : ''}`}>
                        {task.title}
                      </p>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${pri.bg}`}>
                        {t(pri.en, pri.ta)}
                      </span>
                      {task.is_top_three && <Badge tone="gold">{t('Top 3', 'முக்கிய 3')}</Badge>}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted">
                      {task.start_time && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatTimeShort(task.start_time)}
                          {task.end_time ? ` – ${formatTimeShort(task.end_time)}` : ''}
                        </span>
                      )}
                      {task.completed_at && (
                        <span>{t('Completed:', 'முடித்த நேரம்:')} {new Date(task.completed_at).toLocaleString(lang==='ta'?'ta-IN':'en-IN',{timeZone:timezone})}</span>
                      )}
                    </div>
                    {task.notes && <p className="mt-1 text-xs text-soft">{task.notes}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void toggleTopThree(task)}
                      className={`outline-btn flex h-8 w-8 items-center justify-center rounded-lg ${task.is_top_three ? 'text-[#D4A373]' : ''}`}
                      title={t('Toggle Top 3', 'முக்கிய 3')}
                      aria-label="Toggle top 3"
                    >
                      <Star className="h-3.5 w-3.5" fill={task.is_top_three ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      disabled={task.day==='2027-12-31'} onClick={() => void quickReschedule(task, add(task.day, 1))}
                      className="outline-btn rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                      title={t('Move to tomorrow', 'நாளைக்கு மாற்று')}
                    >
                      +1d
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(task)}
                      className="outline-btn flex h-8 w-8 items-center justify-center rounded-lg"
                      aria-label="Edit task"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void remove('tasks', task)}
                      className="outline-btn flex h-8 w-8 items-center justify-center rounded-lg text-rose-600"
                      aria-label="Delete task"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </Card>
              )
            })}
          </div>
        )
      ) : (
        /* Weekly Calendar View */
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {currentWeek.map(d => {
            const list = data.tasks.filter(x => x.day === d).sort(rank)
            const isToday = d === today
            return (
              <Card key={d} className={`p-3.5 flex flex-col gap-2 min-h-[160px] ${isToday ? 'ring-2 ring-[var(--primary)]' : ''}`}>
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                  <div>
                    <p className="text-[11px] font-semibold text-muted">{new Date(`${d}T00:00:00Z`).toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', { weekday: 'short', timeZone: 'UTC' })}</p>
                    <p className="font-display text-lg font-medium">{Number(d.slice(8))}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCreate(d)}
                    className="outline-btn flex h-7 w-7 items-center justify-center rounded-lg"
                    aria-label={`Add task on ${d}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                {list.length === 0 ? (
                  <p className="text-[11px] text-muted pt-1">{t('Open day', 'காலி நாள்')}</p>
                ) : (
                  <div className="space-y-1.5">
                    {list.map(task => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => openEdit(task)}
                        className={`w-full rounded-lg border border-[var(--border)] px-2 py-1.5 text-left text-[11px] leading-snug transition-colors hover:bg-[var(--bg-muted)] ${
                          task.completed_at ? 'line-through text-muted opacity-75' : 'font-medium'
                        }`}
                      >
                        {task.title}
                      </button>
                    ))}
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}

      {/* Pending Backlog Across Year */}
      {allPending.length > 0 && (
        <Card>
          <h3 className="font-display text-lg font-medium mb-3">
            {t('All Pending Tasks', 'அனைத்து நிலுவைப் பணிகள்')} ({allPending.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {allPending.slice(0, 12).map(task => (
              <button
                key={task.id}
                type="button"
                onClick={() => { setSelectedDay(task.day); setView('daily') }}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg-muted)]/50 px-3 py-1.5 text-xs hover:bg-[var(--bg-muted)]"
              >
                <span className="font-semibold">{task.title}</span>{' '}
                <span className="text-muted">· {task.day.slice(5)}</span>
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Task History Audit Panel */}
      {showHistory && (
        <Card>
          <h3 className="font-display text-lg font-medium mb-3">
            {t('Task Completion & Reschedule History', 'பணி நிறைவு மற்றும் மாற்று வரலாறு')}
          </h3>
          {recentHistory.length === 0 ? (
            <p className="text-sm text-muted">{t('No task events logged yet. This powers Monthly Wrapped calculations.', 'பணி நிகழ்வுகள் இன்னும் இல்லை. இது மாதாந்திர ரேப்பிற்குப் பயன்படும்.')}</p>
          ) : (
            <div className="space-y-2 text-xs">
              {recentHistory.map(h => {
                const task = data.tasks.find(x => x.id === h.task_id)
                return (
                  <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[var(--bg-muted)]/55 px-3 py-2">
                    <span className="font-medium">{task?.title || t('Deleted task', 'நீக்கப்பட்ட பணி')}</span>
                    <div className="flex items-center gap-2">
                      <Badge tone={h.event === 'completed' ? 'sage' : h.event === 'rescheduled' ? 'gold' : 'neutral'}>
                        {h.event==='completed'?t('Completed','முடிந்தது'):h.event==='rescheduled'?t('Rescheduled','தேதி மாற்றப்பட்டது'):t('Reopened','மீண்டும் திறக்கப்பட்டது')}
                      </Badge>
                      <span className="text-muted">{h.old_day !== h.new_day ? `${h.old_day} → ${h.new_day}` : h.new_day}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      )}

      {/* Create/Edit Task Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('Edit Task', 'பணியைத் திருத்து') : t('Create Task', 'புதிய பணி')}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text" htmlFor="t-title">{t('Task title', 'பணி தலைப்பு')}</label>
            <input id="t-title" className="field" value={title} onChange={e => setTitle(e.target.value)} required />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="label-text" htmlFor="t-day">{t('Due date', 'தேதி')}</label>
              <input id="t-day" type="date" min="2027-01-01" max="2027-12-31" className="field" value={day} onChange={e => setDay(e.target.value)} />
            </div>
            <div>
              <label className="label-text" htmlFor="t-pri">{t('Priority', 'முன்னுரிமை')}</label>
              <select id="t-pri" className="field" value={priority} onChange={e => setPriority(Number(e.target.value))}>
                {PRIORITIES.map(p => <option key={p.id} value={p.id}>{t(p.en, p.ta)}</option>)}
              </select>
            </div>
            <div>
              <label className="label-text" htmlFor="t-start">{t('Start time (optional)', 'தொடக்க நேரம் (விருப்பம்)')}</label>
              <input id="t-start" type="time" className="field" value={startTime} onChange={e => setStartTime(e.target.value)} />
            </div>
            <div>
              <label className="label-text" htmlFor="t-end">{t('End time (optional)', 'முடிவு நேரம் (விருப்பம்)')}</label>
              <input id="t-end" type="time" className="field" value={endTime} onChange={e => setEndTime(e.target.value)} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
            <input type="checkbox" checked={isTopThree} onChange={e => setIsTopThree(e.target.checked)} className="h-4 w-4 accent-[#52796F]" />
            {t("Pin to today's Top 3 Priorities", 'முக்கிய 3 பணிகளில் சேர்')}
          </label>
          <div>
            <label className="label-text" htmlFor="t-notes">{t('Notes (optional)', 'குறிப்புகள் (விருப்பம்)')}</label>
            <textarea id="t-notes" rows={2} className="field resize-none" value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
          {err && <p className="text-xs font-medium text-rose-600">{err}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" className="px-4 py-2 text-sm" onClick={() => setModalOpen(false)}>{t('Cancel', 'ரத்து')}</Button>
            <Button type="submit" className="px-5 py-2 text-sm">{t('Save Task', 'சேமி')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

import React, { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Plus, Check, Sparkles, CalendarDays, Trash2 } from 'lucide-react'
import { Badge, Card, ProgressBar } from '../components/ui/primitives'
import { Button } from '../components/ui/button'
import { usePlatform } from '../platform'
import { DATE_CATEGORIES, MONTHS, WEEKDAYS_SHORT } from '../content'
import { monthDays, pad, percent, rank, scheduled, weekday } from '../model'

export function MonthlyPage(){
  const {month}=useParams()
  return <MonthChapter key={month}/>
}

function MonthChapter(){
  const { month: monthParam } = useParams()
  const navigate = useNavigate()
  const { user, data, today, lang, t, save, remove, showNotice } = usePlatform()

  const parsed = Number(monthParam)
  const monthIdx = Number.isInteger(parsed) && parsed >= 1 && parsed <= 12 ? parsed : Number(today.slice(5, 7))
  const chapter = MONTHS[monthIdx - 1]
  const days = useMemo(() => monthDays(monthIdx), [monthIdx])
  const leadingBlanks = weekday(days[0])
  const prefix = `2027-${pad(monthIdx)}-`

  const [selectedDay, setSelectedDay] = useState(days.includes(today) ? today : days[0])
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [dateId,setDateId]=useState<string|null>(null)
  const [newDateTitle, setNewDateTitle] = useState('')
  const [newDateDay, setNewDateDay] = useState(days[0])
  const [newDateCat, setNewDateCat] = useState('personal')
  const [noteBody, setNoteBody] = useState<string|null>(null)
  const [noteSavedMsg, setNoteSavedMsg] = useState('')

  const monthTasks = useMemo(
    () => data.tasks.filter(x => x.day.startsWith(prefix)).sort(rank),
    [data.tasks, prefix]
  )
  const monthCompleted = monthTasks.filter(x => Boolean(x.completed_at)).length
  const monthProgress = percent(monthCompleted, monthTasks.length)

  const monthGoals = useMemo(
    () => data.goals.filter(g => !g.archived && (g.month === monthIdx || (!g.month && g.deadline.startsWith(prefix)))),
    [data.goals, monthIdx, prefix]
  )

  const monthDates = useMemo(
    () => data.important_dates.filter(d => d.day.startsWith(prefix)).sort((a, b) => a.day.localeCompare(b.day)),
    [data.important_dates, prefix]
  )

  const monthNoteKey = `2027-${pad(monthIdx)}-01`
  const existingMonthNote = useMemo(
    () => data.notes.find(n => n.kind === 5 && n.day === monthNoteKey) ?? null,
    [data.notes, monthNoteKey]
  )

  const currentNoteValue = noteBody ?? (existingMonthNote?.body || '')

  const selectedDayTasks = useMemo(
    () => monthTasks.filter(x => x.day === selectedDay),
    [monthTasks, selectedDay]
  )

  async function addQuickTask(e: React.FormEvent) {
    e.preventDefault()
    if (!user || !newTaskTitle.trim()) return
    const now = new Date().toISOString()
    const result=await save('tasks', {
      id: crypto.randomUUID(), user_id: user.id, created_at: now, updated_at: now,
      title: newTaskTitle.trim(), day: selectedDay.startsWith(prefix) ? selectedDay : days[0],
      priority: 1, start_time: null, end_time: null, completed_at: null
    })
    if(result.ok)setNewTaskTitle('')
  }

  async function addImportantDate(e: React.FormEvent) {
    e.preventDefault()
    if (!user || !newDateTitle.trim()) return
    const now = new Date().toISOString()
    const editing=data.important_dates.find(d=>d.id===dateId)
    const result=await save('important_dates', {
      id: editing?.id??crypto.randomUUID(), user_id: user.id, created_at: editing?.created_at??now, updated_at: now,
      title: newDateTitle.trim(), day: newDateDay.startsWith(prefix) ? newDateDay : days[0], category: newDateCat
    })
    if(!result.ok)return
    setNewDateTitle('')
    setDateId(null)
    showNotice(t('Important date saved.', 'முக்கிய தேதி சேமிக்கப்பட்டது.'))
  }

  async function saveMonthNote() {
    if (!user) return
    const content = currentNoteValue.trim()
    if (!content) { if(existingMonthNote && (await remove('notes',existingMonthNote)).ok)setNoteBody(null);return }
    const now = new Date().toISOString()
    const result=await save('notes', {
      id: existingMonthNote?.id || crypto.randomUUID(),
      user_id: user.id,
      created_at: existingMonthNote?.created_at || now,
      updated_at: now,
      title: `${chapter.en} 2027 Notes`,
      body: content,
      day: monthNoteKey,
      kind: 5
    })
    if(!result.ok)return
    setNoteSavedMsg(t('Saved', 'சேமிக்கப்பட்டது'))
    window.setTimeout(() => setNoteSavedMsg(''), 2500)
  }

  function goMonth(idx: number) {
    setNoteBody(null)
    setDateId(null)
    setNewDateTitle('')
    setNewTaskTitle('')
    const targetDays = monthDays(idx)
    setSelectedDay(targetDays.includes(today) ? today : targetDays[0])
    setNewDateDay(targetDays[0])
    navigate(`/months/${idx}`)
  }

  return (
    <div className="space-y-6">
      {/* 12-Month Selector Strip */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {MONTHS.map(m => (
          <button
            key={m.index}
            type="button"
            onClick={() => goMonth(m.index)}
            className={`shrink-0 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
              m.index === monthIdx
                ? 'text-white shadow-soft'
                : 'bg-[var(--bg-elevated)] border border-[var(--border)] text-soft hover:bg-[var(--bg-muted)]'
            }`}
            style={m.index === monthIdx ? { backgroundColor: m.accent } : undefined}
          >
            {t(m.shortEn, m.ta)}
          </button>
        ))}
      </div>

      {/* Chapter Banner with unique theme & exact dialogue */}
      <div className="overflow-hidden rounded-3xl p-6 sm:p-8 text-white shadow-card" style={{ background: chapter.gradient }}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
              {t(`Chapter ${chapter.mottoSymbol} · 2027`, `அத்தியாயம் ${chapter.mottoSymbol} · 2027`)}
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-medium">
              {t(chapter.en, chapter.ta)} — {t(chapter.themeEn, chapter.themeTa)}
            </h1>
            <p className="mt-2 font-display text-lg sm:text-xl text-white/95 italic">
              “{t(chapter.dialogueEn, chapter.dialogueTa)}”
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={monthIdx === 1}
              onClick={() => goMonth(monthIdx - 1)}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-40"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              disabled={monthIdx === 12}
              onClick={() => goMonth(monthIdx + 1)}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-40"
              aria-label="Next month"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mt-6 max-w-md">
          <div className="flex items-center justify-between text-xs text-white/85 mb-1.5">
            <span>{t('Monthly Task Progress', 'மாத பணி முன்னேற்றம்')}</span>
            <span>{monthTasks.length ? `${monthCompleted}/${monthTasks.length} (${monthProgress}%)` : t('No tasks yet', 'பணிகள் இல்லை')}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-white transition-all duration-500" style={{ width: `${monthProgress}%` }} />
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Actual 2027 Monthly Calendar */}
        <Card className="lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-medium">
              {t(`${chapter.en} 2027 Calendar`, `${chapter.ta} 2027 நாட்காட்டி`)}
            </h2>
            <span className="text-xs text-muted">{days.length} {t('days', 'நாட்கள்')}</span>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {WEEKDAYS_SHORT[lang].map(w => (
              <div key={w} className="py-1 text-center text-[11px] font-semibold text-muted">{w}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: leadingBlanks }).map((_, i) => (
              <div key={`b-${i}`} className="aspect-square" />
            ))}
            {days.map(d => {
              const count = monthTasks.filter(x => x.day === d).length
              const hasDate = monthDates.some(x => x.day === d)
              const hasMood = data.mood_logs.some(x => x.day === d)
              const isSelected = d === selectedDay
              const isToday = d === today
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDay(d)}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                    isSelected
                      ? 'text-white border-transparent shadow-soft'
                      : isToday
                      ? 'border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--text)]'
                      : 'border-[var(--border)] hover:bg-[var(--bg-muted)]'
                  }`}
                  style={isSelected ? { backgroundColor: chapter.accent } : undefined}
                >
                  <span>{Number(d.slice(8))}</span>
                  <div className="mt-0.5 flex items-center gap-0.5 h-1.5">
                    {count > 0 && <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-[#52796F]'}`} />}
                    {hasDate && <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-[#F5EADE]' : 'bg-[#D4A373]'}`} />}
                    {hasMood && <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-white/70' : 'bg-[#6E9A62]'}`} />}
                  </div>
                </button>
              )
            })}
          </div>

          <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-muted">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#52796F]" /> {t('Tasks', 'பணிகள்')}</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#D4A373]" /> {t('Important date', 'முக்கிய தேதி')}</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#6E9A62]" /> {t('Mood logged', 'மனநிலை')}</span>
          </div>

          {/* Selected Day Tasks */}
          <div className="mt-5 border-t border-[var(--border)] pt-4">
            <h3 className="text-sm font-semibold mb-2.5">{selectedDay} · {t('Tasks', 'பணிகள்')}</h3>
            <form onSubmit={addQuickTask} className="mb-3 flex gap-2">
              <input
                className="field py-2 text-sm"
                value={newTaskTitle}
                onChange={e => setNewTaskTitle(e.target.value)}
                placeholder={t(`Add task for ${selectedDay}...`, `${selectedDay} பணி சேர்க்க...`)}
              />
              <Button type="submit" className="px-4 py-2 text-xs shrink-0">
                <Plus className="h-4 w-4" /> {t('Add', 'சேர்')}
              </Button>
            </form>
            {selectedDayTasks.length === 0 ? (
              <p className="text-xs text-muted">{t('No tasks for this day.', 'இந்த நாளில் பணிகள் இல்லை.')}</p>
            ) : (
              <div className="space-y-2">
                {selectedDayTasks.map(task => (
                  <div key={task.id} className="flex items-center gap-2.5 rounded-xl bg-[var(--bg-muted)]/55 px-3 py-2 text-sm">
                    <button
                      type="button"
                      onClick={() => void save('tasks', { ...task, completed_at: task.completed_at ? null : new Date().toISOString() })}
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        task.completed_at ? 'bg-[var(--primary)] border-[var(--primary)] text-white' : 'border-[var(--border-strong)] bg-[var(--bg-elevated)]'
                      }`}
                    >
                      {task.completed_at && <Check className="h-2.5 w-2.5" />}
                    </button>
                    <span className={`flex-1 ${task.completed_at ? 'line-through text-muted' : ''}`}>{task.title}</span>
                    <button type="button" onClick={() => void remove('tasks', task)} className="text-muted hover:text-rose-600" aria-label="Delete task">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="mt-4 pt-4 border-t border-[var(--border)]">
            <h3 className="text-sm font-semibold">{t('Scheduled habits','திட்டமிட்ட பழக்கங்கள்')}</h3>
            {data.habits.every(h=>!scheduled(h,selectedDay))&&<Link className="text-sm text-[var(--primary)]" to="/habits">{t('Plan a habit','பழக்கத்தை உருவாக்கு')}</Link>}
            {data.habits.filter(h=>scheduled(h,selectedDay)).map(h=>{
              const log=data.habit_logs.find(l=>l.day===selectedDay&&l.habit_id===h.id)
              return <label key={h.id} className="flex items-center gap-3 py-3 text-sm">
                <input type="checkbox" checked={!!log} disabled={selectedDay>today} onChange={()=>{
                  if(!user)return
                  if(log){void remove('habit_logs',log);return}
                  const now=new Date().toISOString()
                  void save('habit_logs',{id:crypto.randomUUID(),user_id:user.id,habit_id:h.id,day:selectedDay,created_at:now,updated_at:now})
                }}/>{h.title}
              </label>
            })}
          </div>
        </Card>

        {/* Right Side: Goals, Important Dates, Notes, Future Wrapped Slot */}
        <div className="lg:col-span-5 space-y-6">
          {/* Monthly Goals & Top Priorities */}
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-xl font-medium">{t('Monthly Goals', 'மாத இலக்குகள்')}</h2>
              <Link to="/goals" className="text-xs font-semibold text-[var(--primary)] hover:underline">{t('Manage', 'நிர்வகி')}</Link>
            </div>
            {monthGoals.length === 0 ? (
              <p className="text-sm text-muted">{t('Assign a goal to this chapter from Annual Goals.', 'ஆண்டு இலக்குகளிலிருந்து இந்த மாதத்திற்கு இலக்கு ஒதுக்கவும்.')}</p>
            ) : (
              <div className="space-y-3">
                {monthGoals.map(g => (
                  <div key={g.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold truncate">{g.title}</span>
                      <span>{g.progress}%</span>
                    </div>
                    <ProgressBar value={g.progress} color={chapter.accent} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="font-display text-xl font-medium mb-3">{t('Top priorities','முக்கிய பணிகள்')}</h2>
            {monthTasks.every(task=>task.completed_at)&&<p className="text-sm text-muted">{t('No pending tasks this month.','இந்த மாதம் நிலுவைப் பணிகள் இல்லை.')}</p>}
            {monthTasks.filter(task=>!task.completed_at).slice(0,3).map(task=><button key={task.id} className="flex w-full items-center justify-between gap-2 text-sm text-left py-3 border-b border-[var(--border)]" onClick={()=>setSelectedDay(task.day)}><span>{task.title}</span><time>{task.day.slice(-2)}</time></button>)}
          </Card>
          {/* Important Dates */}
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-[var(--primary)]" />
              <h2 className="font-display text-xl font-medium">{t('Important Dates', 'முக்கிய தேதிகள்')}</h2>
            </div>
            <form onSubmit={addImportantDate} className="mb-3 space-y-2">
              <input
                className="field py-2 text-sm"
                value={newDateTitle}
                onChange={e => setNewDateTitle(e.target.value)}
                placeholder={t('Birthday, deadline, festival...', 'பிறந்தநாள், கடைசி தேதி...')}
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  min={days[0]}
                  max={days[days.length - 1]}
                  className="field py-1.5 text-xs"
                  value={newDateDay.startsWith(prefix) ? newDateDay : days[0]}
                  onChange={e => setNewDateDay(e.target.value)}
                />
                <select className="field py-1.5 text-xs" value={newDateCat} onChange={e => setNewDateCat(e.target.value)}>
                  {DATE_CATEGORIES.map(c => <option key={c.id} value={c.id}>{t(c.en, c.ta)}</option>)}
                </select>
              </div>
              <Button type="submit" variant="outline" className="w-full py-1.5 text-xs">{dateId?t('Update date','தேதியைப் புதுப்பி'):t('Add Important Date', 'முக்கிய தேதி சேர்')}</Button>
              {dateId&&<button type="button" onClick={()=>{setDateId(null);setNewDateTitle('')}}>{t('Cancel','ரத்து')}</button>}
            </form>
            {monthDates.length === 0 ? (
              <p className="text-xs text-muted">{t('No important dates saved for this month.', 'இந்த மாதத்தில் முக்கிய தேதிகள் இல்லை.')}</p>
            ) : (
              <div className="space-y-1.5">
                {monthDates.map(d => (
                  <div key={d.id} className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-muted)]/60 px-3 py-2 text-xs">
                    <button type="button" className="font-medium truncate underline" title={t('Edit date','தேதியைத் திருத்து')} onClick={()=>{setDateId(d.id);setNewDateTitle(d.title);setNewDateDay(d.day);setNewDateCat(d.category??'personal')}}>{d.title}</button>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-semibold text-[var(--primary)]">{d.day.slice(5)}</span>
                      <button type="button" onClick={() => void remove('important_dates', d)} className="text-muted hover:text-rose-600" aria-label="Delete date">×</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Monthly Personal Notes */}
          <Card>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-display text-xl font-medium">{t('Chapter Notes', 'மாதக் குறிப்புகள்')}</h2>
              {noteSavedMsg && <Badge tone="sage">{noteSavedMsg}</Badge>}
            </div>
            <textarea
              rows={4}
              className="field resize-none text-sm"
              value={currentNoteValue}
              onChange={e => setNoteBody(e.target.value)}
              placeholder={t(`Reflections, intentions, and notes for ${chapter.en}...`, `${chapter.ta} மாதத்திற்கான குறிப்புகள்...`)}
            />
            <div className="mt-2.5 flex justify-end">
              <Button type="button" variant="outline" className="px-4 py-1.5 text-xs" onClick={() => void saveMonthNote()}>
                {t('Save Notes', 'குறிப்பைச் சேமி')}
              </Button>
            </div>
          </Card>

          {/* Reserved Monthly Wrapped Slot */}
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-muted)]/40 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--primary)]">
              <Sparkles className="h-3.5 w-3.5" />
              {t('Monthly Wrapped · Coming soon', 'மாதச் சுருக்கம் · விரைவில்')}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-soft">
              {t(
                `Your ${chapter.en} 2027 recap will unlock automatically on the 1st of the following month using the real tasks, streaks, moods, and notes saved here.`,
                `${chapter.ta} 2027 ரேப் அடுத்த மாத முதல் நாளில் உங்கள் உண்மையான பதிவுகளைக் கொண்டு திறக்கப்படும்.`
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

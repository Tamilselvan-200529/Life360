import React, { useEffect, useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  Check,
  Flame,
  Plus,
  Sparkles,
  Star,
  Target,
  BookOpen,
  Repeat
} from 'lucide-react'
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, Cell } from 'recharts'
import { Badge, Card, EmptyState, ProgressBar } from '../components/ui/primitives'
import { Button } from '../components/ui/button'
import { BotanicalCorner } from '../components/Illustrations'
import { usePlatform } from '../platform'
import { companionLine, GOAL_CATEGORIES, MOODS, MONTHS } from '../content'
import {
  elapsed,
  first,
  formatDisplayDate,
  formatTimeShort,
  last,
  monthDays,
  monthOf,
  percent,
  rank,
  scheduled,
  stats
} from '../model'

export function DashboardPage() {
  const { user, profile, data, today, realToday, timezone, lang, t, save, remove, showNotice } = usePlatform()
  const outlet = useOutletContext<{ openQuickAdd?: () => void }>()
  const [clock, setClock] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setClock(new Date()), 30000)
    return () => window.clearInterval(id)
  }, [])

  const currentMonthIdx = monthOf(today)
  const chapter = MONTHS[currentMonthIdx - 1]
  const mDays = useMemo(() => monthDays(currentMonthIdx), [currentMonthIdx])

  const yearPct = elapsed(first, last, realToday)
  const monthPct = elapsed(mDays[0], mDays[mDays.length - 1], realToday)

  const todayTasks = useMemo(
    () => data.tasks.filter(x => x.day === today).sort(rank),
    [data.tasks, today]
  )
  const topThree = useMemo(() => {
    const starred = todayTasks.filter(x => x.is_top_three)
    if (starred.length) return starred.slice(0, 3)
    return todayTasks.filter(x => !x.completed_at).slice(0, 3)
  }, [todayTasks])

  const activeGoals = useMemo(() => data.goals.filter(g => !g.archived && !g.month), [data.goals])
  const completedGoals = useMemo(() => activeGoals.filter(g => g.progress === 100), [activeGoals])
  const avgGoalProgress = useMemo(() => {
    if (!activeGoals.length) return 0
    return Math.round(activeGoals.reduce((sum, g) => sum + g.progress, 0) / activeGoals.length)
  }, [activeGoals])

  const todayHabits = useMemo(
    () => data.habits.filter(h => scheduled(h, today)),
    [data.habits, today]
  )
  const todayHabitDoneIds = useMemo(
    () => new Set(data.habit_logs.filter(l => l.day === today && todayHabits.some(h=>h.id===l.habit_id)).map(l => l.habit_id)),
    [data.habit_logs, today, todayHabits]
  )

  const habitStatsAll = useMemo(
    () => data.habits.map(h => ({ h, s: stats(h, data.habit_logs, today, currentMonthIdx) })),
    [data.habits, data.habit_logs, today, currentMonthIdx]
  )
  const bestStreak = useMemo(
    () => habitStatsAll.reduce((m, x) => Math.max(m, x.s.current), 0),
    [habitStatsAll]
  )

  const upcomingDates = useMemo(
    () => data.important_dates.filter(d => d.day >= today).sort((a, b) => a.day.localeCompare(b.day)).slice(0, 4),
    [data.important_dates, today]
  )

  const todayMood = useMemo(
    () => data.mood_logs.find(m => m.day === today) ?? null,
    [data.mood_logs, today]
  )

  const recentJournals = useMemo(
    () => [...data.journal_entries].sort((a, b) => b.day.localeCompare(a.day) || b.created_at.localeCompare(a.created_at)).slice(0, 3),
    [data.journal_entries]
  )

  const rescheduledCount = useMemo(
    () => {
      const counts=new Map<string,number>()
      for(const x of data.task_history)if(x.event==='rescheduled')counts.set(x.task_id,(counts.get(x.task_id)??0)+1)
      return Math.max(0,...counts.values())
    },
    [data.task_history]
  )

  const greeting = useMemo(() => {
    const hourStr = new Intl.DateTimeFormat('en-US', { timeZone: timezone, hour: '2-digit', hour12: false }).format(clock)
    const hr = Number(hourStr)
    if (hr < 12) return t('Good morning', 'காலை வணக்கம்')
    if (hr < 17) return t('Good afternoon', 'மதிய வணக்கம்')
    return t('Good evening', 'மாலை வணக்கம்')
  }, [clock, timezone, t])

  const liveTime = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(lang === 'ta' ? 'ta-IN' : 'en-IN', {
        timeZone: timezone,
        hour: 'numeric',
        minute: '2-digit',
        weekday: 'long',
        day: 'numeric',
        month: 'long'
      }).format(clock)
    } catch {
      return formatDisplayDate(today, lang)
    }
  }, [clock, lang, timezone, today])

  const weeklyChartData = useMemo(() => {
    const list: { label: string; completed: number; total: number }[] = []
    for (let i = -3; i <= 3; i++) {
      const d = new Date(`${today}T00:00:00Z`)
      d.setUTCDate(d.getUTCDate() + i)
      const iso = d.toISOString().slice(0, 10)
      if (iso < first || iso > last) continue
      const tasksOnDay = data.tasks.filter(x => x.day === iso)
      const done = tasksOnDay.filter(x => Boolean(x.completed_at)).length
      list.push({ label: iso.slice(8), completed: done, total: tasksOnDay.length })
    }
    return list
  }, [data.tasks, today])

  const companionMsg = companionLine(profile?.personality ?? 0, lang, {
    completedTasks: todayTasks.filter(x => x.completed_at).length,
    totalTasks: todayTasks.length,
    rescheduled: rescheduledCount,
    completedGoals: completedGoals.length,
    totalGoals: activeGoals.length,
    bestStreak
  })

  async function toggleTask(taskId: string) {
    const task = data.tasks.find(x => x.id === taskId)
    if (!task) return
    await save('tasks', { ...task, completed_at: task.completed_at ? null : new Date().toISOString() })
  }

  async function toggleHabit(habitId: string) {
    if (!user) return
    const existing = data.habit_logs.find(l => l.habit_id === habitId && l.day === today)
    if (existing) {
      await remove('habit_logs', existing)
      return
    }
    const now = new Date().toISOString()
    await save('habit_logs', {
      id: crypto.randomUUID(), user_id: user.id, created_at: now, updated_at: now,
      habit_id: habitId, day: today
    })
  }

  async function handleQuickMood(moodId: number) {
    if (!user) return
    const now = new Date().toISOString()
    const result=await save('mood_logs', {
      id: todayMood?.id || crypto.randomUUID(),
      user_id: user.id,
      created_at: todayMood?.created_at || now,
      updated_at: now,
      day: today,
      mood: moodId,
      note: todayMood?.note || ''
    })
    if(result.ok)showNotice(t('Mood logged for today.', 'இன்றைய மனநிலை பதிவு செய்யப்பட்டது.'))
  }

  const displayName = profile?.name || user?.email?.split('@')[0] || t('Friend', 'நண்பரே')

  return (
    <div className="space-y-6">
      {realToday!==today&&<p className="text-sm text-soft">{t('Showing the 2027 planner for ','2027 திட்ட நாள் ')}{formatDisplayDate(today,lang)}</p>}
      {/* Greeting & Chapter Hero */}
      <div className="relative overflow-hidden surface p-6 sm:p-7">
        <BotanicalCorner className="pointer-events-none absolute right-0 top-0 h-32 w-48 opacity-75" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">
              {liveTime} · {timezone}
            </p>
            <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-medium tracking-tight">
              {greeting}, {displayName}.
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-soft">
              <span className="font-semibold" style={{ color: "var(--primary)" }}>
                {t(chapter.en, chapter.ta)} · {t(chapter.themeEn, chapter.themeTa)}
              </span>{' '}
              — “{t(chapter.dialogueEn, chapter.dialogueTa)}”
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => outlet?.openQuickAdd?.()} className="px-4 py-2.5 text-sm font-semibold">
              <Plus className="h-4 w-4" />
              {t('Quick Add', 'விரைவாக சேர்க்க')}
            </Button>
            <Button asChild variant="outline" className="px-4 py-2.5 text-sm font-medium">
              <Link to={`/months/${currentMonthIdx}`}>
                {t('Open Chapter', 'அத்தியாயத்தைத் திற')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Companion message */}
        <div className="relative mt-5 flex items-start gap-2.5 rounded-2xl bg-[var(--bg-muted)]/75 px-4 py-3 text-sm text-[var(--text)]">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
          <p className="leading-relaxed">{companionMsg}</p>
        </div>
      </div>

      {/* Progress Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>{t('2027 Year Progress', '2027 ஆண்டு முன்னேற்றம்')}</span>
            <span className="font-semibold text-[var(--primary)]">{yearPct}%</span>
          </div>
          <p className="mt-2 font-display text-2xl font-semibold">
            {realToday < first ? t('Starts soon', 'தொடங்குகிறது') : `${yearPct}%`}
          </p>
          <ProgressBar value={yearPct} className="mt-3" label="Year progress" />
          <p className="mt-2 text-[11px] text-muted">
            {realToday < first
              ? t(`Countdown from ${realToday}`, `${realToday} முதல் கணக்கு`)
              : `${t('Day', 'நாள்')} ${today}`}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>{t(`${chapter.en} Progress`, `${chapter.ta} முன்னேற்றம்`)}</span>
            <span className="font-semibold" style={{ color: "var(--primary)" }}>{monthPct}%</span>
          </div>
          <p className="mt-2 font-display text-2xl font-semibold">{t(chapter.themeEn, chapter.themeTa)}</p>
          <ProgressBar value={monthPct} color={chapter.accent} className="mt-3" label="Month progress" />
          <p className="mt-2 text-[11px] text-muted">{mDays.length} {t('days in chapter', 'நாட்கள்')}</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>{t('Annual Goals', 'ஆண்டு இலக்குகள்')}</span>
            <Target className="h-4 w-4 text-[var(--primary)]" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold">
            {activeGoals.length ? `${completedGoals.length}/${activeGoals.length}` : '0'}
          </p>
          <ProgressBar value={avgGoalProgress} className="mt-3" label="Average goal progress" />
          <p className="mt-2 text-[11px] text-muted">
            {activeGoals.length
              ? t(`${avgGoalProgress}% average completion`, `சராசரி நிறைவு ${avgGoalProgress}%`)
              : t('No goals created yet', 'இன்னும் இலக்குகள் இல்லை')}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>{t('Habit Streak', 'பழக்கத் தொடர்ச்சி')}</span>
            <Flame className="h-4 w-4 text-[#D4A373]" />
          </div>
          <p className="mt-2 font-display text-2xl font-semibold">
            {bestStreak} {t(bestStreak === 1 ? 'day' : 'days', 'நாள்')}
          </p>
          <ProgressBar
            value={percent(todayHabitDoneIds.size, todayHabits.length)}
            color="#D4A373"
            className="mt-3"
            label="Today habits"
          />
          <p className="mt-2 text-[11px] text-muted">
            {todayHabits.length
              ? t(`${todayHabitDoneIds.size}/${todayHabits.length} done today`, `இன்று ${todayHabitDoneIds.size}/${todayHabits.length} முடிந்தது`)
              : t('No habits scheduled today', 'இன்று பழக்கங்கள் இல்லை')}
          </p>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Today's Top 3 Priorities */}
          <Card>
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-[#D4A373]" />
                <h2 className="font-display text-xl font-medium">{t("Today's Top 3 Priorities", 'இன்றைய முக்கிய 3 பணிகள்')}</h2>
              </div>
              <Link to="/planner" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                {t('Open planner', 'திட்டத்தைத் திற')}
              </Link>
            </div>
            {topThree.length === 0 ? (
              <EmptyState
                icon={<Star className="h-5 w-5" />}
                title={t('A calm, open day', 'அமைதியான, திறந்த நாள்')}
                description={t('Add your top three priorities so today has clear direction.', 'இன்றைய நாளுக்குத் தெளிவான திசை தர 3 முக்கிய பணிகளைச் சேருங்கள்.')}
                action={
                  <Button variant="outline" className="px-4 py-2 text-xs" onClick={() => outlet?.openQuickAdd?.()}>
                    <Plus className="h-3.5 w-3.5" /> {t('Add first priority', 'முதல் பணியைச் சேர்க்க')}
                  </Button>
                }
              />
            ) : (
              <div className="space-y-2.5">
                {topThree.map(task => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => void toggleTask(task.id)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-muted)]/40 px-4 py-3 text-left transition-colors hover:bg-[var(--bg-muted)]"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        task.completed_at
                          ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]'
                          : 'border-[var(--border-strong)] bg-[var(--bg-elevated)]'
                      }`}
                    >
                      {task.completed_at && <Check className="h-3 w-3" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-medium truncate ${task.completed_at ? 'line-through text-muted' : ''}`}>
                        {task.title}
                      </p>
                      {task.start_time && (
                        <p className="text-[11px] text-muted">
                          {formatTimeShort(task.start_time)}
                          {task.end_time ? ` – ${formatTimeShort(task.end_time)}` : ''}
                        </p>
                      )}
                    </div>
                    {task.is_top_three && <Badge tone="gold">{t('Top 3', 'முக்கியம்')}</Badge>}
                  </button>
                ))}
              </div>
            )}
          </Card>

          {/* Today's Full Task Checklist */}
          <Card>
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-medium">
                {t("Today's Checklist", 'இன்றைய பணிப் பட்டியல்')}{' '}
                <span className="text-sm font-sans font-normal text-muted">
                  ({todayTasks.filter(x => x.completed_at).length}/{todayTasks.length})
                </span>
              </h2>
              <Link to="/planner" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                {t('Manage all', 'அனைத்தையும் பார்')}
              </Link>
            </div>
            {todayTasks.length === 0 ? (
              <p className="text-sm text-muted py-4">
                {t('No tasks scheduled for', 'பணிகள் எதுவும் இல்லை:')} {formatDisplayDate(today, lang)}.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {todayTasks.map(task => (
                  <div key={task.id} className="flex items-center gap-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => void toggleTask(task.id)}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        task.completed_at
                          ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]'
                          : 'border-[var(--border-strong)]'
                      }`}
                      aria-label={task.completed_at ? 'Mark incomplete' : 'Mark complete'}
                    >
                      {task.completed_at && <Check className="h-3 w-3" />}
                    </button>
                    <span className={`flex-1 text-sm ${task.completed_at ? 'line-through text-muted' : ''}`}>
                      {task.title}
                    </span>
                    <Badge tone={task.priority === 0 ? 'rose' : task.priority === 1 ? 'gold' : 'sage'}>
                      {task.priority === 0 ? t('High', 'முக்கியம்') : task.priority === 1 ? t('Med', 'நடு') : t('Low', 'குறை')}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* 7-Day Task Completion Chart (real data only) */}
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-xl font-medium">{t('Task Rhythm (±3 days)', 'பணித் தாளம் (±3 நாட்கள்)')}</h2>
              <span className="text-xs text-muted">{t('Real completed tasks', 'முடித்த உண்மையான பணிகள்')}</span>
            </div>
            {data.tasks.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted">
                {t('Complete tasks to see your rhythm chart come alive.', 'பணிகளை முடிக்கும்போது உங்கள் தாள வரைபடம் இங்கே தோன்றும்.')}
              </p>
            ) : (
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyChartData}>
                    <XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-elevated)',
                        border: '1px solid var(--border)',
                        borderRadius: '12px',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="completed" radius={[8, 8, 0, 0]} name={t('Completed', 'முடித்தவை')}>
                      {weeklyChartData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.completed > 0 ? '#52796F' : '#CBD5CE'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </div>

        {/* Right column */}
        <div className="lg:col-span-5 space-y-6">
          {/* Quick Mood Check-in */}
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-xl font-medium">{t('Quick Mood Check-in', 'விரைவு மனநிலை பதிவு')}</h2>
              <Link to="/mood" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                {t('History', 'வரலாறு')}
              </Link>
            </div>
            <p className="mb-3 text-xs text-muted">
              {todayMood
                ? t(`Logged today: ${MOODS[todayMood.mood].en}`, `இன்றைய பதிவு: ${MOODS[todayMood.mood].ta}`)
                : t('Not logged yet — tap how today feels.', 'இன்னும் பதிவு செய்யப்படவில்லை — இன்றைய உணர்வைத் தட்டவும்.')}
            </p>
            <div className="grid grid-cols-5 gap-1.5">
              {MOODS.map(m => {
                const selected = todayMood?.mood === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => void handleQuickMood(m.id)}
                    className={`flex flex-col items-center gap-1 rounded-2xl border p-2 transition-all ${
                      selected
                        ? 'border-[var(--primary)] bg-[var(--primary)]/12 scale-[1.04]'
                        : 'border-[var(--border)] hover:bg-[var(--bg-muted)]'
                    }`}
                    aria-pressed={selected}
                  >
                    <span className="text-lg" aria-hidden="true">{m.emoji}</span>
                    <span className="text-[10px] font-semibold leading-tight text-center">{t(m.en, m.ta)}</span>
                  </button>
                )
              })}
            </div>
          </Card>

          {/* Habit Progress */}
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Repeat className="h-4 w-4 text-[var(--primary)]" />
                <h2 className="font-display text-xl font-medium">{t('Today’s Habits', 'இன்றைய பழக்கங்கள்')}</h2>
              </div>
              <Link to="/habits" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                {t('View grid', 'கட்டத்தைப் பார்')}
              </Link>
            </div>
            {todayHabits.length === 0 ? (
              <p className="py-3 text-sm text-muted">
                {t('No habits scheduled for today. Create one to build momentum.', 'இன்று பழக்கங்கள் இல்லை. தொடக்கத்திற்கு ஒன்றை உருவாக்குங்கள்.')}
              </p>
            ) : (
              <div className="space-y-2">
                {todayHabits.map(h => {
                  const done = todayHabitDoneIds.has(h.id)
                  const st = stats(h, data.habit_logs, today, currentMonthIdx)
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => void toggleHabit(h.id)}
                      className="flex w-full items-center gap-3 rounded-xl border border-[var(--border)] px-3 py-2.5 text-left hover:bg-[var(--bg-muted)]/60"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          done ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]' : 'border-[var(--border-strong)]'
                        }`}
                      >
                        {done && <Check className="h-3 w-3" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm font-medium truncate ${done ? 'line-through text-muted' : ''}`}>{h.title}</p>
                        <p className="text-[11px] text-muted">{st.current} {t('day streak', 'நாள் தொடர்ச்சி')} · {st.pct}%</p>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </Card>

          {/* Upcoming Important Dates */}
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-[var(--primary)]" />
                <h2 className="font-display text-xl font-medium">{t('Upcoming Dates', 'வரவிருக்கும் தேதிகள்')}</h2>
              </div>
              <Link to={`/months/${currentMonthIdx}`} className="text-xs font-semibold text-[var(--primary)] hover:underline">
                {t('Calendar', 'நாட்காட்டி')}
              </Link>
            </div>
            {upcomingDates.length === 0 ? (
              <p className="py-3 text-sm text-muted">
                {t('No upcoming important dates saved yet.', 'முக்கிய தேதிகள் இன்னும் சேர்க்கப்படவில்லை.')}
              </p>
            ) : (
              <div className="space-y-2">
                {upcomingDates.map(d => (
                  <div key={d.id} className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-muted)]/55 px-3 py-2.5 text-sm">
                    <span className="font-medium truncate">{d.title}</span>
                    <span className="shrink-0 text-xs font-semibold text-[var(--primary)]">{d.day}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Recent Journal Entries */}
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[var(--primary)]" />
                <h2 className="font-display text-xl font-medium">{t('Recent Journal', 'சமீபத்திய நாட்குறிப்புகள்')}</h2>
              </div>
              <Link to="/journal" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                {t('Write', 'எழுது')}
              </Link>
            </div>
            {recentJournals.length === 0 ? (
              <p className="py-3 text-sm text-muted">
                {t('Your private journal is waiting for its first page.', 'உங்கள் தனிப்பட்ட நாட்குறிப்பின் முதல் பக்கம் காத்திருக்கிறது.')}
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentJournals.map(j => (
                  <Link
                    key={j.id}
                    to="/journal"
                    className="block rounded-xl border border-[var(--border)] p-3 hover:bg-[var(--bg-muted)]/60 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold truncate">{j.title}</p>
                      <span className="text-[11px] text-muted shrink-0">{j.day}</span>
                    </div>
                    <p className="mt-1 text-xs text-soft line-clamp-2">{j.body}</p>
                  </Link>
                ))}
              </div>
            )}
          </Card>

          {/* Top Annual Goal Snapshot */}
          {activeGoals.length > 0 && (
            <Card>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-xl font-medium">{t('Goal Snapshot', 'இலக்கு சுருக்கம்')}</h2>
                <Link to="/goals" className="text-xs font-semibold text-[var(--primary)] hover:underline">{t('All goals', 'அனைத்தும்')}</Link>
              </div>
              <div className="space-y-3">
                {activeGoals.slice(0, 3).map(g => (
                  <div key={g.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold truncate">{g.title}</span>
                      <span className="text-muted shrink-0">{g.progress}% · {t(GOAL_CATEGORIES[g.category]?.en || 'Other', GOAL_CATEGORIES[g.category]?.ta || 'மற்றவை')}</span>
                    </div>
                    <ProgressBar value={g.progress} color={GOAL_CATEGORIES[g.category]?.color} />
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

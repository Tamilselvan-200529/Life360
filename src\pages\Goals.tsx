import React, { useMemo, useState } from 'react'
import { Archive, Check, Edit2, Plus, RotateCcw, Target, Trash2 } from 'lucide-react'
import { Badge, Card, EmptyState, Modal, PageHeader, ProgressBar } from '../components/ui/primitives'
import { Button } from '../components/ui/button'
import { usePlatform } from '../platform'
import { GOAL_CATEGORIES, MONTHS, PRIORITIES } from '../content'
import { goalProgressFromMilestones, type Goal } from '../model'

export function GoalsPage() {
  const { user, data, today, t, save, remove, showNotice } = usePlatform()
  const [catFilter, setCatFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<'active' | 'completed' | 'archived' | 'all'>('active')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Goal | null>(null)
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({})

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(0)
  const [priority, setPriority] = useState(1)
  const [deadline, setDeadline] = useState('2027-12-31')
  const [month, setMonth] = useState<string>('')
  const [progress, setProgress] = useState(0)
  const [err, setErr] = useState<string | null>(null)

  const filtered = useMemo(() => {
    return data.goals.filter(g => {
      if (catFilter !== 'all' && g.category !== Number(catFilter)) return false
      if (statusFilter === 'active' && (g.archived || g.progress === 100)) return false
      if (statusFilter === 'completed' && (g.archived || g.progress < 100)) return false
      if (statusFilter === 'archived' && !g.archived) return false
      return true
    }).sort((a, b) => a.priority - b.priority || a.deadline.localeCompare(b.deadline))
  }, [data.goals, catFilter, statusFilter])

  const counts = useMemo(() => ({
    total: data.goals.length,
    active: data.goals.filter(g => !g.archived && g.progress < 100).length,
    completed: data.goals.filter(g => !g.archived && g.progress === 100).length,
    archived: data.goals.filter(g => g.archived).length
  }), [data.goals])

  function openCreate() {
    setEditing(null)
    setTitle('')
    setDescription('')
    setCategory(0)
    setPriority(1)
    setDeadline('2027-12-31')
    setMonth('')
    setProgress(0)
    setErr(null)
    setModalOpen(true)
  }

  function openEdit(g: Goal) {
    setEditing(g)
    setTitle(g.title)
    setDescription(g.description || '')
    setCategory(g.category)
    setPriority(g.priority)
    setDeadline(g.deadline)
    setMonth(g.month ? String(g.month) : '')
    setProgress(g.progress)
    setErr(null)
    setModalOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return
    if (!title.trim()) {
      setErr(t('Goal title is required.', 'இலக்கு தலைப்பு அவசியம்.'))
      return
    }
    const now = new Date().toISOString()
    const row: Goal = {
      id: editing?.id || crypto.randomUUID(),
      user_id: user.id,
      created_at: editing?.created_at || now,
      updated_at: now,
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      deadline: deadline || today,
      month: month ? Number(month) : null,
      progress: Math.max(0, Math.min(100, Number(progress))),
      archived: editing?.archived ?? false
    }
    const res = await save('goals', row)
    if (!res.ok) {
      setErr(res.error || t('Could not save goal.', 'இலக்கைச் சேமிக்க முடியவில்லை.'))
      return
    }
    setModalOpen(false)
    showNotice(editing ? t('Goal updated.', 'இலக்கு புதுப்பிக்கப்பட்டது.') : t('Goal created.', 'இலக்கு உருவாக்கப்பட்டது.'))
  }

  async function addMilestone(goal: Goal) {
    if (!user) return
    const text = (milestoneInputs[goal.id] || '').trim()
    if (!text) return
    const now = new Date().toISOString()
    const result=await save('goal_milestones', {
      id: crypto.randomUUID(),
      user_id: user.id,
      created_at: now,
      updated_at: now,
      goal_id: goal.id,
      title: text,
      done: false
    })
    if(!result.ok)return
    setMilestoneInputs(prev => ({ ...prev, [goal.id]: '' }))
    const updatedList = [...data.goal_milestones.filter(m => m.goal_id === goal.id), { id: 'tmp', user_id: user.id, created_at: now, updated_at: now, goal_id: goal.id, title: text, done: false }]
    const pct = goalProgressFromMilestones(updatedList)
    if (pct !== null) await save('goals', { ...goal, progress: pct })
  }

  async function toggleMilestone(goal: Goal, milestoneId: string) {
    const ms = data.goal_milestones.find(m => m.id === milestoneId)
    if (!ms) return
    const nextMs = { ...ms, done: !ms.done }
    if(!(await save('goal_milestones', nextMs)).ok)return
    const siblingList = data.goal_milestones.filter(m => m.goal_id === goal.id).map(m => (m.id === milestoneId ? nextMs : m))
    const pct = goalProgressFromMilestones(siblingList)
    if (pct !== null) await save('goals', { ...goal, progress: pct })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="2027"
        title={t('Annual Goal Planner', 'ஆண்டு இலக்குத் திட்டம்')}
        subtitle={t('Turn big 2027 ambitions into clear categories, milestones, and steady progress.', 'உங்கள் 2027 கனவுகளைத் தெளிவான பிரிவுகள், மைல்கற்கள் மற்றும் முன்னேற்றமாக மாற்றுங்கள்.')}
        action={
          <Button onClick={openCreate} className="px-4 py-2.5 text-sm font-semibold">
            <Plus className="h-4 w-4" />
            {t('New Goal', 'புதிய இலக்கு')}
          </Button>
        }
      />

      {/* Summary pills */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { k: 'active' as const, en: 'Active', ta: 'செயலில்', n: counts.active },
          { k: 'completed' as const, en: 'Completed', ta: 'முடித்தவை', n: counts.completed },
          { k: 'archived' as const, en: 'Archived', ta: 'காப்பகம்', n: counts.archived },
          { k: 'all' as const, en: 'All Goals', ta: 'அனைத்தும்', n: counts.total }
        ].map(tab => (
          <button
            key={tab.k}
            type="button"
            onClick={() => setStatusFilter(tab.k)}
            className={`surface p-4 text-left transition-all ${
              statusFilter === tab.k ? 'ring-2 ring-[var(--primary)]' : 'hover:bg-[var(--bg-muted)]/50'
            }`}
          >
            <p className="text-xs font-medium text-muted">{t(tab.en, tab.ta)}</p>
            <p className="mt-1 font-display text-2xl font-semibold">{tab.n}</p>
          </button>
        ))}
      </div>

      {/* Category filter chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setCatFilter('all')}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            catFilter === 'all' ? 'bg-[var(--primary)] text-[var(--primary-fg)]' : 'bg-[var(--bg-muted)] text-soft'
          }`}
        >
          {t('All categories', 'அனைத்து பிரிவுகள்')}
        </button>
        {GOAL_CATEGORIES.map(c => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCatFilter(String(c.id))}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              catFilter === String(c.id) ? 'bg-[var(--primary)] text-[var(--primary-fg)]' : 'bg-[var(--bg-muted)] text-soft'
            }`}
          >
            {t(c.en, c.ta)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Target className="h-6 w-6" />}
          title={t('No goals match this view', 'இந்தப் பார்வையில் இலக்குகள் இல்லை')}
          description={t('Create your first 2027 goal and break it down into achievable milestones.', 'உங்கள் முதல் 2027 இலக்கை உருவாக்கி மைல்கற்களாகப் பிரியுங்கள்.')}
          action={
            <Button onClick={openCreate} className="px-4 py-2 text-sm">
              <Plus className="h-4 w-4" /> {t('Create Goal', 'இலக்கை உருவாக்கு')}
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map(g => {
            const cat = GOAL_CATEGORIES[g.category] ?? GOAL_CATEGORIES[7]
            const pri = PRIORITIES[g.priority] ?? PRIORITIES[1]
            const milestones = data.goal_milestones.filter(m => m.goal_id === g.id)
            return (
              <Card key={g.id} className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-2">
                      <span
                        className="inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                        style={{ backgroundColor: cat.color }}
                      >
                        {t(cat.en, cat.ta)}
                      </span>
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${pri.bg}`}>
                        {t(pri.en, pri.ta)}
                      </span>
                      {g.month && (
                        <Badge tone="neutral">{t(MONTHS[g.month - 1].shortEn, MONTHS[g.month - 1].ta)}</Badge>
                      )}
                      {g.progress === 100 && <Badge tone="sage">✓ {t('Completed', 'முடிந்தது')}</Badge>}
                    </div>
                    <h3 className={`font-display text-xl font-medium ${g.progress === 100 ? 'line-through text-muted' : ''}`}>
                      {g.title}
                    </h3>
                    {g.description && <p className="mt-1 text-sm text-soft">{g.description}</p>}
                    <p className="mt-1 text-xs text-muted">{t('Deadline:', 'கடைசி தேதி:')} {g.deadline}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void save('goals', { ...g, progress: g.progress === 100 ? 0 : 100 })}
                      className="outline-btn flex h-8 w-8 items-center justify-center rounded-lg"
                      title={g.progress === 100 ? 'Reopen goal' : 'Mark completed'}
                      aria-label={g.progress === 100 ? 'Reopen goal' : 'Mark completed'}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(g)}
                      className="outline-btn flex h-8 w-8 items-center justify-center rounded-lg"
                      aria-label="Edit goal"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void save('goals', { ...g, archived: !g.archived })}
                      className="outline-btn flex h-8 w-8 items-center justify-center rounded-lg"
                      aria-label={g.archived ? 'Restore goal' : 'Archive goal'}
                    >
                      {g.archived ? <RotateCcw className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => void remove('goals', g)}
                      className="outline-btn flex h-8 w-8 items-center justify-center rounded-lg text-rose-600"
                      aria-label="Delete goal"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress Slider */}
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span className="text-muted">{t('Progress', 'முன்னேற்றம்')}</span>
                    <span>{g.progress}%</span>
                  </div>
                  <ProgressBar value={g.progress} color={cat.color} />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={g.progress}
                    onChange={e => void save('goals', { ...g, progress: Number(e.target.value) })}
                    className="mt-2 w-full accent-[#52796F] cursor-pointer"
                    aria-label={`Progress for ${g.title}`}
                  />
                </div>

                {/* Milestones */}
                <div className="rounded-xl bg-[var(--bg-muted)]/50 p-3 space-y-2">
                  <p className="text-xs font-semibold text-soft">{t('Milestones', 'மைல்கற்கள்')} ({milestones.filter(m => m.done).length}/{milestones.length})</p>
                  {milestones.map(m => (
                    <div key={m.id} className="flex items-center gap-2 text-sm">
                      <button
                        type="button"
                        onClick={() => void toggleMilestone(g, m.id)}
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          m.done ? 'bg-[var(--primary)] border-[var(--primary)] text-[var(--primary-fg)]' : 'border-[var(--border-strong)] bg-[var(--bg-elevated)]'
                        }`}
                      >
                        {m.done && <Check className="h-2.5 w-2.5" />}
                      </button>
                      <span className={`flex-1 text-xs ${m.done ? 'line-through text-muted' : ''}`}>{m.title}</span>
                      <button
                        type="button"
                        onClick={async() => {
                          if(!(await remove('goal_milestones',m)).ok)return
                          const progress=goalProgressFromMilestones(milestones.filter(x=>x.id!==m.id))
                          if(progress!==null)await save('goals',{...g,progress})
                        }}
                        className="text-muted hover:text-rose-600 text-xs"
                        aria-label="Delete milestone"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <div className="flex gap-2 pt-1">
                    <input
                      className="field py-1.5 text-xs"
                      value={milestoneInputs[g.id] || ''}
                      onChange={e => setMilestoneInputs(prev => ({ ...prev, [g.id]: e.target.value }))}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); void addMilestone(g) } }}
                      placeholder={t('Add a milestone...', 'மைல்கல்லைச் சேர்க்க...')}
                    />
                    <Button type="button" variant="outline" className="px-3 py-1.5 text-xs" onClick={() => void addMilestone(g)}>
                      {t('Add', 'சேர்')}
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Goal Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('Edit Goal', 'இலக்கைத் திருத்து') : t('Create Annual Goal', 'புதிய ஆண்டு இலக்கு')}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text" htmlFor="g-title">{t('Goal title', 'இலக்கு தலைப்பு')}</label>
            <input id="g-title" className="field" value={title} onChange={e => setTitle(e.target.value)} required />
          </div>
          <div>
            <label className="label-text" htmlFor="g-desc">{t('Description (optional)', 'விளக்கம் (விருப்பம்)')}</label>
            <textarea id="g-desc" rows={2} className="field resize-none" value={description} onChange={e => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="label-text" htmlFor="g-cat">{t('Category', 'பிரிவு')}</label>
              <select id="g-cat" className="field" value={category} onChange={e => setCategory(Number(e.target.value))}>
                {GOAL_CATEGORIES.map(c => <option key={c.id} value={c.id}>{t(c.en, c.ta)}</option>)}
              </select>
            </div>
            <div>
              <label className="label-text" htmlFor="g-pri">{t('Priority', 'முன்னுரிமை')}</label>
              <select id="g-pri" className="field" value={priority} onChange={e => setPriority(Number(e.target.value))}>
                {PRIORITIES.map(p => <option key={p.id} value={p.id}>{t(p.en, p.ta)}</option>)}
              </select>
            </div>
            <div>
              <label className="label-text" htmlFor="g-deadline">{t('Deadline', 'கடைசி தேதி')}</label>
              <input id="g-deadline" type="date" min="2027-01-01" max="2027-12-31" className="field" value={deadline} onChange={e => setDeadline(e.target.value)} />
            </div>
            <div>
              <label className="label-text" htmlFor="g-month">{t('Focus month (optional)', 'கவன மாதம் (விருப்பம்)')}</label>
              <select id="g-month" className="field" value={month} onChange={e => setMonth(e.target.value)}>
                <option value="">{t('Full year', 'முழு ஆண்டு')}</option>
                {MONTHS.map(m => <option key={m.index} value={m.index}>{t(m.en, m.ta)}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label-text" htmlFor="g-prog">{t('Progress', 'முன்னேற்றம்')}: {progress}%</label>
            <input id="g-prog" type="range" min={0} max={100} value={progress} onChange={e => setProgress(Number(e.target.value))} className="w-full accent-[#52796F]" />
          </div>
          {err && <p className="text-xs font-medium text-rose-600">{err}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" className="px-4 py-2 text-sm" onClick={() => setModalOpen(false)}>{t('Cancel', 'ரத்து')}</Button>
            <Button type="submit" className="px-5 py-2 text-sm">{t('Save Goal', 'சேமி')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

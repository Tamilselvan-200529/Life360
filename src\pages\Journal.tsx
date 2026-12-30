import React, { useMemo, useState } from 'react'
import { BookOpen, Edit2, Plus, Search, StickyNote, Trash2 } from 'lucide-react'
import { Badge, Card, EmptyState, Modal, PageHeader } from '../components/ui/primitives'
import { Button } from '../components/ui/button'
import { usePlatform } from '../platform'
import { JOURNAL_KINDS, NOTE_KINDS } from '../content'
import { clampDay, type Entry } from '../model'

export function JournalPage() {
  const { user, data, today, t, save, remove, showNotice } = usePlatform()
  const [section, setSection] = useState<'journal' | 'notes'>('journal')
  const [search, setSearch] = useState('')
  const [kindFilter, setKindFilter] = useState<string>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Entry | null>(null)

  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [day, setDay] = useState(today)
  const [kind, setKind] = useState(0)
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [err, setErr] = useState<string | null>(null)

  const sourceList = section === 'journal' ? data.journal_entries : data.notes
  const kinds = section === 'journal' ? JOURNAL_KINDS : NOTE_KINDS

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return [...sourceList]
      .filter(e => (kindFilter === 'all' ? true : e.kind === Number(kindFilter)))
      .filter(e => (!q ? true : e.title.toLowerCase().includes(q) || e.body.toLowerCase().includes(q)))
      .sort((a, b) => b.day.localeCompare(a.day) || b.updated_at.localeCompare(a.updated_at))
  }, [sourceList, kindFilter, search])

  function openCreate() {
    setEditing(null)
    setTitle('')
    setBody('')
    setDay(today)
    setKind(0)
    setErr(null)
    setSaveState('idle')
    setModalOpen(true)
  }

  function openEdit(entry: Entry) {
    setEditing(entry)
    setTitle(entry.title)
    setBody(entry.body)
    setDay(entry.day)
    setKind(entry.kind)
    setErr(null)
    setSaveState('idle')
    setModalOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return
    if (!title.trim() || !body.trim()) {
      setErr(t('Title and content are both required.', 'தலைப்பும் உள்ளடக்கமும் அவசியம்.'))
      return
    }
    setErr(null)
    setSaveState('saving')
    const now = new Date().toISOString()
    const row: Entry = {
      id: editing?.id || crypto.randomUUID(),
      user_id: user.id,
      created_at: editing?.created_at || now,
      updated_at: now,
      title: title.trim(),
      body: body.trim(),
      day: clampDay(day || today),
      kind
    }
    const targetTable = section === 'journal' ? 'journal_entries' : 'notes'
    const res = await save(targetTable, row)
    if (!res.ok) {
      setSaveState('idle')
      setErr(res.error || t('Failed to save.', 'சேமிக்க முடியவில்லை.'))
      return
    }
    setSaveState('saved')
    showNotice(t('Saved to your planner.', 'உங்கள் திட்டத்தில் சேமிக்கப்பட்டது.'))
    setModalOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('Private sanctuary', 'தனிப்பட்ட இடம்')}
        title={t('Journal & Notes', 'நாட்குறிப்பு & குறிப்புகள்')}
        subtitle={t('Capture daily reflections, gratitude, brain dumps, and lessons learned — strictly private to you.', 'தினசரி சிந்தனைகள், நன்றி, மனப் பதிவு மற்றும் கற்ற பாடங்கள் — உங்களுக்கு மட்டுமே தனிப்பட்டது.')}
        action={
          <Button onClick={openCreate} className="px-4 py-2.5 text-sm font-semibold">
            <Plus className="h-4 w-4" />
            {section === 'journal' ? t('New Entry', 'புதிய பதிவு') : t('New Note', 'புதிய குறிப்பு')}
          </Button>
        }
      />

      {/* Section tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl bg-[var(--bg-muted)] p-1 self-start">
          <button
            type="button"
            onClick={() => { setSection('journal'); setKindFilter('all') }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              section === 'journal' ? 'bg-[var(--bg-elevated)] text-[var(--text)] shadow-sm' : 'text-muted'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            {t('Journal Entries', 'நாட்குறிப்பு')} ({data.journal_entries.length})
          </button>
          <button
            type="button"
            onClick={() => { setSection('notes'); setKindFilter('all') }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              section === 'notes' ? 'bg-[var(--bg-elevated)] text-[var(--text)] shadow-sm' : 'text-muted'
            }`}
          >
            <StickyNote className="h-3.5 w-3.5" />
            {t('Personal Notes', 'குறிப்புகள்')} ({data.notes.length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            className="field pl-9 py-2 text-sm"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('Search entries...', 'தேடுங்கள்...')}
          />
        </div>
      </div>

      {/* Type filter pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setKindFilter('all')}
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
            kindFilter === 'all' ? 'bg-[var(--primary)] text-[var(--primary-fg)]' : 'bg-[var(--bg-muted)] text-soft'
          }`}
        >
          {t('All types', 'அனைத்து வகைகள்')}
        </button>
        {kinds.map(k => (
          <button
            key={k.id}
            type="button"
            onClick={() => setKindFilter(String(k.id))}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
              kindFilter === String(k.id) ? 'bg-[var(--primary)] text-[var(--primary-fg)]' : 'bg-[var(--bg-muted)] text-soft'
            }`}
          >
            {t(k.en, k.ta)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={section === 'journal' ? <BookOpen className="h-6 w-6" /> : <StickyNote className="h-6 w-6" />}
          title={section === 'journal' ? t('No journal entries yet', 'நாட்குறிப்புகள் இன்னும் இல்லை') : t('No notes yet', 'குறிப்புகள் இன்னும் இல்லை')}
          description={t('Start with gratitude, a brain dump, or one honest reflection from today.', 'இன்றைய ஒரு நன்றி, மனப் பதிவு அல்லது சிந்தனையுடன் தொடங்குங்கள்.')}
          action={
            <Button onClick={openCreate} className="px-4 py-2 text-sm">
              <Plus className="h-4 w-4" /> {t('Write First Entry', 'முதல் பதிவை எழுது')}
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map(entry => {
            const kMeta = kinds[entry.kind] ?? kinds[0]
            return (
              <Card key={entry.id} className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <Badge tone="sage">{t(kMeta.en, kMeta.ta)}</Badge>
                      <span className="text-xs text-muted">{entry.day}</span>
                    </div>
                    <h3 className="font-display text-lg font-medium">{entry.title}</h3>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button type="button" onClick={() => openEdit(entry)} className="outline-btn flex h-8 w-8 items-center justify-center rounded-lg" aria-label="Edit entry">
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void remove(section === 'journal' ? 'journal_entries' : 'notes', entry)}
                      className="outline-btn flex h-8 w-8 items-center justify-center rounded-lg text-rose-600"
                      aria-label="Delete entry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-soft whitespace-pre-wrap line-clamp-6">{entry.body}</p>
                <p className="mt-auto text-[11px] text-muted">
                  {t('Updated', 'புதுப்பிக்கப்பட்டது')}: {new Date(entry.updated_at).toLocaleString()}
                </p>
              </Card>
            )
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? t('Edit Entry', 'பதிவைத் திருத்து')
            : section === 'journal'
            ? t('New Journal Entry', 'புதிய நாட்குறிப்பு')
            : t('New Personal Note', 'புதிய குறிப்பு')
        }
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text" htmlFor="j-title">{t('Title', 'தலைப்பு')}</label>
            <input id="j-title" className="field" value={title} onChange={e => setTitle(e.target.value)} required />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="label-text" htmlFor="j-day">{t('Date', 'தேதி')}</label>
              <input id="j-day" type="date" min="2027-01-01" max="2027-12-31" className="field" value={day} onChange={e => setDay(e.target.value)} />
            </div>
            <div>
              <label className="label-text" htmlFor="j-kind">{t('Category', 'வகை')}</label>
              <select id="j-kind" className="field" value={kind} onChange={e => setKind(Number(e.target.value))}>
                {kinds.map(k => <option key={k.id} value={k.id}>{t(k.en, k.ta)}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label-text" htmlFor="j-body">{t('Write freely', 'சுதந்திரமாக எழுதுங்கள்')}</label>
            <textarea id="j-body" rows={7} className="field" value={body} onChange={e => setBody(e.target.value)} required />
          </div>
          {err && <p className="text-xs font-medium text-rose-600">{err}</p>}
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-muted">
              {saveState === 'saving'
                ? t('Saving...', 'சேமிக்கிறது...')
                : saveState === 'saved'
                ? t('Saved', 'சேமிக்கப்பட்டது')
                : t('Private to your account only', 'உங்கள் கணக்கிற்கு மட்டுமே')}
            </span>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="px-4 py-2 text-sm" onClick={() => setModalOpen(false)}>{t('Cancel', 'ரத்து')}</Button>
              <Button type="submit" disabled={saveState === 'saving'} className="px-5 py-2 text-sm">{t('Save', 'சேமி')}</Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  )
}

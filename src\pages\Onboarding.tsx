import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import { BrandMark } from '../components/ui/primitives'
import { Button } from '../components/ui/button'
import { COMMON_TIMEZONES, GOAL_CATEGORIES, PERSONALITIES } from '../content'
import { usePlatform } from '../platform'
import type { Language } from '../model'

export function OnboardingPage() {
  const { user, profile, lang, setLang, timezone, save, t, showNotice } = usePlatform()
  const navigate = useNavigate()

  const [name, setName] = useState(profile?.name || '')
  const [selectedLang, setSelectedLang] = useState<Language>(profile?.language || lang)
  const [zone, setZone] = useState(profile?.timezone || timezone || 'Asia/Kolkata')
  const [categories, setCategories] = useState<number[]>(profile?.categories?.length ? profile.categories : [0, 3, 4])
  const [personality, setPersonality] = useState<number>(profile?.personality ?? 0)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  function toggleCategory(id: number) {
    setCategories(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return
    if (!name.trim()) {
      setErr(t('Please tell us what to call you.', 'உங்கள் பெயரை உள்ளிடவும்.'))
      return
    }
    setBusy(true)
    setErr(null)
    const now = new Date().toISOString()
    const res = await save('profiles', {
      id: profile?.id || crypto.randomUUID(),
      user_id: user.id,
      created_at: profile?.created_at || now,
      updated_at: now,
      name: name.trim(),
      language: selectedLang,
      timezone: zone,
      categories,
      personality
    })
    setBusy(false)
    if (!res.ok) {
      setErr(res.error || t('Could not save profile.', 'சுயவிவரத்தைச் சேமிக்க முடியவில்லை.'))
      return
    }
    setLang(selectedLang)
    showNotice(selectedLang === 'ta' ? 'வரவேற்கிறோம்! உங்கள் 2027 துணை தயார்.' : 'Welcome! Your 2027 companion is ready.')
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-canvas grain-bg px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <BrandMark size={34} />
          <span className="font-display text-2xl font-semibold">Life365</span>
        </div>

        <div className="surface p-6 sm:p-8 shadow-card">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">
              {t('Personalize your 2027', '2027-ஐத் தனிப்பயனாக்குங்கள்')}
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-medium">
              {t('Let’s set up your quiet space.', 'உங்கள் அமைதியான திட்டமிடல் இடத்தை அமைப்போம்.')}
            </h1>
            <p className="mt-1.5 text-sm text-soft">
              {t('You can change any of these anytime in Settings.', 'இவற்றை எப்போது வேண்டுமானாலும் அமைப்புகளில் மாற்றலாம்.')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Display Name */}
            <div>
              <label className="label-text" htmlFor="onb-name">{t('Display name', 'பெயர்')}</label>
              <input
                id="onb-name"
                className="field"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder={t('e.g., Tamil', 'எ.கா., தமிழ்')}
                maxLength={60}
                required
              />
            </div>

            {/* Language & Timezone */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className="label-text">{t('Preferred language', 'மொழி விருப்பம்')}</span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'en' as Language, label: 'English' },
                    { id: 'ta' as Language, label: 'தமிழ்' }
                  ].map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => { setSelectedLang(opt.id); setLang(opt.id) }}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all ${
                        selectedLang === opt.id
                          ? 'border-[var(--primary)] bg-[var(--primary)]/12 text-[var(--primary)]'
                          : 'border-[var(--border-strong)] text-soft hover:bg-[var(--bg-muted)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label-text" htmlFor="onb-zone">{t('Time zone', 'நேர மண்டலம்')}</label>
                <select id="onb-zone" className="field" value={zone} onChange={e => setZone(e.target.value)}>
                  {Array.from(new Set([zone, ...COMMON_TIMEZONES])).map(z => (
                    <option key={z} value={z}>{z}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Goal Categories */}
            <div>
              <span className="label-text">{t('Which areas matter most in 2027?', '2027-இல் எந்தப் பகுதிகள் உங்களுக்கு முக்கியம்?')}</span>
              <div className="flex flex-wrap gap-2">
                {GOAL_CATEGORIES.map(c => {
                  const active = categories.includes(c.id)
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleCategory(c.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        active
                          ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]'
                          : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-soft hover:bg-[var(--bg-muted)]'
                      }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                      {t(c.en, c.ta)}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Companion Personality */}
            <div>
              <span className="label-text">{t('Planner companion voice', 'துணை உரையாடல் பாணி')}</span>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {PERSONALITIES.map(p => {
                  const active = personality === p.id
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPersonality(p.id)}
                      className={`rounded-2xl border p-3.5 text-left transition-all ${
                        active
                          ? 'border-[var(--primary)] bg-[var(--primary)]/10 ring-1 ring-[var(--primary)]'
                          : 'border-[var(--border)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-muted)]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[var(--text)]">{t(p.en, p.ta)}</span>
                        {p.id === 2 && (
                          <span className="rounded-full bg-[#F5EADE] px-2 py-0.5 text-[10px] font-semibold text-[#7A5128] dark:bg-[#D4A373]/20 dark:text-[#E8C7A4]">
                            {t('Optional', 'விருப்பம்')}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-muted">{t(p.descEn, p.descTa)}</p>
                    </button>
                  )
                })}
              </div>
            </div>

            {err && (
              <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
                {err}
              </p>
            )}

            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={busy} className="px-6 py-2.5 text-sm font-semibold">
                {busy ? t('Saving...', 'சேமிக்கிறது...') : t('Enter My 2027 Planner', 'என் 2027 திட்டத்திற்குச் செல்')}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

import React, { useState } from 'react'
import { CloudCheck, CloudOff, Download, LogOut, Moon, Sun, Trash2 } from 'lucide-react'
import { Badge, Card, PageHeader } from '../components/ui/primitives'
import { Button } from '../components/ui/button'
import { usePlatform } from '../platform'
import { COMMON_TIMEZONES, PERSONALITIES } from '../content'
import type { Language } from '../model'

export function SettingsPage() {
  const {
    user,
    profile,
    mode,
    googleEnabled,
    lang,
    setLang,
    dark,
    setDark,
    timezone,
    save,
    signOut,
    exportData,
    deleteLocalAccount,
    t,
    showNotice
  } = usePlatform()

  const [name, setName] = useState(profile?.name || '')
  const [zone, setZone] = useState(profile?.timezone || timezone)
  const [personality, setPersonality] = useState(profile?.personality ?? 0)
  const [saving, setSaving] = useState(false)

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault()
    if (!user || !name.trim()) return
    setSaving(true)
    const now = new Date().toISOString()
    const result=await save('profiles', {
      id: profile?.id || crypto.randomUUID(),
      user_id: user.id,
      created_at: profile?.created_at || now,
      updated_at: now,
      name: name.trim(),
      language: lang,
      timezone: zone,
      categories: profile?.categories || [],
      personality
    })
    setSaving(false)
    if(result.ok)showNotice(t('Settings saved.', 'அமைப்புகள் சேமிக்கப்பட்டன.'))
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        eyebrow={t('Preferences & privacy', 'விருப்பங்கள் & தனியுரிமை')}
        title={t('Settings', 'அமைப்புகள்')}
        subtitle={t('Control your language, companion personality, theme, timezone, and private data export.', 'மொழி, துணை பாணி, தீம், நேர மண்டலம் மற்றும் தரவு ஏற்றுமதியை நிர்வகிக்கவும்.')}
      />

      {/* Profile Settings */}
      <Card>
        <h2 className="font-display text-xl font-medium mb-4">{t('Profile & Companion', 'சுயவிவரம் & துணை')}</h2>
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text" htmlFor="s-name">{t('Display name', 'பெயர்')}</label>
              <input id="s-name" className="field" value={name} onChange={e => setName(e.target.value)} required />
            </div>
            <div>
              <label className="label-text" htmlFor="s-zone">{t('Time zone', 'நேர மண்டலம்')}</label>
              <select id="s-zone" className="field" value={zone} onChange={e => setZone(e.target.value)}>
                {Array.from(new Set([zone, ...COMMON_TIMEZONES])).map(z => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="label-text">{t('Companion personality', 'துணை உரையாடல் பாணி')}</span>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {PERSONALITIES.map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPersonality(p.id)}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    personality === p.id
                      ? 'border-[var(--primary)] bg-[var(--primary)]/10 ring-1 ring-[var(--primary)]'
                      : 'border-[var(--border)] hover:bg-[var(--bg-muted)]/60'
                  }`}
                >
                  <p className="text-sm font-semibold">{t(p.en, p.ta)}</p>
                  <p className="mt-0.5 text-xs text-muted">{t(p.descEn, p.descTa)}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={saving} className="px-5 py-2 text-sm">
              {saving ? t('Saving...', 'சேமிக்கிறது...') : t('Save Profile', 'சேமி')}
            </Button>
          </div>
        </form>
      </Card>

      {/* Appearance & Language */}
      <Card className="space-y-4">
        <h2 className="font-display text-xl font-medium">{t('Appearance & Language', 'தோற்றம் & மொழி')}</h2>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">{t('Language', 'மொழி')}</p>
            <p className="text-xs text-muted">{t('Switch the entire interface between English and Tamil.', 'முழு செயலியையும் தமிழ் மற்றும் ஆங்கிலத்திற்கு மாற்றவும்.')}</p>
          </div>
          <div className="inline-flex rounded-xl bg-[var(--bg-muted)] p-1">
            {([['en', 'English'], ['ta', 'தமிழ்']] as [Language, string][]).map(([code, label]) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                  lang === code ? 'bg-[var(--bg-elevated)] text-[var(--text)] shadow-sm' : 'text-muted'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
          <div>
            <p className="text-sm font-semibold">{t('Theme', 'தீம்')}</p>
            <p className="text-xs text-muted">{t('Warm ivory light mode or calm forest dark mode.', 'மென்மையான ஒளி முறை அல்லது அமைதியான இருள் முறை.')}</p>
          </div>
          <Button type="button" variant="outline" className="px-4 py-2 text-xs font-semibold" onClick={() => setDark(!dark)}>
            {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            {dark ? t('Switch to Light', 'ஒளி முறைக்கு மாற்று') : t('Switch to Dark', 'இருள் முறைக்கு மாற்று')}
          </Button>
        </div>
      </Card>

      {/* Supabase Connection Status (Always honest!) */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-medium">{t('Backend & Sync Status', 'சேவையக இணைப்பு நிலை')}</h2>
          <Badge tone={mode === 'supabase' ? 'sage' : 'gold'}>
            {mode === 'supabase' ? <CloudCheck className="h-3 w-3" /> : <CloudOff className="h-3 w-3" />}
            {mode === 'supabase' ? t('Supabase configured', 'Supabase அமைக்கப்பட்டது') : t('Local Mode', 'உள்ளூர் முறை')}
          </Badge>
        </div>

        {mode === 'supabase' ? (
          <p className="text-sm text-soft">
            {t('Your account uses Supabase Auth and PostgreSQL with Row Level Security enabled.', 'உங்கள் கணக்கு Supabase Auth மற்றும் PostgreSQL பாதுகாப்பைப் பயன்படுத்துகிறது.')}{' '}
            {googleEnabled ? t('Google OAuth is enabled.', 'Google OAuth இயக்கப்பட்டது.') : t('Google OAuth is disabled.', 'Google OAuth முடக்கப்பட்டுள்ளது.')}
          </p>
        ) : (
          <div className="space-y-2 rounded-2xl bg-[var(--bg-muted)]/60 p-4 text-xs leading-relaxed text-soft">
            <p className="font-semibold text-[var(--text)]">
              {t('How to connect Supabase PostgreSQL:', 'Supabase PostgreSQL இணைப்பது எப்படி:')}
            </p>
            <ol className="list-decimal list-inside space-y-1">
              <li>{t('Create a free Supabase project at supabase.com.', 'supabase.com-இல் இலவச திட்டத்தை உருவாக்குங்கள்.')}</li>
              <li>{t('Run supabase/migrations/202612310001_life365.sql and 202612310002_life365_enhancements.sql in the SQL Editor.', 'SQL Editor-இல் migration கோப்புகளை இயக்குங்கள்.')}</li>
              <li>{t('Copy .env.example to .env and fill VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.', '.env.example-ஐ .env ஆக நகலெடுத்து விவரங்களை நிரப்புங்கள்.')}</li>
              <li>{t('Restart the Vite dev server (never commit .env or expose service_role keys).', 'Vite dev server-ஐ மீண்டும் தொடங்குங்கள்.')}</li>
            </ol>
          </div>
        )}
      </Card>

      {/* Data Export & Account */}
      <Card className="space-y-4">
        <h2 className="font-display text-xl font-medium">{t('Privacy & Account', 'தனியுரிமை & கணக்கு')}</h2>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">{t('Export your data (JSON)', 'தரவைப் பதிவிறக்கு (JSON)')}</p>
            <p className="text-xs text-muted">{t('Download all goals, tasks, habits, journal entries, notes, and moods.', 'உங்கள் அனைத்து தரவுகளையும் ஒரே கோப்பாகப் பதிவிறக்குங்கள்.')}</p>
          </div>
          <Button type="button" variant="outline" className="px-4 py-2 text-xs font-semibold" onClick={exportData}>
            <Download className="h-3.5 w-3.5" /> {t('Export JSON', 'ஏற்றுமதி')}
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
          <div>
            <p className="text-sm font-semibold">{user?.email}</p>
            <p className="text-xs text-muted">{t('Signing out clears private data from memory immediately.', 'வெளியேறுவது தனிப்பட்ட தரவை நினைவகத்திலிருந்து உடனே நீக்கும்.')}</p>
          </div>
          <div className="flex gap-2">
            {mode === 'local' && (
              <Button
                type="button"
                variant="outline"
                className="px-3.5 py-2 text-xs font-semibold text-rose-600"
                onClick={() => void deleteLocalAccount()}
              >
                <Trash2 className="h-3.5 w-3.5" /> {t('Delete Local Account', 'கணக்கை நீக்கு')}
              </Button>
            )}
            <Button type="button" variant="outline" className="px-4 py-2 text-xs font-semibold" onClick={() => void signOut()}>
              <LogOut className="h-3.5 w-3.5" /> {t('Sign out', 'வெளியேறு')}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}

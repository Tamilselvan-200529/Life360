import React, { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, CloudOff, CloudCheck, Mail, Lock, Languages, Moon, Sun } from 'lucide-react'
import { BrandMark } from '../components/ui/primitives'
import { Button } from '../components/ui/button'
import { usePlatform } from '../platform'

type AuthTab = 'signin' | 'signup' | 'forgot'

export function AuthPage() {
  const [params] = useSearchParams()
  const initialMode: AuthTab = params.get('mode') === 'signup' ? 'signup' : params.get('mode') === 'forgot' ? 'forgot' : 'signin'
  const [tab, setTab] = useState<AuthTab>(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null)
  const navigate = useNavigate()

  const {
    user,
    profile, ready, loadingData,
    mode,
    googleEnabled,
    signIn,
    signUp,
    signInWithGoogle,
    resetPassword,
    t,
    lang,
    setLang,
    dark,
    setDark
  } = usePlatform()

  if (!ready||loadingData) return <p>{t('Opening…','திறக்கிறது…')}</p>
  if (mode==='local'&&!['127.0.0.1','localhost','[::1]'].includes(location.hostname))return <main className="surface mx-auto max-w-md p-6 mt-20"><p>{t('Life365 accounts need Supabase configuration before sign-in.','உள்நுழைய Supabase அமைப்பு தேவை.')}</p><Link to="/">{t('Home','முகப்பு')}</Link></main>
  if (user) {
    return <Navigate to={profile ? '/dashboard' : '/onboarding'} replace />
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setMsg(null)

    if (!email.trim() || !email.includes('@')) {
      setMsg({ type: 'error', text: t('Please enter a valid email address.', 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.') })
      return
    }

    setBusy(true)
    try {
      if (tab === 'signin') {
        const res = await signIn(email, password)
        if (!res.ok) setMsg({ type: 'error', text: res.error || t('Unable to sign in.', 'உள்நுழைய முடியவில்லை.') })
        else navigate('/dashboard')
      } else if (tab === 'signup') {
        if (password.length < 6) {
          setMsg({ type: 'error', text: t('Password must be at least 6 characters.', 'கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்.') })
          return
        }
        if (password !== confirmPassword) {
          setMsg({ type: 'error', text: t('Passwords do not match.', 'கடவுச்சொற்கள் பொருந்தவில்லை.') })
          return
        }
        const res = await signUp(email, password)
        if (!res.ok) {
          setMsg({ type: 'error', text: res.error || t('Unable to register.', 'பதிவு செய்ய முடியவில்லை.') })
        } else if (res.needsConfirm) {
          setMsg({
            type: 'success',
            text: t('Account created! Please check your email to confirm before signing in.', 'கணக்கு உருவாக்கப்பட்டது! உள்நுழையும் முன் மின்னஞ்சலைச் சரிபார்க்கவும்.')
          })
          setTab('signin')
        } else {
          navigate('/onboarding')
        }
      } else {
        const res = await resetPassword(email)
        if (!res.ok) setMsg({ type: 'error', text: res.error || t('Could not send reset link.', 'மீட்டமைப்பு இணைப்பை அனுப்ப முடியவில்லை.') })
        else {
          setMsg({
            type: 'success',
            text: t('Password reset link sent to your email.', 'கடவுச்சொல் மீட்டமைப்பு இணைப்பு அனுப்பப்பட்டது.')
          })
        }
      }
    } catch {
      setMsg({type:'error',text:t('Could not sign in. Check your connection and browser storage.','இணையம் மற்றும் உலாவி சேமிப்பிடத்தைச் சரிபார்க்கவும்.')})
    } finally {
      setBusy(false)
    }
  }

  async function handleGoogle() {
    setMsg(null)
    const res = await signInWithGoogle()
    if (!res.ok) setMsg({ type: 'error', text: res.error || 'Google sign-in unavailable.' })
  }

  return (
    <div className="min-h-screen bg-canvas grain-bg flex flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-soft hover:text-[var(--text)]">
          <ArrowLeft className="h-4 w-4" />
          <BrandMark size={28} />
          <span className="font-display text-lg font-semibold text-[var(--text)]">Life365</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
            className="outline-btn inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold"
          >
            <Languages className="h-3.5 w-3.5" />
            {lang === 'en' ? 'தமிழ்' : 'EN'}
          </button>
          <button
            type="button"
            onClick={() => setDark(!dark)}
            className="outline-btn flex h-8 w-8 items-center justify-center rounded-xl"
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 pb-16 pt-4">
        <div className="surface p-6 sm:p-8 shadow-card">
          <div className="mb-6 text-center">
            <h1 className="font-display text-2xl sm:text-3xl font-medium">
              {tab === 'signin'
                ? t('Welcome back', 'மீண்டும் வருக')
                : tab === 'signup'
                ? t('Start your 2027 story', '2027 கதையைத் தொடங்குங்கள்')
                : t('Reset your password', 'கடவுச்சொல் மீட்டமைப்பு')}
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              {tab === 'signin'
                ? t('Sign in to access your private planner.', 'உங்கள் தனிப்பட்ட திட்டத்தைத் திறக்க உள்நுழையுங்கள்.')
                : tab === 'signup'
                ? t('Create your private space for the year ahead.', 'வரவிருக்கும் ஆண்டிற்கு உங்கள் தனிப்பட்ட இடத்தை உருவாக்குங்கள்.')
                : t('We will email a secure reset link via Supabase.', 'மின்னஞ்சல் மூலம் பாதுகாப்பான மீட்டமைப்பு இணைப்பை அனுப்புவோம்.')}
            </p>
          </div>

          {/* Honest backend status */}
          <div
            className={`mb-5 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs ${
              mode === 'supabase'
                ? 'bg-sage-50 text-sage-800 border border-sage-200 dark:bg-sage-900/40 dark:text-sage-100 dark:border-sage-800'
                : 'bg-[#F5EADE] text-[#6B4621] border border-[#D4A373]/40 dark:bg-[#D4A373]/12 dark:text-[#E8C7A4]'
            }`}
          >
            {mode === 'supabase' ? <CloudCheck className="mt-0.5 h-4 w-4 shrink-0" /> : <CloudOff className="mt-0.5 h-4 w-4 shrink-0" />}
            <div>
              {mode === 'supabase' ? (
                <p className="font-medium">{t('Supabase sign-in configured.', 'Supabase உள்நுழைவு அமைக்கப்பட்டுள்ளது.')}</p>
              ) : (
                <p>
                  <strong>{t('Local Browser Mode:', 'உள்ளூர் முறை:')}</strong>{' '}
                  {t(
                    'Supabase credentials are not configured. Accounts you create here are stored locally in this browser only — never synced to a cloud server.',
                    'சோதனைக்கு மட்டும். சோதனை மின்னஞ்சல் மற்றும் தனி கடவுச்சொல்லைப் பயன்படுத்தவும். இந்த உலாவியை அணுகுபவர்கள் தகவல்களைப் படிக்கலாம்.'
                  )}
                </p>
              )}
            </div>
          </div>

          {tab !== 'forgot' && (
            <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-[var(--bg-muted)] p-1">
              <button
                type="button"
                onClick={() => { setTab('signin'); setMsg(null) }}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                  tab === 'signin' ? 'bg-[var(--bg-elevated)] text-[var(--text)] shadow-sm' : 'text-muted hover:text-[var(--text)]'
                }`}
              >
                {t('Log in', 'உள்நுழைக')}
              </button>
              <button
                type="button"
                onClick={() => { setTab('signup'); setMsg(null) }}
                className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                  tab === 'signup' ? 'bg-[var(--bg-elevated)] text-[var(--text)] shadow-sm' : 'text-muted hover:text-[var(--text)]'
                }`}
              >
                {t('Sign up', 'பதிவு செய்க')}
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-text" htmlFor="auth-email">{t('Email address', 'மின்னஞ்சல் முகவரி')}</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  className="field pl-9"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            {tab !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="label-text mb-0" htmlFor="auth-password">{t('Password', 'கடவுச்சொல்')}</label>
                  {tab === 'signin' && (
                    <button
                      type="button"
                      onClick={() => { setTab('forgot'); setMsg(null) }}
                      className="text-xs font-medium text-[var(--primary)] hover:underline"
                    >
                      {t('Forgot password?', 'மறந்துவிட்டீர்களா?')}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    id="auth-password"
                    type="password"
                    autoComplete={tab === 'signin' ? 'current-password' : 'new-password'}
                    className="field pl-9"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
            )}

            {tab === 'signup' && (
              <div>
                <label className="label-text" htmlFor="auth-confirm">{t('Confirm password', 'கடவுச்சொல்லை உறுதி செய்க')}</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    id="auth-confirm"
                    type="password"
                    autoComplete="new-password"
                    className="field pl-9"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
            )}

            {msg && (
              <p
                role="alert"
                className={`rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                  msg.type === 'error'
                    ? 'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                    : 'bg-sage-50 text-sage-800 dark:bg-sage-900/50 dark:text-sage-100'
                }`}
              >
                {msg.text}
              </p>
            )}

            <Button type="submit" disabled={busy} className="w-full py-2.5 text-sm font-semibold">
              {busy
                ? t('Please wait...', 'காத்திருக்கவும்...')
                : tab === 'signin'
                ? t('Log in', 'உள்நுழைக')
                : tab === 'signup'
                ? t('Create account', 'கணக்கை உருவாக்கு')
                : t('Send reset link', 'மீட்டமைப்பு இணைப்பு அனுப்பு')}
            </Button>
          </form>

          {tab !== 'forgot' && googleEnabled && (
            <>
              <div className="my-4 flex items-center gap-3 text-xs text-muted">
                <span className="h-px flex-1 bg-[var(--border)]" />
                {t('or', 'அல்லது')}
                <span className="h-px flex-1 bg-[var(--border)]" />
              </div>
              <Button type="button" variant="outline" className="w-full py-2.5 text-sm font-medium" onClick={() => void handleGoogle()}>
                {t('Continue with Google', 'Google மூலம் தொடரவும்')}
              </Button>
            </>
          )}

          {tab === 'forgot' && (
            <button
              type="button"
              onClick={() => { setTab('signin'); setMsg(null) }}
              className="mt-4 w-full text-center text-xs font-semibold text-[var(--primary)] hover:underline"
            >
              {t('Back to log in', 'உள்நுழைவுக்குத் திரும்பு')}
            </button>
          )}
        </div>
      </main>
    </div>
  )
}

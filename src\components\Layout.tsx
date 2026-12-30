import React, { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Target,
  CalendarRange,
  CheckSquare,
  Repeat,
  BookOpen,
  Smile,
  Settings,
  Plus,
  Moon,
  Sun,
  Languages,
  PanelLeftClose,
  PanelLeftOpen,
  CloudOff,
  CloudCheck,
  Sparkles,
  LogOut,
  AlertCircle,
  CheckCircle2,
  X
} from 'lucide-react'
import { BrandMark, cn } from './ui/primitives'
import { usePlatform } from '../platform'
import { QuickAddModal } from './QuickAdd'

export function AppLayout() {
  const { t, lang, setLang, dark, setDark, mode, profile, user, signOut, error, notice, clearMessages } = usePlatform()
  const [collapsed, setCollapsed] = useState(false)
  const [quickOpen, setQuickOpen] = useState(false)
  const location = useLocation()

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, en: 'Dashboard', ta: 'முகப்பு' },
    { to: '/goals', icon: Target, en: 'Goals', ta: 'இலக்குகள்' },
    { to: '/months', icon: CalendarRange, en: '12 Months', ta: '12 மாதங்கள்' },
    { to: '/planner', icon: CheckSquare, en: 'Planner', ta: 'திட்டம்' },
    { to: '/habits', icon: Repeat, en: 'Habits', ta: 'பழக்கங்கள்' },
    { to: '/journal', icon: BookOpen, en: 'Journal', ta: 'நாட்குறிப்பு' },
    { to: '/mood', icon: Smile, en: 'Mood', ta: 'மனநிலை' },
    { to: '/day2', icon: Sparkles, en: 'Day 2 Preview', ta: 'நாள் 2' },
    { to: '/settings', icon: Settings, en: 'Settings', ta: 'அமைப்புகள்' }
  ]

  const mobileNav = [
    { to: '/dashboard', icon: LayoutDashboard, en: 'Home', ta: 'முகப்பு' },
    { to: '/planner', icon: CheckSquare, en: 'Plan', ta: 'திட்டம்' },
    { to: '/months', icon: CalendarRange, en: 'Months', ta: 'மாதங்கள்' },
    { to: '/habits', icon: Repeat, en: 'Habits', ta: 'பழக்கம்' },
    { to: '/journal', icon: BookOpen, en: 'Journal', ta: 'குறிப்பு' }
  ]

  const initialTab = location.pathname.startsWith('/goals') ? 'goal'
    : location.pathname.startsWith('/habits') ? 'habit'
    : location.pathname.startsWith('/journal') ? 'journal'
    : location.pathname.startsWith('/mood') ? 'mood'
    : 'task'

  return (
    <div className="min-h-screen bg-canvas text-[var(--text)] flex flex-col lg:flex-row">
      {/* Desktop collapsible sidebar */}
      <aside
        className={cn(
          'hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen shrink-0 border-r border-[var(--border)] bg-[var(--bg-elevated)] transition-all duration-200',
          collapsed ? 'w-[76px]' : 'w-[252px]'
        )}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-4 border-b border-[var(--border)]">
          <NavLink to="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <BrandMark size={34} />
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-display text-lg font-semibold leading-none tracking-tight">Life365</p>
                <p className="mt-0.5 text-[11px] text-muted truncate">2027 Companion</p>
              </div>
            )}
          </NavLink>
          <button
            type="button"
            onClick={() => setCollapsed(v => !v)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-soft hover:bg-[var(--bg-muted)] hover:text-[var(--text)]"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        <div className="px-3 pt-4">
          <button
            type="button"
            onClick={() => setQuickOpen(true)}
            className={cn(
              'primary flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold shadow-soft transition-transform active:scale-[0.98]',
              collapsed ? 'px-0' : 'px-3'
            )}
            aria-label={t('Quick Add', 'விரைவாக சேர்க்க')}
          >
            <Plus className="h-4 w-4" />
            {!collapsed && <span>{t('Quick Add', 'விரைவாக சேர்க்க')}</span>}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
          {navItems.map(item => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                    collapsed && 'justify-center px-0',
                    isActive
                      ? 'bg-[var(--bg-muted)] text-[var(--primary)] font-semibold'
                      : 'text-soft hover:bg-[var(--bg-muted)] hover:text-[var(--text)]'
                  )
                }
                title={collapsed ? t(item.en, item.ta) : undefined}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {!collapsed && <span className="truncate">{t(item.en, item.ta)}</span>}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-[var(--border)] p-3 space-y-2">
          {/* Honest backend connection badge */}
          <div
            className={cn(
              'flex items-center gap-2 rounded-xl px-2.5 py-2 text-[11px] font-medium',
              mode === 'supabase'
                ? 'bg-sage-100 text-sage-800 dark:bg-sage-900/50 dark:text-sage-200'
                : 'bg-[#F5EADE] text-[#7A5128] dark:bg-[#D4A373]/15 dark:text-[#E8C7A4]',
              collapsed && 'justify-center px-0'
            )}
            title={
              mode === 'supabase'
                ? 'Connected to Supabase PostgreSQL'
                : 'Local Browser Mode — Supabase credentials not configured'
            }
          >
            {mode === 'supabase' ? <CloudCheck className="h-3.5 w-3.5 shrink-0" /> : <CloudOff className="h-3.5 w-3.5 shrink-0" />}
            {!collapsed && (
              <span className="truncate">
                {mode === 'supabase' ? t('Supabase configured', 'Supabase இணைந்தது') : t('Local Mode (No Cloud)', 'உள்ளூர் முறை')}
              </span>
            )}
          </div>

          <div className={cn('flex items-center gap-1.5', collapsed && 'flex-col')}>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
              className="outline-btn flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold"
              aria-label="Toggle language"
            >
              <Languages className="h-3.5 w-3.5" />
              {!collapsed && <span>{lang === 'en' ? 'தமிழ்' : 'English'}</span>}
            </button>
            <button
              type="button"
              onClick={() => setDark(!dark)}
              className="outline-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>

          {!collapsed && (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-muted)]/60 px-2.5 py-2">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[var(--text)]">{profile?.name || user?.email?.split('@')[0] || 'User'}</p>
                <p className="truncate text-[11px] text-muted">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={() => void signOut()}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-soft hover:bg-[var(--bg-elevated)] hover:text-rose-600"
                aria-label={t('Sign out', 'வெளியேறு')}
                title={t('Sign out', 'வெளியேறு')}
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile compact header */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-3 backdrop-blur lg:hidden">
        <NavLink to="/dashboard" className="flex items-center gap-2 min-w-0">
          <BrandMark size={28} />
          <span className="font-display text-lg font-semibold truncate hidden min-[375px]:inline">Life365</span>
        </NavLink>
        <div className="flex items-center gap-1.5">
          <NavLink to="/goals" className="outline-btn flex h-9 w-9 items-center justify-center rounded-lg" aria-label={t('Goals','இலக்குகள்')}><Target className="h-4 w-4"/></NavLink>
          <NavLink to="/mood" className="outline-btn flex h-9 w-9 items-center justify-center rounded-lg" aria-label={t('Mood','மனநிலை')}><Smile className="h-4 w-4"/></NavLink>
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
            className="outline-btn rounded-lg px-2.5 py-1.5 text-xs font-semibold"
            aria-label="Toggle language"
          >
            {lang === 'en' ? 'த' : 'EN'}
          </button>
          <button
            type="button"
            onClick={() => setDark(!dark)}
            className="outline-btn flex h-8 w-8 items-center justify-center rounded-lg"
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
          <NavLink
            to="/settings"
            className="outline-btn flex h-8 w-8 items-center justify-center rounded-lg"
            aria-label={t('Settings', 'அமைப்புகள்')}
          >
            <Settings className="h-3.5 w-3.5" />
          </NavLink>
        </div>
      </header>

      {/* Main scrollable content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {mode === 'local' && (
          <div className="border-b border-[#D4A373]/35 bg-[#F5EADE]/85 px-4 py-2 text-xs text-[#6B4621] dark:bg-[#392d23] dark:text-[#E8C7A4]">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-medium">
                <CloudOff className="h-3.5 w-3.5 shrink-0" />
                {t(
                  'Local Browser Mode: Supabase credentials are not configured yet. Changes persist in this browser only.',
                  'உள்ளூர் உலாவி முறை: Supabase இணைக்கப்படவில்லை. மாற்றங்கள் இந்த உலாவியில் மட்டுமே சேமிக்கப்படும்.'
                )}
              </span>
              <NavLink to="/settings" className="font-semibold underline underline-offset-2">
                {t('Setup guide', 'அமைப்பு வழிகாட்டி')}
              </NavLink>
            </div>
          </div>
        )}

        {(error || notice) && (
          <div className="mx-auto mt-3 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
            <div
              role="status"
              className={cn(
                'flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-sm font-medium',
                error
                  ? 'bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-900'
                  : 'bg-sage-50 text-sage-800 border border-sage-200 dark:bg-sage-900/50 dark:text-sage-100 dark:border-sage-800'
              )}
            >
              <span className="flex items-center gap-2">
                {error ? <AlertCircle className="h-4 w-4 shrink-0" /> : <CheckCircle2 className="h-4 w-4 shrink-0" />}
                {error || notice}
              </span>
              <button type="button" onClick={clearMessages} aria-label="Dismiss notification">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-28 sm:px-6 lg:px-8 lg:py-8 lg:pb-10">
          <Outlet context={{ openQuickAdd: () => setQuickOpen(true) }} />
        </main>
      </div>

      {/* Mobile Floating Quick Add + Bottom Navigation */}
      <button
        type="button"
        onClick={() => setQuickOpen(true)}
        className="primary fixed bottom-20 right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full shadow-glow lg:hidden"
        aria-label={t('Quick Add', 'விரைவாக சேர்க்க')}
      >
        <Plus className="h-5 w-5" />
      </button>

      <nav
        className="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-[var(--border)] bg-[var(--bg-elevated)]/95 px-1 py-2 backdrop-blur lg:hidden"
        aria-label="Mobile navigation"
      >
        {mobileNav.map(item => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[11px] font-medium transition-colors',
                  isActive ? 'text-[var(--primary)] font-semibold' : 'text-muted'
                )
              }
            >
              <Icon className="h-5 w-5" />
              <span>{t(item.en, item.ta)}</span>
            </NavLink>
          )
        })}
      </nav>

      <QuickAddModal key={String(quickOpen)+initialTab} open={quickOpen} onClose={() => setQuickOpen(false)} initialTab={initialTab} />
    </div>
  )
}

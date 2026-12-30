import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  CalendarRange,
  Repeat,
  ShieldCheck,
  Smile,
  Target,
  BookOpen,
} from 'lucide-react'
import { BrandMark, Badge } from '../components/ui/primitives'
import { Intro } from '../components/Intro'
import { usePlatform } from '../platform'
import { MONTHS } from '../content'

export function LandingPage() {
  const { t } = usePlatform()

  const features = [
    {
      icon: Target,
      enTitle: 'Annual Goals & Milestones',
      taTitle: 'ஆண்டு இலக்குகள் & மைல்கற்கள்',
      enDesc: 'Organize career, finance, health, learning, travel, and personal goals with clear milestones and real progress.',
      taDesc: 'தொழில், நிதி, ஆரோக்கியம், கல்வி மற்றும் பயண இலக்குகளைத் தெளிவான மைல்கற்களுடன் கண்காணிக்கவும்.'
    },
    {
      icon: CalendarRange,
      enTitle: '12 Monthly Chapters',
      taTitle: '12 மாத அத்தியாயங்கள்',
      enDesc: 'January to December 2027, each with its own palette, theme, opening dialogue, calendar, notes, and monthly plan.',
      taDesc: 'ஜனவரி முதல் டிசம்பர் 2027 வரை தனித்தனி வண்ணம், தீம், ஊக்க வரிகள் மற்றும் நாட்காட்டியுடன்.'
    },
    {
      icon: Repeat,
      enTitle: 'True Scheduled Habit Streaks',
      taTitle: 'உண்மையான பழக்கத் தொடர்ச்சி',
      enDesc: 'Configure custom schedules per habit. Streaks respect rest days and never invent fake progress.',
      taDesc: 'ஒவ்வொரு பழக்கத்திற்கும் தனிப்பட்ட அட்டவணை. ஓய்வு நாட்களை மதிக்கும் உண்மையான ஸ்ட்ரீக் கணக்கீடு.'
    },
    {
      icon: BookOpen,
      enTitle: 'Private Journal & Notes',
      taTitle: 'தனிப்பட்ட நாட்குறிப்பு & குறிப்புகள்',
      enDesc: 'Daily journal, gratitude log, brain dump, and lessons learned — private to your account with clear save status.',
      taDesc: 'தினசரி நாட்குறிப்பு, நன்றி குறிப்புகள், மனப் பதிவு மற்றும் கற்ற பாடங்கள் — முழுமையான தனியுரிமையுடன்.'
    },
    {
      icon: Smile,
      enTitle: 'Daily Mood & Year in Pixels',
      taTitle: 'தினசரி மனநிலை & பிக்சல்கள்',
      enDesc: 'One honest tap a day across five moods. Blank days stay blank — never guessed from your journal.',
      taDesc: 'ஐந்து மனநிலைகளில் தினமும் ஒரு பதிவு. வெற்று நாட்கள் எப்போதும் வெற்றாகவே இருக்கும்.'
    },
    {
      icon: ShieldCheck,
      enTitle: 'Private by Default',
      taTitle: 'இயல்பாகவே தனிப்பட்டது',
      enDesc: 'Built for PostgreSQL Row Level Security so one person can never read or modify another person’s story.',
      taDesc: 'ஒவ்வொரு பயனரின் தரவும் பாதுகாப்பாகப் பிரிக்கப்பட்டுள்ளது. யாருடைய தகவலும் பகிரப்படாது.'
    }
  ]

  return (
    <div className="min-h-screen bg-canvas text-[var(--text)] grain-bg">
      <Intro/>
      {/* Core Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">{t('Core experience', 'முக்கிய அம்சங்கள்')}</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-medium">
            {t('Everything your year needs, without the noise.', 'தேவையற்ற சத்தமில்லாமல், உங்கள் ஆண்டிற்குத் தேவையான அனைத்தும்.')}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, idx) => {
            const Icon = f.icon
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.04 }}
                className="surface p-6 transition-transform hover:-translate-y-0.5"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary)]/12 text-[var(--primary)]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-medium">{t(f.enTitle, f.taTitle)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-soft">{t(f.enDesc, f.taDesc)}</p>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* 12 Chapters Strip */}
      <section id="chapters" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">2027</p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-medium">
              {t('Twelve chapters, each with its own rhythm.', 'பன்னிரண்டு அத்தியாயங்கள், ஒவ்வொன்றும் தனித்துவமானது.')}
            </h2>
          </div>
          <p className="text-sm text-muted">{t('Jan → Dec 2027', 'ஜன → டிச 2027')}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {MONTHS.map(m => (
            <div
              key={m.index}
              className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 transition-all hover:shadow-card"
            >
              <div className="mb-3 flex items-center justify-between">
                <span
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold text-white"
                  style={{ backgroundColor: m.accent }}
                >
                  {m.mottoSymbol}
                </span>
                <span className="text-xs font-semibold text-muted">{t(m.en, m.ta)}</span>
              </div>
              <p className="font-display text-base font-medium text-[var(--text)]">{t(m.themeEn, m.themeTa)}</p>
              <p className="mt-1 text-xs leading-relaxed text-soft line-clamp-2">{t(m.dialogueEn, m.dialogueTa)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Monthly Wrapped & Tamil Roast Intro */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div id="wrapped" className="surface overflow-hidden p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <Badge tone="sage" className="mb-4">{t('Coming soon', 'விரைவில்')}</Badge>
              <h3 className="font-display text-2xl sm:text-3xl font-medium">
                {t('Monthly Wrapped — your chapter in review.', 'மாதாந்திர ரேப் — உங்கள் மாதக் கதை.')}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-soft">
                {t(
                  'On the first day of every new month, Life365 gathers your completed tasks, goals, habit streaks, moods, and reflections into story-style recap cards. January unlocks February 1, 2027 — powered strictly by real records.',
                  'ஒவ்வொரு புதிய மாதத்தின் முதல் நாளும், உங்கள் முடித்த பணிகள், இலக்குகள், பழக்க ஸ்ட்ரீக்குகள் மற்றும் மனநிலைகளை அழகிய கதை அட்டைகளாகத் தொகுக்கும். ஜனவரி ரேப் பிப்ரவரி 1, 2027 அன்று திறக்கும்.'
                )}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-full bg-[var(--bg-muted)] px-3 py-1 text-xs font-medium">{t('Task completion %', 'பணி நிறைவு %')}</span>
              <span className="rounded-full bg-[var(--bg-muted)] px-3 py-1 text-xs font-medium">{t('Longest streak', 'சிறந்த தொடர்ச்சி')}</span>
              <span className="rounded-full bg-[var(--bg-muted)] px-3 py-1 text-xs font-medium">{t('Smart carry-forward', 'மீதப் பணி மாற்றல்')}</span>
            </div>
          </div>

          <div id="roast" className="relative overflow-hidden rounded-[1.25rem] border border-[#D4A373]/35 bg-[#F7EFE5] dark:bg-[#231F1A] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <Badge tone="gold" className="mb-4">{t('100% Optional · Safe Humor', '100% விருப்பம் · அன்பான நகைச்சுவை')}</Badge>
              <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#202922] dark:text-[#F5EEE4]">
                {t('Tamil Roast Mode — a friend who keeps it playful.', 'தமிழ் ரோஸ்ட் முறை — ஜாலியான நண்பன்.')}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#4E4234] dark:text-[#D1C4B4]">
                {t(
                  'Opt in for playful reminders about rescheduled tasks. Switch back to a friendly, motivational or professional voice anytime.',
                  'நட்பான, ஊக்கமளிக்கும், தொழில்முறை அல்லது விருப்பமான தமிழ் ரோஸ்ட் முறையைத் தேர்ந்தெடுக்கலாம். எப்போதும் மரியாதையாகவும், உணர்வுகளைப் புண்படுத்தாமலும் ஜாலியாக ஊக்குவிக்கும்.'
                )}
              </p>
            </div>
            <div className="mt-6 rounded-2xl bg-white/80 dark:bg-black/25 border border-[#D4A373]/25 p-4 text-sm italic text-[#3A3024] dark:text-[#EFE2D2]">
              “{t(
                'A task moved 3 times — break it into a 5-minute win today and claim the comeback!',
                'ஒரு சின்ன டாஸ்கை 3 தடவை தள்ளி வெச்சிருக்கீங்க… அதை 2 நிமிஷத்துல முடிச்சு மாஸ் காட்டலாமே!'
              )}”
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
        <div className="rounded-3xl p-8 sm:p-12 text-center text-white shadow-glow" style={{ background: 'linear-gradient(135deg, #52796F 0%, #354F52 100%)' }}>
          <h2 className="font-display text-3xl sm:text-4xl font-medium">
            {t('Start Chapter 01 with intention.', 'அத்தியாயம் 01-ஐத் தெளிவோடு தொடங்குங்கள்.')}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-white/85">
            {t(
              'Plan your 2027 goals, protect your daily rhythm, and watch your real story unfold across 365 days.',
              'உங்கள் 2027 இலக்குகளைத் திட்டமிடுங்கள், தினசரி பழக்கங்களைக் காத்திடுங்கள், 365 நாட்களின் உண்மையான கதையை உருவாக்குங்கள்.'
            )}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/auth?mode=signup"
              className="inline-flex items-center gap-2 rounded-xl bg-[#F8F7F2] px-6 py-3 text-sm font-semibold text-[#202922] transition-transform hover:scale-[1.02]"
            >
              {t('Create Free Account', 'இலவச கணக்கு உருவாக்கு')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--bg-elevated)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandMark size={28} />
            <div>
              <p className="font-display text-base font-semibold leading-none">Life365</p>
              <p className="text-xs text-muted">{t('Plan. Live. Laugh. Grow.', 'திட்டமிடு. வாழு. சிரி. வளர்.')}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-muted">
            <Link to="/auth" className="hover:text-[var(--text)]">{t('Log in', 'உள்நுழைக')}</Link>
            <Link to="/auth?mode=signup" className="hover:text-[var(--text)]">{t('Sign up', 'பதிவு செய்க')}</Link>
            <span>© 2027 Life365</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

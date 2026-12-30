import React from 'react'
import { Database, Sparkles } from 'lucide-react'
import { Badge, Card, PageHeader } from '../components/ui/primitives'
import { usePlatform } from '../platform'
import { DAY2_ROADMAP } from '../content'

export function Day2PreviewPage() {
  const { t, data } = usePlatform()

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t('Day 2 readiness', 'நாள் 2 தயார்நிலை')}
        title={t('Upcoming Features', 'வரவிருக்கும் அம்சங்கள்')}
        subtitle={t(
          'These modules are intentionally scheduled for Day 2 or P1 backlog. We keep them clearly marked instead of showing non-functional stubs.',
          'இந்த அம்சங்கள் நாள் 2 அல்லது P1 திட்டத்தில் உள்ளன. முழுமையற்ற அம்சங்களைச் செயல்படுவது போலக் காட்டாமல் வெளிப்படையாகக் குறிப்பிட்டுள்ளோம்.'
        )}
      />

      <Card className="bg-[var(--bg-muted)]/45 border-dashed">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)]/12 text-[var(--primary)]">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-medium">{t('Live Data Foundation Ready', 'தரவு அடித்தளம் தயார்')}</h2>
            <p className="mt-1 text-sm text-soft">
              {t(
                `Your workspace already records ${data.tasks.length} tasks, ${data.task_history.length} task history events, ${data.habit_logs.length} habit logs, ${data.mood_logs.length} mood check-ins, and ${data.journal_entries.length} journal entries — ready to feed Monthly Wrapped and Year in Pixels cleanly.`,
                `உங்கள் கணக்கில் ஏற்கனவே ${data.tasks.length} பணிகள், ${data.task_history.length} வரலாற்று நிகழ்வுகள், ${data.habit_logs.length} பழக்கப் பதிவுகள், ${data.mood_logs.length} மனநிலை பதிவுகள் மற்றும் ${data.journal_entries.length} நாட்குறிப்புகள் உள்ளன.`
              )}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {DAY2_ROADMAP.map((item, idx) => (
          <Card key={idx} className="flex items-start justify-between gap-3 p-5">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <p className="text-sm font-medium">{t(item.en, item.ta)}</p>
            </div>
            <Badge tone={item.status.includes('P0') ? 'sage' : 'gold'}>{item.status}</Badge>
          </Card>
        ))}
      </div>
    </div>
  )
}

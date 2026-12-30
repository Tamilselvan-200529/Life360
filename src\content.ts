import type { Language } from './model'

export interface MonthChapter {
  index: number // 1..12
  en: string
  ta: string
  shortEn: string
  themeEn: string
  themeTa: string
  dialogueEn: string
  dialogueTa: string
  accent: string
  accentSoft: string
  gradient: string
  mottoSymbol: string
}

// Exact themes and opening dialogues from Life365_2027_Product_Documentation.docx (Page 5)
export const MONTHS: MonthChapter[] = [
  {
    index: 1, en: 'January', ta: 'ஜனவரி', shortEn: 'Jan',
    themeEn: 'New Beginning', themeTa: 'புதிய தொடக்கம்',
    dialogueEn: 'This is your year. Make it count.',
    dialogueTa: 'இது உங்கள் ஆண்டு. ஒவ்வொரு நாளையும் அர்த்தமுள்ளதாக்குங்கள்.',
    accent: '#52796F', accentSoft: '#E4EDE9',
    gradient: 'linear-gradient(135deg, #52796F 0%, #354F52 100%)', mottoSymbol: '01'
  },
  {
    index: 2, en: 'February', ta: 'பிப்ரவரி', shortEn: 'Feb',
    themeEn: 'Self Love', themeTa: 'தன்னன்பு',
    dialogueEn: 'Become the person you deserve to be.',
    dialogueTa: 'நீங்கள் பெறத் தகுதியான மனிதராக மாறுங்கள்.',
    accent: '#A96B6D', accentSoft: '#F5E8E8',
    gradient: 'linear-gradient(135deg, #A96B6D 0%, #7F4D50 100%)', mottoSymbol: '02'
  },
  {
    index: 3, en: 'March', ta: 'மார்ச்', shortEn: 'Mar',
    themeEn: 'Discipline', themeTa: 'ஒழுக்கம்',
    dialogueEn: 'Discipline today, freedom tomorrow.',
    dialogueTa: 'இன்று ஒழுக்கம், நாளை சுதந்திரம்.',
    accent: '#4A6B82', accentSoft: '#E5EDF2',
    gradient: 'linear-gradient(135deg, #4A6B82 0%, #2F4858 100%)', mottoSymbol: '03'
  },
  {
    index: 4, en: 'April', ta: 'ஏப்ரல்', shortEn: 'Apr',
    themeEn: 'Growth', themeTa: 'வளர்ச்சி',
    dialogueEn: 'Small steps create big changes.',
    dialogueTa: 'சிறிய அடிகள் பெரிய மாற்றங்களை உருவாக்கும்.',
    accent: '#5A8259', accentSoft: '#E6F0E6',
    gradient: 'linear-gradient(135deg, #5A8259 0%, #3A5A3A 100%)', mottoSymbol: '04'
  },
  {
    index: 5, en: 'May', ta: 'மே', shortEn: 'May',
    themeEn: 'Confidence', themeTa: 'தன்னம்பிக்கை',
    dialogueEn: 'Believe in your own journey.',
    dialogueTa: 'உங்கள் சொந்தப் பயணத்தை நம்புங்கள்.',
    accent: '#B58445', accentSoft: '#F6EEE0',
    gradient: 'linear-gradient(135deg, #B58445 0%, #8A622E 100%)', mottoSymbol: '05'
  },
  {
    index: 6, en: 'June', ta: 'ஜூன்', shortEn: 'Jun',
    themeEn: 'Consistency', themeTa: 'தொடர்ச்சி',
    dialogueEn: "Keep going, even when it's hard.",
    dialogueTa: 'கடினமாக இருந்தாலும் தொடர்ந்து முன்னேறுங்கள்.',
    accent: '#3F787A', accentSoft: '#E2EEEE',
    gradient: 'linear-gradient(135deg, #3F787A 0%, #285153 100%)', mottoSymbol: '06'
  },
  {
    index: 7, en: 'July', ta: 'ஜூலை', shortEn: 'Jul',
    themeEn: 'Reset', themeTa: 'மீட்டமைப்பு',
    dialogueEn: "It's never too late to start again.",
    dialogueTa: 'மீண்டும் தொடங்க ஒருபோதும் தாமதமில்லை.',
    accent: '#637C6D', accentSoft: '#E7EEEA',
    gradient: 'linear-gradient(135deg, #637C6D 0%, #405448 100%)', mottoSymbol: '07'
  },
  {
    index: 8, en: 'August', ta: 'ஆகஸ்ட்', shortEn: 'Aug',
    themeEn: 'Courage', themeTa: 'தைரியம்',
    dialogueEn: 'Choose courage over comfort.',
    dialogueTa: 'சௌகரியத்தை விட தைரியத்தைத் தேர்ந்தெடுங்கள்.',
    accent: '#9E6240', accentSoft: '#F5EAE2',
    gradient: 'linear-gradient(135deg, #9E6240 0%, #734329 100%)', mottoSymbol: '08'
  },
  {
    index: 9, en: 'September', ta: 'செப்டம்பர்', shortEn: 'Sep',
    themeEn: 'Focus', themeTa: 'கவனம்',
    dialogueEn: 'Focus on progress, not perfection.',
    dialogueTa: 'பூரணத்தில் அல்ல, முன்னேற்றத்தில் கவனம் செலுத்துங்கள்.',
    accent: '#5B6488', accentSoft: '#E7E9F2',
    gradient: 'linear-gradient(135deg, #5B6488 0%, #3E4463 100%)', mottoSymbol: '09'
  },
  {
    index: 10, en: 'October', ta: 'அக்டோபர்', shortEn: 'Oct',
    themeEn: 'Achievement', themeTa: 'சாதனை',
    dialogueEn: 'Your efforts will speak for you.',
    dialogueTa: 'உங்கள் முயற்சிகள் உங்களுக்காகப் பேசும்.',
    accent: '#B0763F', accentSoft: '#F5EBE0',
    gradient: 'linear-gradient(135deg, #B0763F 0%, #7E5128 100%)', mottoSymbol: '10'
  },
  {
    index: 11, en: 'November', ta: 'நவம்பர்', shortEn: 'Nov',
    themeEn: 'Gratitude', themeTa: 'நன்றி உணர்வு',
    dialogueEn: "Appreciate how far you've come.",
    dialogueTa: 'நீங்கள் கடந்து வந்த தூரத்தைப் போற்றுங்கள்.',
    accent: '#7D6A58', accentSoft: '#EFEBE6',
    gradient: 'linear-gradient(135deg, #7D6A58 0%, #57483A 100%)', mottoSymbol: '11'
  },
  {
    index: 12, en: 'December', ta: 'டிசம்பர்', shortEn: 'Dec',
    themeEn: 'Reflection', themeTa: 'சிந்தனை',
    dialogueEn: "Celebrate the person you've become.",
    dialogueTa: 'நீங்கள் உருவாகியுள்ள அழகிய மனிதரைக் கொண்டாடுங்கள்.',
    accent: '#465D56', accentSoft: '#E3EAE7',
    gradient: 'linear-gradient(135deg, #465D56 0%, #2C3D38 100%)', mottoSymbol: '12'
  }
]

export const GOAL_CATEGORIES = [
  { id: 0, en: 'Career', ta: 'தொழில்', color: '#4A6B82' },
  { id: 1, en: 'Education', ta: 'கல்வி', color: '#5B6488' },
  { id: 2, en: 'Finance', ta: 'நிதி', color: '#B58445' },
  { id: 3, en: 'Health', ta: 'ஆரோக்கியம்', color: '#52796F' },
  { id: 4, en: 'Personal Development', ta: 'தனிப்பட்ட வளர்ச்சி', color: '#5A8259' },
  { id: 5, en: 'Relationships', ta: 'உறவுகள்', color: '#A96B6D' },
  { id: 6, en: 'Travel', ta: 'பயணம்', color: '#3F787A' },
  { id: 7, en: 'Other', ta: 'மற்றவை', color: '#7D6A58' }
]

export const PRIORITIES = [
  { id: 0, en: 'High', ta: 'முக்கியம்', bg: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200' },
  { id: 1, en: 'Medium', ta: 'நடுத்தரம்', bg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200' },
  { id: 2, en: 'Low', ta: 'குறைவு', bg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200' }
]

export const MOODS = [
  { id: 0, en: 'Amazing', ta: 'அருமை', color: '#2E7D6B', bg: '#D8EFE8', emoji: '✨' },
  { id: 1, en: 'Good', ta: 'நல்லது', color: '#6E9A62', bg: '#E4F1DF', emoji: '🙂' },
  { id: 2, en: 'Okay', ta: 'பரவாயில்லை', color: '#D4A373', bg: '#F7ECDE', emoji: '😐' },
  { id: 3, en: 'Sad', ta: 'வருத்தம்', color: '#6E85A1', bg: '#E5ECF4', emoji: '😔' },
  { id: 4, en: 'Difficult', ta: 'கடினம்', color: '#A65F5F', bg: '#F4E3E3', emoji: '🌧️' }
]

export const PERSONALITIES = [
  {
    id: 0, key: 'friendly',
    en: 'Friendly Mode', ta: 'நட்பான முறை',
    descEn: 'Warm, gentle encouragement that celebrates every step.',
    descTa: 'ஒவ்வொரு அடியையும் அன்போடு ஊக்குவிக்கும் நண்பன்.'
  },
  {
    id: 1, key: 'motivational',
    en: 'Motivational Mode', ta: 'ஊக்கமளிக்கும் முறை',
    descEn: 'Clear momentum prompts to help you stay on track.',
    descTa: 'தொடர்ந்து முன்னேற தெளிவான உற்சாக வார்த்தைகள்.'
  },
  {
    id: 2, key: 'tamil_roast',
    en: 'Tamil Roast Mode', ta: 'தமிழ் ரோஸ்ட் முறை',
    descEn: 'Optional playful Tamil banter — strictly kind, never shaming.',
    descTa: 'விருப்பப்பட்டால் மட்டும் ஜாலியான தமிழ் கிண்டல் — எப்போதும் அன்பாக.'
  },
  {
    id: 3, key: 'professional',
    en: 'Professional Mode', ta: 'தொழில்முறை',
    descEn: 'Concise, structured feedback focused on progress.',
    descTa: 'சுருக்கமான, தெளிவான முன்னேற்றக் குறிப்புகள்.'
  }
]

export const JOURNAL_KINDS = [
  { id: 0, en: 'Daily Journal', ta: 'தினசரி நாட்குறிப்பு' },
  { id: 1, en: 'Gratitude', ta: 'நன்றி குறிப்பு' },
  { id: 2, en: 'Brain Dump', ta: 'மனப் பதிவு' },
  { id: 3, en: 'Lessons Learned', ta: 'கற்ற பாடங்கள்' },
  { id: 4, en: 'Reflection', ta: 'சிந்தனை' }
]

export const NOTE_KINDS = [
  { id: 0, en: 'Personal Note', ta: 'தனிப்பட்ட குறிப்பு' },
  { id: 1, en: 'Brain Dump', ta: 'மனப் பதிவு' },
  { id: 2, en: 'Gratitude', ta: 'நன்றி' },
  { id: 3, en: 'Lesson Learned', ta: 'கற்ற பாடம்' },
  { id: 4, en: 'Idea', ta: 'யோசனை' },
  { id: 5, en: 'Monthly Note', ta: 'மாதக் குறிப்பு' }
]

export const WEEKDAYS_SHORT = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ta: ['ஞா', 'தி', 'செ', 'பு', 'வி', 'வெ', 'ச']
}

export const COMMON_TIMEZONES = [
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Dubai',
  'Asia/Tokyo',
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Australia/Sydney',
  'UTC'
]

export const DATE_CATEGORIES = [
  { id: 'personal', en: 'Personal', ta: 'தனிப்பட்ட' },
  { id: 'birthday', en: 'Birthday', ta: 'பிறந்தநாள்' },
  { id: 'deadline', en: 'Deadline', ta: 'கடைசி தேதி' },
  { id: 'festival', en: 'Festival', ta: 'பண்டிகை' },
  { id: 'travel', en: 'Travel', ta: 'பயணம்' },
  { id: 'other', en: 'Other', ta: 'மற்றவை' }
]

export const DAY2_ROADMAP = [
  { en: 'Monthly Wrapped & Story Cards', ta: 'மாதாந்திர ரேப் & கதை அட்டைகள்', status: 'P0 · Day 2' },
  { en: 'Roast My Month Engine (full trigger matrix)', ta: 'ரோஸ்ட் மை மந்த் இயந்திரம்', status: 'P0 · Day 2' },
  { en: 'Year in Pixels (365-day matrix)', ta: 'ஆண்டு பிக்சல்களில் (365 நாட்கள்)', status: 'P0 · Day 2' },
  { en: 'Smart Carry Forward for pending tasks', ta: 'மீதமுள்ள பணிகளை அடுத்த மாதத்திற்கு மாற்றல்', status: 'P0 · Day 2' },
  { en: 'PWA installation & offline shell', ta: 'PWA நிறுவல் & ஆஃப்லைன் ஆதரவு', status: 'P0 · Day 2' },
  { en: 'Yearly Wrapped (2027 recap)', ta: '2027 ஆண்டு இறுதி ரேப்', status: 'P1' },
  { en: 'Vision Board & Monthly Memories', ta: 'கனவுப் பலகை & மாத நினைவுகள்', status: 'P1' },
  { en: 'Finance Tracker & No-Spend Challenge', ta: 'நிதி கண்காணிப்பு', status: 'P1' },
  { en: 'Bucket List & Letter to Future Me', ta: 'ஆசைப் பட்டியல் & எதிர்காலத்திற்கு கடிதம்', status: 'P1' },
  { en: 'Achievement Badges & Shareable Recaps', ta: 'சாதனை பேட்ஜ்கள் & பகிர்வு அட்டைகள்', status: 'P1' }
]

// Safe deterministic companion response based strictly on real activity counts.
// Follows Documentation p.7 boundaries: never teases on appearance, health, grief, finances, mood, or zero activity.
export function companionLine(
  personality: number,
  lang: Language,
  stats: { completedTasks: number; totalTasks: number; rescheduled: number; completedGoals: number; totalGoals: number; bestStreak: number }
): string {
  const { completedTasks, totalTasks, rescheduled, completedGoals, totalGoals, bestStreak } = stats

  // Zero activity — always gentle fresh start, never roast
  if (totalTasks === 0 && totalGoals === 0 && bestStreak === 0) {
    if (personality === 2 && lang === 'ta') return 'இன்னும் எதுவும் எழுதலையா? பரவாயில்லை பாஸ் — ஒரு சின்ன டாஸ்க் போட்டு 2027-ஐ ஜாலியா தொடங்கலாம்!'
    if (personality === 2) return 'Clean slate! No shame here — add one small task and let the story begin.'
    if (personality === 1) return lang === 'ta' ? 'ஒவ்வொரு பெரிய பயணமும் முதல் அடியில் தான் தொடங்கும். இன்றைய முதல் இலக்கைச் சேருங்கள்!' : 'Every great year starts with a single step. Add your first task today.'
    if (personality === 3) return lang === 'ta' ? 'பதிவுகள் இல்லை. தொடங்க ஒரு பணியைச் சேர்க்கவும்.' : 'No activity recorded yet. Create a task or goal to begin tracking.'
    return lang === 'ta' ? 'வரவேற்கிறோம்! அவசரமில்லை — ஒரு சிறிய திட்டத்தோடு இனிதே தொடங்கலாம்.' : 'Welcome! No rush — start gently with one small intention for today.'
  }

  // All goals completed
  if (totalGoals > 0 && completedGoals === totalGoals) {
    if (personality === 2) return lang === 'ta' ? 'எல்லா கோலும் முடிச்சுட்டீங்களே! இது வேற லெவல் மாஸ்!' : 'Every single goal completed! Absolute legend energy!'
    return lang === 'ta' ? 'அற்புதம்! உங்கள் இலக்குகள் அனைத்தையும் நிறைவேற்றிவிட்டீர்கள்.' : 'Incredible work — every active goal is marked complete.'
  }

  // Streak milestone
  if (bestStreak >= 7) {
    if (personality === 2) return lang === 'ta' ? `${bestStreak} நாள் ஸ்ட்ரீக்! இப்படியே போனா பழக்கமே உங்ககிட்ட ஆட்டோகிராஃப் கேட்கும்!` : `${bestStreak}-day streak! At this pace, discipline is asking you for tips!`
    return lang === 'ta' ? `${bestStreak} நாள் தொடர்ச்சி! இந்த ஒழுக்கத்தைப் பாராட்டுகிறோம்.` : `A ${bestStreak}-day habit streak — your consistency is showing.`
  }

  // Repeated postponements (only based on recorded reschedules)
  if (rescheduled >= 3) {
    if (personality === 2) return lang === 'ta' ? `ஒரு சின்ன டாஸ்கை ${rescheduled} தடவை தள்ளி வெச்சிருக்கீங்க… அதை 2 நிமிஷத்துல முடிச்சிடலாமே!` : `A task moved ${rescheduled} times — maybe break it into a tiny 5-minute win today?`
    if (personality === 3) return lang === 'ta' ? `${rescheduled} பணிகள் மாற்றப்பட்டுள்ளன. சிறிய படிகளாகப் பிரித்துப் பாருங்கள்.` : `${rescheduled} reschedules logged. Consider narrowing scope into smaller steps.`
    return lang === 'ta' ? 'சில பணிகள் தள்ளி வைக்கப்பட்டுள்ளன. ஒரு சிறிய அடியிலிருந்து தொடங்கலாம்.' : 'A few tasks moved forward. Picking one small piece can unlock momentum.'
  }

  // Halfway tasks completed
  if (totalTasks >= 2 && completedTasks * 2 >= totalTasks && completedTasks < totalTasks) {
    if (personality === 2) return lang === 'ta' ? `${totalTasks}-ல ${completedTasks} முடிஞ்சிருச்சு! பாதி கிணறு தாண்டியாச்சு, மீதியையும் ஸ்மூத்தா முடிச்சிடலாம்!` : `${completedTasks} of ${totalTasks} tasks done — halfway there! Strong opening ceremony, now let's land the rest.`
    if (personality === 1) return lang === 'ta' ? `${totalTasks}-ல் ${completedTasks} முடிந்தது! இதே வேகத்தைத் தொடருங்கள்.` : `${completedTasks} of ${totalTasks} completed. Keep that rhythm going.`
    if (personality === 3) return lang === 'ta' ? `${completedTasks}/${totalTasks} பணிகள் முடிந்துள்ளன.` : `${completedTasks}/${totalTasks} tasks completed so far.`
    return lang === 'ta' ? `இன்று ${completedTasks}/${totalTasks} பணிகளை முடித்துவிட்டீர்கள். நன்றாகச் செல்கிறது!` : `You've checked off ${completedTasks} of ${totalTasks} tasks. Nice steady pace!`
  }

  // All tasks completed
  if (totalTasks > 0 && completedTasks === totalTasks) {
    if (personality === 2) return lang === 'ta' ? 'இன்னிக்கு எல்லா டாஸ்கும் க்ளியர்! கொஞ்சம் நல்லா ரெஸ்ட் எடுங்க!' : 'All tasks cleared! Go celebrate with some well-earned rest.'
    return lang === 'ta' ? 'அனைத்துப் பணிகளும் நிறைவடைந்துவிட்டன! நன்றாக ஓய்வெடுங்கள்.' : 'Every planned task is complete. Take a calm breath and enjoy your progress.'
  }

  // Default calm message
  if (personality === 2) return lang === 'ta' ? 'மெதுவா ஆனா உறுதியா போலாம். ஒரு டாஸ்க் முடிச்சாலே பெரிய வெற்றிதான்!' : 'Slow and steady still wins. One checked box today counts.'
  if (personality === 1) return lang === 'ta' ? 'ஒவ்வொரு சிறிய முயற்சியும் உங்கள் ஆண்டுக் கதையில் சேரும்.' : 'Every small check-in adds a bright line to your 2027 story.'
  if (personality === 3) return lang === 'ta' ? `முடிந்தது: ${completedTasks}/${totalTasks} பணிகள்.` : `Status: ${completedTasks}/${totalTasks} tasks completed.`
  return lang === 'ta' ? 'இன்று உங்கள் வேகத்தில் முன்னேறுங்கள். ஒவ்வொன்றும் முக்கியம்.' : 'Move at your own pace today — every intentional step matters.'
}

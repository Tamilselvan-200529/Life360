import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  applyLocal,
  clampDay,
  dateIn,
  empty,
  type Data,
  type Language,
  type Profile,
  type Table,
  type Tables,
  type Translate
} from './model'
import { isGoogleAuthEnabled, isSupabaseConfigured, supabase } from './lib/supabase'

export type AuthMode = 'supabase' | 'local'

export interface AuthUser {
  id: string
  email: string
}

interface LocalAccount {
  id: string
  email: string
  passwordHash: string
  createdAt: string
}

const LOCAL_ACCOUNTS_KEY = 'life365.v1.local_accounts'
const LOCAL_SESSION_KEY = 'life365.v1.local_session'
const LOCAL_DATA_PREFIX = 'life365.v1.data.'
const LOCAL_LANG_KEY = 'life365.v1.lang'
const LOCAL_THEME_KEY = 'life365.v1.dark'

async function hashPassword(password: string, salt: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits'])
  const digest = await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:600000,hash:'SHA-256'},key,256)
  return 'v2:'+btoa(String.fromCharCode(...new Uint8Array(digest)))
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value))
}

const CORE_TABLES: Table[] = [
  'profiles',
  'user_settings',
  'goals',
  'goal_milestones',
  'tasks',
  'task_history',
  'habits',
  'habit_logs',
  'notes',
  'journal_entries',
  'mood_logs',
  'important_dates',
  'monthly_reviews'
]

async function fetchRows(table:Table,userId:string){
  if(!supabase) throw new Error('Missing database configuration.')
  const rows:unknown[]=[]
  for(;;){
    const result=await supabase.from(table).select('*',{count:'exact'}).eq('user_id',userId)
      .order('created_at').order('id').range(rows.length,rows.length+499)
    if(result.error)throw new Error(result.error.message)
    rows.push(...result.data)
    if(!result.data.length || (result.count!==null&&rows.length>=result.count))return rows
  }
}

export interface PlatformContextValue {
  mode: AuthMode
  supabaseConfigured: boolean
  googleEnabled: boolean
  ready: boolean
  loadingData: boolean
  loadFailed: boolean
  user: AuthUser | null
  profile: Profile | null
  data: Data
  lang: Language
  dark: boolean
  timezone: string
  today: string
  realToday: string
  error: string | null
  notice: string | null
  t: Translate
  setLang: (lang: Language) => void
  setDark: (dark: boolean) => void
  clearMessages: () => void
  showNotice: (msg: string) => void
  showError: (msg: string) => void
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  signUp: (email: string, password: string) => Promise<{ ok: boolean; error?: string; needsConfirm?: boolean }>
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>
  resetPassword: (email: string) => Promise<{ ok: boolean; error?: string }>
  signOut: () => Promise<void>
  save: <K extends Table>(table: K, row: Tables[K]) => Promise<{ ok: boolean; error?: string }>
  remove: <K extends Table>(table: K, row: Tables[K]) => Promise<{ ok: boolean; error?: string }>
  refresh: () => Promise<void>
  exportData: () => void
  deleteLocalAccount: () => Promise<void>
}

const PlatformContext = createContext<PlatformContextValue | null>(null)

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const mode: AuthMode = isSupabaseConfigured ? 'supabase' : 'local'
  const owner=React.useRef<string|null>(null)
  const [loadFailed,setLoadFailed]=useState(false)
  const [ready, setReady] = useState(false)
  const [loadingData, setLoadingData] = useState(false)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [data, setData] = useState<Data>(() => empty())
  const [lang, setLangState] = useState<Language>(() => {
    const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(LOCAL_LANG_KEY) : null
    return stored === 'ta' ? 'ta' : 'en'
  })
  const [dark, setDarkState] = useState<boolean>(() => {
    const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(LOCAL_THEME_KEY) : null
    return stored === 'true'
  })
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const profile = useMemo(() => data.profiles[0] ?? null, [data.profiles])
  const settings = useMemo(() => data.user_settings[0] ?? null, [data.user_settings])

  const detectedZone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'
    } catch {
      return 'Asia/Kolkata'
    }
  }, [])

  const timezone = profile?.timezone || detectedZone
  const [clock,setClock]=useState(()=>new Date())
  useEffect(()=>{const id=setInterval(()=>setClock(new Date()),30000);return()=>clearInterval(id)},[])
  const realToday = useMemo(() => dateIn(timezone,clock), [timezone,clock])
  const today = useMemo(() => clampDay(realToday), [realToday])

  // Apply dark class and document lang attribute
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try {
      localStorage.setItem(LOCAL_THEME_KEY, String(dark))
    } catch {
      // ignore
    }
  }, [dark])

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(LOCAL_LANG_KEY, lang)
    } catch {
      // ignore
    }
  }, [lang])

  // Auto-dismiss transient notices
  useEffect(() => {
    if (!notice) return
    const id = window.setTimeout(() => setNotice(null), 4000)
    return () => window.clearTimeout(id)
  }, [notice])

  const loadLocalUserData = useCallback((userId: string) => {
    const stored = readJson<Partial<Data>>(`${LOCAL_DATA_PREFIX}${userId}`, {})
    const merged: Data = { ...empty(), ...stored }
    setData(merged)
    if (merged.profiles[0]?.language) setLangState(merged.profiles[0].language)
    if (typeof merged.user_settings[0]?.dark === 'boolean') setDarkState(merged.user_settings[0].dark)
  }, [])

  const loadSupabaseData=useCallback(async(userId:string)=>{
    if(!supabase||owner.current!==userId)return
    setLoadingData(true)
    setLoadFailed(false)
    setError(null)
    try {
      const next=empty()
      await Promise.all(CORE_TABLES.map(async tbl=>{
        const rows=await fetchRows(tbl,userId)
        ;(next as Record<Table,unknown[]>)[tbl]=rows
      }))
      if(owner.current!==userId)return
      setData(next)
      if(next.profiles[0])setLangState(next.profiles[0].language)
      if(next.user_settings[0])setDarkState(next.user_settings[0].dark)
    } catch(e){
      if(owner.current===userId){
        setLoadFailed(true)
        setError(e instanceof Error?e.message:'Unable to open planner.')
      }
    }finally{
      if(owner.current===userId)setLoadingData(false)
    }
  },[])

  useEffect(()=>{
    if(supabase){
      const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{
        const id=session?.user.id??null
        if(event==='PASSWORD_RECOVERY'&&location.pathname!=='/reset'){
          history.replaceState({},'', '/reset')
          window.dispatchEvent(new PopStateEvent('popstate'))
        }
        if(owner.current!==id||!id){
          owner.current=id
          setData(empty())
          setError(null)
          setNotice(null)
          setLoadFailed(false)
          setLoadingData(!!id)
          setUser(id?{id,email:session?.user.email??''}:null)
          if(id)setTimeout(()=>void loadSupabaseData(id),0)
        }
        setReady(true)
      })
      return ()=>{owner.current=null;subscription.unsubscribe()}
    }
    if(!['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
      setReady(true)
      return
    }
    function localSession(){
      const id=readJson<string|null>(LOCAL_SESSION_KEY,null)
      const account=readJson<LocalAccount[]>(LOCAL_ACCOUNTS_KEY,[]).find(a=>a.id===id)
      if(account){
        setUser({id:account.id,email:account.email})
        loadLocalUserData(account.id)
      }else{
        setUser(null)
        setData(empty())
      }
      setReady(true)
    }
    localSession()
    const sync=(event:StorageEvent)=>{
      if(!event.key||event.key===LOCAL_SESSION_KEY||event.key===LOCAL_ACCOUNTS_KEY||event.key===LOCAL_DATA_PREFIX+readJson(LOCAL_SESSION_KEY,null))localSession()
    }
    window.addEventListener('storage',sync)
    return()=>window.removeEventListener('storage',sync)
  },[loadLocalUserData,loadSupabaseData])

  const t: Translate = useCallback((en, ta) => (lang === 'ta' ? ta : en), [lang])

  const clearMessages = useCallback(() => {
    setError(null)
    setNotice(null)
  }, [])

  const showNotice = useCallback((msg: string) => {
    setError(null)
    setNotice(msg)
  }, [])

  const showError = useCallback((msg: string) => {
    setError(msg)
  }, [])

  const localMutation=useCallback(<K extends Table,>(table:K,row:Tables[K],remove:boolean)=>{
    try{
      if(!user||readJson(LOCAL_SESSION_KEY,null)!==user.id)throw new Error()
      const key=LOCAL_DATA_PREFIX+user.id
      const previous={...empty(),...JSON.parse(localStorage.getItem(key)??'{}')}
      const next=applyLocal(previous,table,row,remove)
      writeJson(key,next)
      setData(next)
      return {ok:true}
    }catch{
      const message=t('Could not save. Check browser storage and sign in again.','சேமிக்க முடியவில்லை. உலாவி சேமிப்பிடத்தைச் சரிபார்த்து மீண்டும் உள்நுழையவும்.')
      setError(message)
      return {ok:false,error:message}
    }
  },[user,t])

  const save = useCallback(
    async <K extends Table>(table: K, row: Tables[K]): Promise<{ ok: boolean; error?: string }> => {
      if (!user) return { ok: false, error: 'You must be signed in.' }
      if(('title' in row&&(!row.title.trim()||row.title.length>160))||('body' in row&&(!row.body.trim()||row.body.length>20000))||('name' in row&&(!row.name.trim()||row.name.length>60))||('day' in row&&(!row.day||clampDay(row.day)!==row.day))||('note' in row&&(row.note?.length??0)>500)||('notes' in row&&(row.notes?.length??0)>2000)||('description' in row&&(row.description?.length??0)>2000)){
        const msg=t('Check the date and length of your entry.','தேதி மற்றும் பதிவின் நீளத்தைச் சரிபார்க்கவும்.')
        setError(msg)
        return {ok:false,error:msg}
      }
      if('is_top_three' in row&&row.is_top_three&&data.tasks.filter(x=>x.id!==row.id&&x.day===row.day&&x.is_top_three).length>=3){
        const msg=t('Three tasks are already pinned on this day.','இந்த நாளில் ஏற்கெனவே மூன்று பணிகள் உள்ளன.')
        setError(msg)
        return {ok:false,error:msg}
      }
      const stamped = {
        ...row,
        user_id: user.id,
        updated_at: new Date().toISOString()
      } as Tables[K]

      if (mode === 'supabase' && supabase) {
        try {
          const payload = {...stamped} as Record<string,unknown>
          delete payload.created_at
          delete payload.updated_at
          const {data:savedRow,error:sErr}=await supabase.from(table).upsert(payload,{onConflict:'id'}).select().single()
          if(owner.current!==user.id)return {ok:false}
          if(sErr)throw new Error(sErr.message)
          setData(prev=>applyLocal(prev,table,savedRow as Tables[K],false))
          if(table==='tasks'){
            const rows=await fetchRows('task_history',user.id)
            if(owner.current===user.id)setData(prev=>({...prev,task_history:rows as Tables['task_history'][]}))
          }
          return { ok: true }
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Save failed.'
          setError(msg)
          return { ok: false, error: msg }
        }
      }

      return localMutation(table,stamped,false)
    },[mode,user,data.tasks,t,localMutation]
  )

  const remove = useCallback(
    async <K extends Table>(table: K, row: Tables[K]): Promise<{ ok: boolean; error?: string }> => {
      if (!user) return { ok: false, error: 'You must be signed in.' }
      if (mode === 'supabase' && supabase) {
        try {
          const { error: dErr } = await supabase.from(table).delete().eq('id', row.id).eq('user_id', user.id).select('id').single()
          if (dErr) {
            setError(dErr.message)
            return { ok: false, error: dErr.message }
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Delete failed.'
          setError(msg)
          return { ok: false, error: msg }
        }
      }
      if(mode==='local')return localMutation(table,row,true)
      if(owner.current!==user.id)return {ok:false}
      setData(prev=>applyLocal(prev,table,row,true))
      return { ok: true }
    },[mode,user,localMutation]
  )

  const setLang = useCallback(
    (nextLang: Language) => {
      setLangState(nextLang)
      if (user && profile) {
        void save('profiles', { ...profile, language: nextLang })
      }
    },
    [user, profile, save]
  )

  const setDark = useCallback(
    (nextDark: boolean) => {
      setDarkState(nextDark)
      if (user) {
        const now = new Date().toISOString()
        const nextRow: Tables['user_settings'] = settings
          ? { ...settings, dark: nextDark, updated_at: now }
          : { id: crypto.randomUUID(), user_id: user.id, created_at: now, updated_at: now, dark: nextDark }
        void save('user_settings', nextRow)
      }
    },
    [user, settings, save]
  )

  const signIn = useCallback(
    async (emailRaw: string, password: string) => {
      const email = emailRaw.trim().toLowerCase()
      if (!email || !password) return { ok: false, error: 'Please enter email and password.' }
      clearMessages()

      if (mode === 'supabase' && supabase) {
        const { data: res, error: aErr } = await supabase.auth.signInWithPassword({ email, password })
        if (aErr || !res.user) return { ok: false, error: aErr?.message || 'Sign in failed.' }

        return { ok: true }
      }

      const accounts = readJson<LocalAccount[]>(LOCAL_ACCOUNTS_KEY, [])
      const found = accounts.find(a => a.email === email)
      if (!found) return { ok: false, error: 'No local account found with that email.' }
      const hash = await hashPassword(password, found.id)
      if (hash !== found.passwordHash) return { ok: false, error: 'Incorrect password.' }
      writeJson(LOCAL_SESSION_KEY, found.id)
      setUser({ id: found.id, email: found.email })
      loadLocalUserData(found.id)
      return { ok: true }
    },
    [mode, clearMessages, loadLocalUserData, loadSupabaseData]
  )

  const signUp = useCallback(
    async (emailRaw: string, password: string) => {
      const email = emailRaw.trim().toLowerCase()
      if (!email || !email.includes('@')) return { ok: false, error: 'Enter a valid email address.' }
      if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' }
      clearMessages()

      if (mode === 'supabase' && supabase) {
        const { data: res, error: aErr } = await supabase.auth.signUp({ email, password })
        if (aErr) return { ok: false, error: aErr.message }
        if (!res.session && res.user) {
          return { ok: true, needsConfirm: true }
        }

        return { ok: true }
      }

      const accounts = readJson<LocalAccount[]>(LOCAL_ACCOUNTS_KEY, [])
      if (accounts.some(a => a.email === email)) {
        return { ok: false, error: 'An account with this email already exists.' }
      }
      const id = crypto.randomUUID()
      const passwordHash = await hashPassword(password, id)
      const nextAccounts = [...accounts, { id, email, passwordHash, createdAt: new Date().toISOString() }]
      writeJson(LOCAL_ACCOUNTS_KEY, nextAccounts)
      writeJson(LOCAL_SESSION_KEY, id)
      const fresh = empty()
      writeJson(`${LOCAL_DATA_PREFIX}${id}`, fresh)
      setUser({ id, email })
      setData(fresh)
      return { ok: true }
    },
    [mode, clearMessages, loadSupabaseData]
  )

  const signInWithGoogle = useCallback(async () => {
    if (mode !== 'supabase' || !supabase || !isGoogleAuthEnabled) {
      return { ok: false, error: 'Google sign-in requires Supabase OAuth configuration.' }
    }
    const { error: oErr } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + '/dashboard' }
    })
    if (oErr) return { ok: false, error: oErr.message }
    return { ok: true }
  }, [mode])

  const resetPassword = useCallback(
    async (emailRaw: string) => {
      const email = emailRaw.trim().toLowerCase()
      if (!email || !email.includes('@')) return { ok: false, error: 'Enter a valid email address.' }
      if (mode === 'supabase' && supabase) {
        const { error: rErr } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + '/reset'
        })
        if (rErr) return { ok: false, error: rErr.message }
        return { ok: true }
      }
      return { ok: false, error: 'Password reset emails require Supabase Auth to be configured. In Local Mode, create a new local account or clear browser storage.' }
    },
    [mode]
  )

  const signOut = useCallback(async () => {
    if (mode === 'supabase' && supabase) {
      const {error}=await supabase.auth.signOut({scope:'local'})
      if(error){setError(error.message);return}
      owner.current=null
    } else {
      localStorage.removeItem(LOCAL_SESSION_KEY)
    }
    // Always wipe private state from memory on sign out
    setUser(null)
    setData(empty())
    clearMessages()
  }, [mode, clearMessages])

  const refresh = useCallback(async () => {
    if (!user) return
    if (mode === 'supabase') await loadSupabaseData(user.id)
    else loadLocalUserData(user.id)
  }, [mode, user, loadLocalUserData, loadSupabaseData])

  const exportData = useCallback(() => {
    if (!user) return
    const payload = {
      product: 'Life365',
      exportedAt: new Date().toISOString(),
      mode,
      account: { email: user.email },
      data
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `life365-export-${realToday}.json`
    a.click()
    URL.revokeObjectURL(url)
    showNotice(t('Your data export has downloaded.', 'உங்கள் தரவு கோப்பு பதிவிறக்கப்பட்டது.'))
  }, [user, mode, data, realToday, showNotice, t])

  const deleteLocalAccount = useCallback(async () => {
    if (mode !== 'local' || !user) return
    const accounts = readJson<LocalAccount[]>(LOCAL_ACCOUNTS_KEY, []).filter(a => a.id !== user.id)
    writeJson(LOCAL_ACCOUNTS_KEY, accounts)
    localStorage.removeItem(`${LOCAL_DATA_PREFIX}${user.id}`)
    localStorage.removeItem(LOCAL_SESSION_KEY)
    setUser(null)
    setData(empty())
  }, [mode, user])

  const value: PlatformContextValue = {
    mode,
    supabaseConfigured: isSupabaseConfigured,
    googleEnabled: isGoogleAuthEnabled && isSupabaseConfigured,
    ready,
    loadingData,
    loadFailed,
    user,
    profile,
    data,
    lang,
    dark,
    timezone,
    today,
    realToday,
    error,
    notice,
    t,
    setLang,
    setDark,
    clearMessages,
    showNotice,
    showError,
    signIn,
    signUp,
    signInWithGoogle,
    resetPassword,
    signOut,
    save,
    remove,
    refresh,
    exportData,
    deleteLocalAccount
  }

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>
}

export function usePlatform() {
  const ctx = useContext(PlatformContext)
  if (!ctx) throw new Error('usePlatform must be used inside PlatformProvider')
  return ctx
}

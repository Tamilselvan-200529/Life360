import {useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {usePlatform} from '../platform'
import {supabase} from '../lib/supabase'
import {Button} from '../components/ui/button'
export function RecoveryPage(){
  const {t,user,ready,signOut}=usePlatform()
  const [message,setMessage]=useState('')
  const [busy,setBusy]=useState(false)
  const navigate=useNavigate()
  if(!ready)return <p>{t('Opening reset link…','இணைப்பைத் திறக்கிறது…')}</p>
  return <main className="surface p-6 max-w-md mx-auto my-16">
    <h1 className="font-display text-2xl mb-5">{t('Reset your password','கடவுச்சொல்லை மீட்டமைக்கவும்')}</h1>
    {user&&supabase?<form className="space-y-4" onSubmit={async e=>{
      e.preventDefault()
      const fields=new FormData(e.currentTarget)
      const password=String(fields.get('password'))
      if(password!==fields.get('confirmation')){setMessage(t('Passwords do not match.','கடவுச்சொற்கள் பொருந்தவில்லை.'));return}
      setBusy(true)
      try{
        const {error}=await supabase!.auth.updateUser({password})
        if(error)throw error
        await signOut()
        navigate('/auth',{replace:true})
      }catch{setMessage(t('Could not change password. Request a new link or try another password.','மாற்ற முடியவில்லை. புதிய இணைப்பு அல்லது வேறு கடவுச்சொல்லை முயலவும்.'))}
      finally{setBusy(false)}
    }}>
      <label className="label-text">{t('New password','புதிய கடவுச்சொல்')}<input className="field" name="password" type="password" required minLength={8} autoComplete="new-password"/></label>
      <label className="label-text">{t('Confirm password','கடவுச்சொல்லை உறுதிசெய்க')}<input className="field" name="confirmation" type="password" required minLength={8} autoComplete="new-password"/></label>
      <Button disabled={busy}>{t('Update password','கடவுச்சொல்லை மாற்று')}</Button>
      <p role="alert">{message}</p>
    </form>:<Button onClick={()=>navigate('/auth?mode=forgot')}>{t('Request a new reset link','புதிய இணைப்பைக் கோரு')}</Button>}
  </main>
}

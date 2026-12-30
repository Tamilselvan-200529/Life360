import {ArrowRight,ArrowUpRight,Check,CirclePlay,Flame,Leaf,Sun,Target,Heart,BookOpen,CalendarDays,CalendarRange,ChartNoAxesColumn,LayoutDashboard,Moon,UserRound} from 'lucide-react'
import {usePlatform} from '../platform'
import {useNavigate} from 'react-router-dom'
import {Button} from './ui/button'
import {Landscape} from './Landscape'
import type {Translate} from '../model'
import './intro.css'
export const nav=(t:Translate)=>t('Dashboard|Goals|Monthly|Planner|Habits|Journal|Mood|Profile','முகப்பு|இலக்குகள்|மாதம்|திட்டம்|பழக்கங்கள்|குறிப்புகள்|மனநிலை|சுயவிவரம்').split('|')
export const icons=[LayoutDashboard,Target,CalendarDays,CalendarRange,ChartNoAxesColumn,BookOpen,Heart,UserRound]
export function Brand(){return <span className="brand"><img width="38" height="38" src="/leaf.svg" alt=""/>Life<span>365</span></span>}
export function Tools(){
 const {dark,t,setDark,setLang,lang:language}=usePlatform()
 return <div className="tools"><button onClick={()=>setLang(language==='ta'?'en':'ta')} aria-label={t('Switch to Tamil','Switch to English')}>{language==='en'?'தமிழ்':'EN'}</button><button className="icon" title={t('Toggle theme','நிறத்தை மாற்று')} onClick={()=>setDark(!dark)}>{dark?<Sun/>:<Moon/>}</button></div>
}
export function Bar({value}:{value:number}){return <div className="track" role="progressbar" aria-label={value+'%'} aria-valuenow={value} aria-valuemax={100} aria-valuemin={0}><i style={{width:value+'%'}}/></div>}
function Preview(){
 const {t}=usePlatform()
 return <section className="sample" id="preview" aria-label={t('Sample planner','மாதிரித் திட்டம்')}>
 <aside><Brand/>{nav(t).slice(0,6).map((name,i)=>{const Icon=icons[i];return <div key={name}><Icon/>{name}</div>})}</aside>
 <div className="sample-main">
 <div className="row"><div><h2>{t('Good morning, Maya','காலை வணக்கம், மாயா')} <Sun className="morning"/></h2>
 <p>{t('Friday, January 1, 2027','வெள்ளி, ஜனவரி 1, 2027')}</p></div><span className="sample-label">{t('Sample planner','மாதிரித் திட்டம்')}</span></div>
 <div className="sample-cards">
 <div><h4><Target/>{t('Top priorities','முக்கிய பணிகள்')}</h4>{[t('Morning yoga','காலை யோகா'),t('Plan the week','வாரத் திட்டம்'),t('Read 20 pages','20 பக்கங்கள் படி')].map((item,i)=><div key={i} className="sample-item"><span>{!i&&<Check/>}</span>{item}</div>)}</div>
 <div><h4><Flame/>{t('Habit tracker','பழக்கப் பதிவு')}</h4><small>{t('Weekly progress','வார முன்னேற்றம்')}</small><div className="dots">{[1,2,3,4,5,6,7].map(i=><span key={i}>{i<5&&<Check/>}</span>)}</div><Bar value={57}/></div>
 <div><h4><Heart/>{t('Daily mood','இன்றைய மனநிலை')}</h4><p>{t('How are you feeling?','உங்கள் மனநிலை எப்படி?')}</p><div className="faces">😄 🙂 😐 🙁 😔</div></div>
 </div></div></section>
}
export function Intro(){
 const {t}=usePlatform()
 const links=[t('Features','அம்சங்கள்'),t('Monthly Wrapped','மாதச் சுருக்கம்'),t('Tamil Roast','தமிழ் கலாய்')]
 const navigate=useNavigate(),{user}=usePlatform()
 const start=()=>navigate(user?'/dashboard':'/auth?mode=signup')
 return <div className="life-intro"><header className="site-header wrap"><Brand/><nav>{['features','wrapped','roast'].map((id,i)=><a key={id} href={'#'+id}>{links[i]}</a>)}</nav><div className="cluster"><Tools/><button onClick={()=>navigate(user?'/dashboard':'/auth')}>{user?t('Dashboard','முகப்பு'):t('Log in','உள்நுழை')}</button><Button onClick={start}>{t('Get started','தொடங்கு')}<ArrowUpRight/></Button></div></header>
 <main>
 <section className="hero"><Landscape/><div className="wrap"><div className="hero-copy">
 <div className="eyebrow"><Leaf/>{t('Your 2027 life planner','உங்கள் 2027 வாழ்க்கைத் திட்டம்')}</div>
 <h1>{t('365 Days. 12 Chapters.','365 நாட்கள். 12 அத்தியாயங்கள்.')}<br/><em>{t('One Beautiful','ஒரு அழகான')} <span>{t('Story.','கதை.')}<svg viewBox="0 0 180 18" aria-hidden="true"><path d="M2 14Q76 -4 176 9Q100 4 28 16Z" fill="#d4a373"/></svg></span></em></h1>
 <p>{t('Plan your life. Track your progress.','வாழ்க்கையைத் திட்டமிடுங்கள். முன்னேற்றத்தைப் பாருங்கள்.')}<br/>{t('Celebrate your journey.','உங்கள் பயணத்தைக் கொண்டாடுங்கள்.')}</p>
 <div className="actions"><Button onClick={start}>{t('Start planning','திட்டமிடத் தொடங்கு')}<ArrowRight/></Button><a href="#preview"><CirclePlay/>{t('See preview','முன்னோட்டம்')}</a></div>
 </div></div></section>
 <div className="wrap preview-wrap"><Preview/></div>
</main></div>
}

export type Language='en'|'ta'
export type Translate=(en:string,ta:string)=>string
export type Row={id:string,user_id:string,created_at:string,updated_at:string}
export type Profile=Row & {name:string,language:Language,timezone:string,categories:number[],personality:number}
export type Named=Row & {title:string}
export type Dated=Named & {day:string}
export type Task=Dated & {priority:number,start_time:string|null,end_time:string|null,completed_at:string|null,notes?:string,is_top_three?:boolean}
export type Goal=Named & {category:number,progress:number,priority:number,archived:boolean,deadline:string,month:number|null,description?:string}
export type Habit=Named & {start_day:string,days:number[],schedule:{from:string,days:number[]}[],category?:string,color?:string}
export type Entry=Dated & {body:string,kind:number}
export type ImportantDate=Dated & {category?:string}
export type MoodLog=Row & {day:string,mood:number,note?:string}
export type MonthlyReview=Row & {month:string,recap:Record<string,unknown>,reflection:string|null}
export type Tables={
 profiles:Profile,
 user_settings:Row & {dark:boolean,preferences?:Record<string,unknown>},
 goals:Goal,
 goal_milestones:Named & {goal_id:string,done:boolean},
 tasks:Task,
 task_history:Row & {task_id:string,old_day:string,new_day:string,event:string,completed_at:string|null},
 habits:Habit,
 habit_logs:Row & {habit_id:string,day:string},
 notes:Entry,
 journal_entries:Entry,
 mood_logs:MoodLog,
 important_dates:ImportantDate,
 monthly_reviews:MonthlyReview
}
export type Table=keyof Tables
export type Data={[K in Table]:Tables[K][]}
export const empty=():Data=>({
 profiles:[],user_settings:[],goals:[],goal_milestones:[],tasks:[],task_history:[],
 habits:[],habit_logs:[],notes:[],journal_entries:[],mood_logs:[],important_dates:[],monthly_reviews:[]
})
export const pad=(n:number)=>String(n).padStart(2,'0')
export const first='2027-01-01',last='2027-12-31'
export function dateIn(zone:string,now=new Date()){
 try{
   const parts=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now)
   return ['year','month','day'].map(k=>parts.find(x=>x.type===k)?.value).join('-')
 }catch{
   return now.toISOString().slice(0,10)
 }
}
export const clampDay=(day:string)=>day<first?first:day>last?last:day
export const date=(day:string)=>new Date(day+'T00:00:00Z')
export function add(day:string,n:number){return new Date(+date(day)+n*86400000).toISOString().slice(0,10)}
export const weekday=(day:string)=>date(day).getUTCDay()
export const monthOf=(day:string)=>Number(day.slice(5,7))
export function monthDays(month:number){
 return Array.from({length:new Date(Date.UTC(2027,month,0)).getUTCDate()},(_,i)=>'2027-'+pad(month)+'-'+pad(i+1))
}
export function weekDays(day:string){
 const start=add(day,-((weekday(day)+6)%7))
 return Array.from({length:7},(_,i)=>add(start,i)).filter(d=>clampDay(d)===d)
}
export const percent=(a:number,b:number)=>b?Math.round(100*a/b):0
export function elapsed(start:string,end:string,today:string){
 return Math.max(0,Math.min(100,Math.floor(100*(+date(today)- +date(start))/(+date(add(end,1))- +date(start)))))
}
export function scheduled(h:Habit,day:string){
 const version=h.schedule.filter(x=>x.from<=day).at(-1)
 return day>=h.start_day&&(version?.days??h.days).includes(weekday(day))
}
export function stats(h:Habit,logs:Tables['habit_logs'][],today:string,month:number){
 const done=new Set(logs.filter(l=>l.habit_id===h.id).map(l=>l.day))
 let current=0,longest=0,total=0,count=0
 for(let d=h.start_day;d<=today&&d<=last;d=add(d,1)){
   if(!scheduled(h,d)) continue
   if(monthOf(d)===month){total++;if(done.has(d))count++}
   if(done.has(d))current++
   else if(d!==today)current=0
   longest=Math.max(longest,current)
 }
 return {current,longest,total,count,pct:percent(count,total)}
}
export const rank=(a:Task,b:Task)=>(b.is_top_three?1:0)-(a.is_top_three?1:0)||a.priority-b.priority||(a.start_time||'99').localeCompare(b.start_time||'99')||a.created_at.localeCompare(b.created_at)
export function applyLocal<K extends Table>(data:Data,key:K,row:Tables[K],remove:boolean){
 const copy=structuredClone(data)
 const rows=copy[key] as Tables[K][]
 const pos=rows.findIndex(x=>x.id===row.id)
 if(remove){
   if(pos>=0)rows.splice(pos,1)
   if(key==='goals')copy.goal_milestones=copy.goal_milestones.filter(x=>x.goal_id!==row.id)
   if(key==='habits')copy.habit_logs=copy.habit_logs.filter(x=>x.habit_id!==row.id)
   if(key==='tasks')copy.task_history=copy.task_history.filter(x=>x.task_id!==row.id)
 }else if(pos<0)rows.push(row)
 else{
   if(key==='tasks'){
     const old=copy.tasks[pos],next=row as Task
     const log=(event:string)=>copy.task_history.push({event,user_id:row.user_id,id:crypto.randomUUID(),created_at:row.updated_at,updated_at:row.updated_at,task_id:row.id,old_day:old.day,new_day:next.day,completed_at:next.completed_at})
     if(old.day!==next.day)log('rescheduled')
     if(old.completed_at!==next.completed_at)log(next.completed_at?'completed':'reopened')
   }
   rows[pos]=row
 }
 return copy
}
export function goalProgressFromMilestones(milestones:Tables['goal_milestones'][]){
 if(!milestones.length) return null
 return percent(milestones.filter(m=>m.done).length,milestones.length)
}
export function moodCounts(logs:MoodLog[]){
 const counts=[0,0,0,0,0]
 for(const l of logs){if(l.mood>=0&&l.mood<=4)counts[l.mood]++}
 return counts
}
export function formatTimeShort(t:string|null){
 if(!t) return ''
 const [h,m]=t.split(':').map(Number)
 if(Number.isNaN(h)||Number.isNaN(m)) return t
 const suffix=h>=12?'PM':'AM'
 const h12=h%12||12
 return `${h12}:${pad(m)} ${suffix}`
}
export function formatDisplayDate(day:string,lang:Language='en'){
 return new Intl.DateTimeFormat(lang==='ta'?'ta-IN':'en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(date(day))
}
export function isValidTimeRange(start:string|null,end:string|null){
 if(!end) return true
 if(!start) return false
 return end>start
}

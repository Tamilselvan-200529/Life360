import {test} from 'node:test'
import assert from 'node:assert/strict'
import {monthDays,weekDays,weekday,first,last,stats,elapsed,empty,applyLocal,dateIn} from '../src/model.ts'
test('all month lengths and first weekdays in 2027',()=>{
 const months=Array.from({length:12},(_,i)=>monthDays(i+1))
 assert.deepEqual(months.map(m=>m.length),[31,28,31,30,31,30,31,31,30,31,30,31])
 assert.deepEqual(months.map(m=>weekday(m[0])),[5,1,1,4,6,2,4,0,3,5,1,3])
 assert.equal(new Set(months.flat()).size,365)
 assert.equal(weekDays(first).length,3)
 assert.equal(weekDays(last).length,5)
 assert.equal(elapsed(first,last,'2026-12-31'),0)
 assert.equal(elapsed(first,last,'2028-01-01'),100)
 assert.equal(dateIn('Asia/Kolkata',new Date('2026-12-31T19:00Z')),first)
})
test('schedule gaps, missed days, changes and an unfinished today',()=>{
 const h={id:'a',days:[1],start_day:first,schedule:[{from:first,days:[5,1]},{from:'2027-01-10',days:[1]}]}
 const logs=[1,4,11].map(d=>({habit_id:'a',day:'2027-01-'+String(d).padStart(2,'0')}))
 assert.equal(stats(h,logs,'2027-01-08',1).current,2)
 assert.deepEqual(stats(h,logs,'2027-01-11',1),{current:1,longest:2,count:3,total:4,pct:75})
 assert.equal(stats(h,logs,'2027-01-19',1).current,0)
})
test('reschedule, complete, reopen and cascade',()=>{
 const row={id:'a',day:first,completed_at:null}
 let db=applyLocal(empty(),'tasks',row,false)
 db=applyLocal(db,'tasks',{...row,day:last,completed_at:'2027-01-02'},false)
 db=applyLocal(db,'tasks',{...row,day:last},false)
 assert.deepEqual(db.task_history.map(x=>x.event),['rescheduled','completed','reopened'])
 assert.equal(applyLocal(db,'tasks',row,true).task_history.length,0)
})

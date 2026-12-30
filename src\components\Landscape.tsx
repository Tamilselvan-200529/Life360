// Layered ink landscape. A deterministic seed keeps the printed texture stable.
function random(i:number){return (Math.sin(i*379.21)*7213.55%1+1)%1}
function pine(x:number,y:number,h:number,color:string,i:number){
 const points=Array.from({length:18},(_,j)=>{
  const w=(j+3)*(.63+.38*random(j+i))
  return [-w,6+j*5,w*.25,2+j*5]
 })
 const path='M0 0 '+points.map(([w,y,,z])=>[w,y,w*.32,z+2].join(' ')).join(' ')+
 ' 0 92 '+points.reverse().map(([w,y,,z])=>[-w,y,-w*.28,z+2].join(' ')).join(' ')+'Z'
 return <g key={i} fill={color} transform={`translate(${x} ${y-h}) scale(${h/100})`}><path d={path}/><path d="M-1 64h2v36h-2z"/></g>
}
function forest(a:number,b:number,base:number,slope:number,n:number,h:number,c:string){
 return Array.from({length:n},(_,i)=>{
  const x=(i+.5*random(i))/n
  return pine(a+(b-a)*x,base-slope*x+random(i+20)*10,h*(.27+random(i+430))*(.35+x),c,i)
 })
}
export function Landscape(){
 return <svg className="landscape" viewBox="0 0 1000 580" preserveAspectRatio="none" aria-hidden="true">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#f8f7f2"/><stop offset=".53" stopColor="#fce7c4"/><stop offset="1" stopColor="#b9d1be"/></linearGradient>
 <linearGradient id="water" x2="0" y2="1"><stop stopColor="#f8e7c4"/><stop offset=".8" stopColor="#a9c7b6"/></linearGradient>
 <linearGradient id="sun" x2="0" y2="1"><stop stopColor="#efb167"/><stop offset="1" stopColor="#ffd897"/></linearGradient>
 <linearGradient id="mist"><stop stopColor="#f8f7f2"/><stop offset=".17" stopColor="#f8f7f2" stopOpacity=".97"/><stop offset=".43" stopColor="#f8f7f2" stopOpacity="0"/></linearGradient>
 <filter id="paper"><feTurbulence baseFrequency=".53" numOctaves="3" stitchTiles="stitch"/></filter>
 <g id="bird"><path d="M-12 0Q-3 1 0 7Q4 -1 14 -3Q5 1 0 10Z" fill="#344c40"/></g>
 </defs>
 <path fill="url(#sky)" d="M0 0h1000v580H0z"/>
 <circle cx="641" cy="181" r="87" fill="url(#sun)"/>
 <g fill="#fff9e7" opacity=".86">
 <path d="M366 161q18-7 48-6q25-10 61-5q29-6 55 3q61 1 96 9zM648 203q35-6 69-7q34-8 56-2l132 9zM746 95q31-4 44-8q43-4 76 3l79 5z"/>
 </g>
 <path fill="#d4d6b4" d="M0 277L263 202L314 209 352 201 374 209 404 205 453 228 476 220 499 228 549 207 575 212 590 208 642 238 704 231 783 195 1000 151V370H0Z"/>
 <path fill="#a7bfa9" d="M0 179L229 210L271 201L298 220L344 211L377 231L400 234L427 249L480 241L519 255L545 249L572 261L607 255L646 271L733 236L777 223L809 194L825 199L912 155L1000 134V346H0Z"/>
 <path fill="#80a58f" d="M0 248L255 234L327 258L359 256L428 288L492 270L516 280L559 285L622 314L687 279L748 264L803 231L836 235L889 207L1000 202V367H0Z"/>
 <path fill="#638e7e" d="M0 273Q291 214 452 309L561 330L707 313L810 266L1000 215V353H0Z"/>
 <path fill="url(#water)" d="M0 328H1000V580H0z"/>
 {forest(565,137,336,26,130,32,'#567e6e')}
 <path fill="#567e6e" d="M0 286L418 323L603 340H0Z"/>
 {forest(669,1000,342,104,155,50,'#436e62')}
 <path fill="#436e62" d="M641 345L740 316L1000 225V349Z"/>
 {Array.from({length:145},(_,i)=>{
 const y=random(i+6),x=290+random(i+33)*710
 return <rect key={i} x={x} y={344+169*y} width={8+67*random(i+481)} height={.6+1.7*y} rx="2" fill={i%3?'#fff4cd':'#6a9286'} opacity={.2+random(i)*.46}/>
 })}
 {Array.from({length:40},(_,i)=><ellipse key={i} cx={624+random(i+46)*68-38} cy={336+i*2.8} rx={random(i)*36} ry={1.3} fill="#ffefb5"/>)}
 <path fill="#355c4f" d="M1000 296Q913 357 784 376L1000 387Z"/>
 {forest(801,1002,378,54,67,83,'#355c4f')}
 {forest(902,1025,453,70,30,164,'#254d41')}
 {pine(953,418,308,'#244b40',123)}
 {pine(1002,403,358,'#1e4438',124)}
 {[[469,122,1],[494,97,.64],[522,122,.48],[432,147,.48],[740,124,.63],[769,107,.46],[559,166,.35]].map(([x,y,s],i)=><use href="#bird" transform={`translate(${x} ${y})scale(${s})rotate(${i%2?8:-10})`} key={i}/>)}
 <path fill="#73937a" d="M0 385Q378 361 552 480Q743 490 1000 404V580H0Z"/>
 <path fill="#436a52" d="M0 512Q473 444 635 461Q812 484 1000 366V580H0Z"/>
 <path fill="#294e3c" d="M0 572L385 517Q491 482 570 492L656 466L755 462L842 444L1000 413V580H0Z"/>
 <g transform="translate(694 368)">
 <path fill="#203b33" d="M-22 92q5-28 15-33l36 1 14 35-23 2-8-22-4 23-36-1z"/>
 <path fill="#b76634" d="M-8 31Q8 22 19 29Q29 34 32 54L45 80L37 85L17 61L24 85Q4 94-26 86L-19 49Z"/>
 <path fill="#e09a48" d="M-10 35Q-26 37-27 53L-39 81L-30 85L-10 62L-9 83L11 86L14 38Z"/>
 <path fill="#8b4932" d="M-14 32q14 17 35 2l-2-8-27-1Z"/>
 <path fill="#302e25" d="M-5 28Q-18 20-10 6Q-4-5 9 0Q19 2 17 17L12 29Q5 33-5 28"/>
 <circle cx="15" cy="6" r="7" fill="#302e25"/>
 <path fill="#263c31" d="M-70 97L-42 84L-8 89L13 85L58 97L69 116H-75Z"/>
 </g>
 {Array.from({length:190},(_,i)=>{
 const x=265+random(i+3)*772,y=538-Math.abs(640-x)*.23+random(i+89)*88
 const h=12+random(i+121)*61,dx=13*Math.sin(i)
 const c=['#c28743','#d9ac57','#668353','#75916c','#385939'][i%5]
 return <g key={i} transform={`translate(${x} ${y})`}><path d={`M0 0Q0 -13 ${dx} -${h}`} stroke={c} strokeWidth="2" fill="none"/><ellipse cx={dx} cy={-h} rx={i%4?3:5} ry={i%4?9:4} fill={i%4?c:'#f3ca78'} transform={`rotate(${2*dx} ${dx} -${h})`}/></g>
 })}
 <path d="M0 0h1000v580H0z" filter="url(#paper)" opacity=".15" style={{mixBlendMode:'multiply'}}/>
 <path d="M0 0h1000v580H0z" fill="url(#mist)"/>
 </svg>
}

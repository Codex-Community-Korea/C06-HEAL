const leagues=['K리그 1','프리미어리그','라리가','분데스리가','리그 1','MLS','J1리그']
const countries=['대한민국','잉글랜드','스페인','독일','프랑스','미국','일본']
const domestic=['코리아컵','FA컵','코파 델 레이','DFB 포칼','쿠프 드 프랑스','US 오픈컵','일왕배']
const lengths=[38,38,38,34,34,34,38]
const formations={
 '4-3-3':'GK LB CB CB RB CM CDM CM LW ST RW',
 '4-2-3-1':'GK LB CB CB RB CDM CDM LM CAM RM ST',
 '4-4-2':'GK LB CB CB RB LM CM CM RM ST ST',
 '3-5-2':'GK CB CB CB LM CM CDM CM RM ST ST',
 '5-3-2':'GK LB CB CB CB RB CM CDM CM ST ST'
}
const slots=()=>formations[g.form].split(' ')
const group=p=>p==='GK'?'GK':p.endsWith('B')?'DF':p.endsWith('M')?'MF':'FW'
const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,n))
const pick=a=>a[Math.floor(Math.random()*a.length)]
const sum=a=>a.reduce((s,x)=>s+x,0)
const mean=a=>sum(a)/a.length
function shuffle(list){
 const a=list.slice()
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function fit(p,slot){
 if(slot===p.pos)return 0
 if(group(slot)==='GK'||group(p.pos)==='GK')return 28
 if(group(slot)===group(p.pos)||[slot,p.pos].every(x=>['LW','RW','LM','RM'].includes(x)))return 1
 return 6
}
const clubs=rosters.map(([l,name,color,ps],id)=>{
 const rating=mean(ps.slice(0,11).map(p=>p[3]))
 return {l,id,name,color,rating,budget:Math.round(65*Math.exp((rating-72)*.205))}
})
const teams=l=>clubs.filter(c=>c.l===l).sort((a,b)=>b.rating-a.rating)
const tier=(l,rank)=>rank<=Math.ceil(teams(l).length*.25)?'즉시 성과':rank<=teams(l).length*.67?'도전':'언더독'
const target=(l,rank)=>Math.min(teams(l).length-2,rank+(rank<3?1:2))
const me=()=>clubs[g.id]
const players=id=>g.pool.filter(p=>p.club===id)
const squad=()=>players(g.id)
const player=id=>g.pool[id]
const wages=()=>wageCost()
const power=id=>mean(players(id).sort((a,b)=>b.ovr-a.ovr).slice(0,11).map(p=>p.ovr))
let g
function createCoach(name,nation,id){
 const pool=[]
 rosters.forEach((c,club)=>c[3].forEach(([name,pos,age,ovr,value,wage])=>pool.push({name,pos,age,ovr,value,wage,club,id:pool.length})))
 g={pool,name,nation,year:2026,rep:20,hist:[],cups:[],won:0,games:0,draw:0,signings:0,promoted:0,news:[],retired:false}
 appoint(id)
}
function appoint(id){
 Object.assign(g,{id,end:g.year+1,trust:60,cash:clubs[id].budget,levels:[0,0,0,0,0],attack:1,defense:1,mentality:1,form:'4-3-3',fatigue:0,stint:[0,0,0]})
 autoLine()
 setupManager(true)
 season(true)
 news(g.name+' 감독, '+me().name+'와 2년 계약 체결')
}
function autoLine(){
 const ps=squad().sort((a,b)=>b.ovr-a.ovr)
 g.line=slots().map(slot=>{
  const best=ps.reduce((a,p)=>a.ovr-fit(a,slot)>=p.ovr-fit(p,slot)?a:p)
  ps.splice(ps.indexOf(best),1)
  return best.id
 })
 g.coords=null
}
function layout(){
 const rows=[1,...g.form.split('-').map(Number)],a=[]
 rows.forEach((n,i)=>{
  for(let j=0;j<n;j++)a.push([(j+.5)*100/n,92-82*i/(rows.length-1)])
 })
 return a
}
function teamStats(){
 const shape=layout()
 const ps=matchPlayers()
 const v=slots().map((s,i)=>{
  const [x,y]=(g.coords||shape)[i]
  return ps[i].ovr-fit(ps[i],s)-Math.max(0,Math.abs(y-shape[i][1])-10)*.18-Math.abs(x-shape[i][0])*.022
 })
 const shift=g.coords?mean(g.coords.map((p,i)=>shape[i][1]-p[1]))*.12:0
 const atk=mean(v.slice(-3)),def=mean(v.slice(0,5)),mid=mean(v.slice(5,8))
 const boost=g.levels[1]*.75
 return adjustStats({atk:atk+boost+shift,def:def+boost-shift,mid:mid+boost,ovr:mean(v)+boost})
}
function rounds(ids,count){
 let a=shuffle(ids),all=[]
 for(let r=0;r<count;r++){
  const pairs=[]
  for(let i=0;i<a.length/2;i++){
   let pair=[a[i],a[a.length-1-i]]
   if((i===0?r:i+Math.floor(r/(a.length-1)))%2)pair.reverse()
   pairs.push(pair)
  }
  all.push(pairs)
  a.splice(1,0,a.pop())
 }
 return all
}
function standings(){
 return Object.values(g.table).sort((a,b)=>b.points-a.points||b.gf-b.ga-a.gf+a.ga||b.gf-a.gf||a.seed-b.seed)
}
const rank=()=>standings().findIndex(t=>t.id===g.id)+1
function news(msg){g.news.unshift({year:g.year,q:g.q,msg});g.news.length=Math.min(60,g.news.length)}
function youth(){
 const first='김 이 박 강 조 장 최 정 문 한'.split(' '),last='태민 준호 성재 민혁 현우 예준 건우 준서 시윤 도현 시우 지훈'.split(' ')
 return Array.from({length:6},(_,i)=>{
  const name=me().l===0?pick(first)+pick(last):pick(['R.','J.','S.','A.','K.','T.'])+' '+pick(me().l===6?['Kato','Kubo','Suzuki','Ito','Nakamura','Mori','Sato']:['Nolan','Marin','Rossi','Alves','Klein','Leon','Garcia','Dias','Reed'])
  const ovr=Math.min(94,Math.round(me().rating-15+Math.random()*10+g.levels[2]*1.5+(g.skills[2]-40)*.07))
  return {name,pos:['GK','CB','RB','CM','CAM','ST'][i],ovr,age:16+i%3,wage:Math.round(ovr*.8),value:Math.round(Math.exp((ovr-60)*.18)*3),club:g.id}
 })
}
function season(appointed=false){
 g.performances={};g.decisions=[];g.plan=[7,7,7,7];g.lastTraining=[]
 for(const p of squad()){p.energy=100;p.hurt=0;preparePlayer(p)}
 const {l,id}=me(),n=lengths[l],ids=teams(l).map(c=>c.id)
 const ratings=Object.fromEntries(clubs.map(c=>[c.id,power(c.id)]))
 ids.sort((a,b)=>ratings[b]-ratings[a])
 const seed=ids.indexOf(id)+1
 const table=Object.fromEntries(ids.map((id,i)=>[id,{id,seed:i+1,w:0,d:0,l:0,gf:0,ga:0,points:0}]))
 const cupIds=ids.filter(t=>t!==id).slice(0,15)
 const intl=clubs.filter(c=>c.id!==id).sort((a,b)=>ratings[b.id]-ratings[a.id])
 const nominees=leagues.flatMap((_,l)=>intl.filter(c=>c.l===l).slice(0,2))
 nominees.push(intl.find(c=>!nominees.includes(c)))
 const cup=(name,list)=>({name,alive:shuffle([id,...list]),history:[],bonus:0})
 const funds=Math.round(me().budget*(1+g.rep/300))
 if(!appointed)g.cash+=funds
 const budget=Math.max(0,g.cash)
 Object.assign(g,{q:0,played:[],table,seed,ratings,goal:target(l,seed),schedule:rounds(ids,l===0?33:n),splits:[Math.ceil(n/4),Math.floor(n/4),Math.ceil(n/4),Math.floor(n/4)],events:[cup(domestic[l],cupIds),cup('인터컨티넨탈 컵',nominees.map(c=>c.id))],earned:0,budget,academy:youth(),revenue:wages()*13+funds*.045,report:null,fatigue:0})
}
function poisson(m){
 let x=1,k=0
 do{k++;x*=Math.random()}while(x>Math.exp(-clamp(m,.18,4)))
 return k-1
}
function score(a,b,knockout=false){
 const strength=id=>{
  if(id!==g.id)return {atk:g.ratings[id],def:g.ratings[id],mid:g.ratings[id]}
  const t=teamStats(),opp=g.ratings[a===id?b:a]
  const tactic=[t.mid>=opp?1.8:-1,t.atk>=opp?1:2,t.atk>t.mid?2.5:0][g.attack]
  const press=[t.def<opp?2.5:.7,.8,t.mid>=opp?2:-1][g.defense]
  return {...t,atk:t.atk+kickEffect()+tactic+(g.defense===2?1:0)-(g.defense===0?1:0),def:t.def+press}
 }
 const home=strength(a),away=strength(b)
 const goals=(s,t,bias)=>poisson(1.25*Math.exp((s.atk-t.def)*.055+(s.mid-t.mid)*.027+bias))
 let x=goals(home,away,knockout?0:.12),y=goals(away,home,knockout?0:-.06)
 let pen=knockout&&x===y?pick([a,b]):null
 const m={a,b,x,y,pen,winner:pen??(x===y?null:x>y?a:b)}
 if(a===g.id||b===g.id)afterMatch(m)
 return m
}
function addRound(pairs){
 const matches=[]
 for(const [a,b] of pairs){
  let m=score(a,b),{x,y}=m
  for(const [id,f,c] of [[a,x,y],[b,y,x]]){
   let t=g.table[id]
   t.gf+=f;t.ga+=c;t.points+=f>c?3:f===c?1:0;t[f>c?'w':f===c?'d':'l']++
   if(id===g.id){g.games++;g.won+=+(f>c);g.draw+=+(f===c);g.stint[f>c?0:f===c?1:2]++}
  }
  matches.push(m)
 }
 g.played.push(matches)
}
function trophy(name){
 g.cups.push({year:g.year,name,club:me().name})
 let bonus=g.budget*.05
 g.cash+=bonus;g.earned+=bonus;news(name+' 우승! 구단주 보너스 '+money(bonus)+' 지급')
}
function quarter(){
 if(g.q>=4)return
 const priorMorale=g.morale
 trainStart()
 const start=g.played.length,prevT=g.trust,prevR=g.rep,prevB=g.earned
 for(let i=0;i<g.splits[g.q];i++){
  if(g.played.length===33&&me().l===0){
   const ids=standings().map(t=>t.id)
   const b=rounds(ids.slice(6),5)
   g.schedule.push(...rounds(ids.slice(0,6),5).map((a,i)=>a.concat(b[i])))
  }
  addRound(g.schedule[g.played.length])
 }
 g.q++
 let cupWins=0
 for(const e of g.events){
  let results=[],next=[]
  for(let i=0;i<e.alive.length;i+=2){
   const a=e.alive[i],b=e.alive[i+1]
   if(b==null){next.push(a);results.push({a,winner:a});continue}
   const m=score(a,b,true)
   if(m.winner===g.id)cupWins++
   results.push(m);next.push(m.winner)
  }
  e.history.push(results);e.alive=next
  if(next.length===1&&next[0]===g.id)trophy(e.name)
 }
 let place=rank()
 if(g.q===4&&place===1)trophy(leagues[me().l])
 const titles=g.cups.filter(c=>c.year===g.year).length
 g.trust=clamp(g.trust+clamp(2*(g.goal-place),-10,8)+cupWins*2+titles*10+(g.q===4?(place<=g.goal?8:-12):0))
 g.rep=clamp(g.rep+clamp(g.seed-place,-3,4)+cupWins+titles*8+(place<=g.goal?1:0))
 trainEnd(place,titles)
 const income=g.revenue+me().budget*g.levels[4]*.025,expense=wages()*13+g.allowances
 g.cash+=income-expense
 g.fatigue=Math.round(100-mean(squad().map(condition)))
 const changes=[]
 const release=owned(g.id).find(p=>p.contract?.buyout>0&&p.contract.buyout<=p.value)
 if(release&&canRelease(release)){
  const buyer=pick(clubs.filter(c=>c.id!==g.id&&c.id!==ARMY))
  const net=sale(release,buyer.id,release.contract.buyout)
  changes.push(release.name+' → '+buyer.name+' · 바이아웃 '+money(net))
  repairLine()
 }
 for(const p of squad().filter(p=>p.listed&&!p.loan&&!army())){
  const dest=pick(clubs.filter(c=>c.id!==g.id&&c.id!==ARMY))
  if(g.line.includes(p.id)){
   const sub=squad().filter(s=>!s.listed&&!g.line.includes(s.id)).sort((a,b)=>b.ovr-fit(b,p.pos)-a.ovr+fit(a,p.pos))[0]
   if(!sub)continue
   g.line[g.line.indexOf(p.id)]=sub.id
  }
  const net=sale(p,dest.id,Math.min(p.value*.85,p.contract?.buyout||Infinity))
  changes.push(p.name+' → '+dest.name+' · '+money(net))
 }
 const candidate=pick(g.pool.filter(p=>p.club>=0&&!p.loan&&p.club!==ARMY&&p.club!==g.id&&playersCount(p.club)>17&&p!==release))
 if(candidate){
  const to=pick(clubs.filter(c=>c.id!==g.id&&c.id!==candidate.club&&c.id!==ARMY))
  changes.push(candidate.name+' · '+clubs[candidate.club].name+' → '+to.name)
  sale(candidate,to.id,Math.min(candidate.value,candidate.contract?.buyout||Infinity))
 }
 settleLoans()
 changes.forEach(s=>news('이적 확정  ·  '+s))
 news(g.q+'분기 종료  ·  '+me().name+' 리그 '+place+'위, 승점 '+g.table[g.id].points)
 g.report={priorMorale,progress:g.progress,choice:g.decisions?.[g.q-1]||0,...quarterMood(g.played.slice(start)),start,place,bonus:g.earned-prevB,trust:g.trust-prevT,rep:g.rep-prevR,income,expense,changes,training:g.plan[g.q-1],gains:g.skills.map((v,i)=>v-g.startSkills[i]),injuries:g.injuries,development:g.development,extra:g.allowances}
}
function playersCount(id){return rosters[id][3].length+(g.delta?.[id]||0)}
function changeClub(p,dest){
 g.delta??={}
 const old=p.club
 g.delta[old]=(g.delta[old]||0)-1;g.delta[dest]=(g.delta[dest]||0)+1
 p.club=dest;p.listed=false
 if(old>=0)g.ratings[old]=power(old)
 if(dest>=0)g.ratings[dest]=power(dest)
}
function archive(){
 g.hist.push({year:g.year,name:me().name,rank:rank(),goal:g.goal,matches:g.played.length,...g.table[g.id]})
}
function finishYear(){
 archive()
 let replacements=0
 for(const p of g.pool){
  p.age++
  if(p.age>40&&!p.loan&&p.club>=0){
   const rating=clubs[p.club].rating
   const ovr=Math.round(rating-11+Math.random()*8)
   const name=pick(['A.','E.','M.','S.','L.','J.'])+' '+pick(['Medina','Jensen','Rojas','Morel','Adams','Silva','Ellis','Blanc','Castro','Aoki','Costa','Pires','Clark','Torres','Lima','Franke','Taylor','Gray','Dias','Soto'])
   if(p.club===g.id)replacements++
   delete p.contract;delete p.lead
   Object.assign(p,{name,ovr,age:pick([18,19,20]),value:Math.exp((ovr-60)*.18)*3,wage:Math.round(ovr*1.5),listed:false,apps:0})
   continue
  }
  const d=p.age<24?pick([0,1,1,2]):p.age>32?-pick([1,2]):pick([-1,0,0,1])
  p.ovr=clamp(p.ovr+d,42,95);p.value=Math.max(.3,p.value*(1+d*.12))
 }
 g.year++
 g.coachAge++
 expireContracts()
 if(replacements)news('은퇴 선수 '+replacements+'명의 자리에 신인 선수가 합류했습니다.')
}
function money(n){return (Math.round(n*100)/100).toLocaleString('ko-KR')+'억 원'}

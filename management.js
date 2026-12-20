// Time is measured in quarters. Player ids stay stable across transfers.
const ARMY=5
const army=()=>g.id===ARMY
const skillNames=['전술 분석','선수 관리','유소년 육성','협상','동기부여']
const skillHelp=['경기 전력과 전술 숙련 상승','선수 피로와 부상 위험 감소','유망주 성장 및 유스 OVR 상승','이적료 및 요구 주급 인하','경기 사기 회복과 연패 극복']
const trainingNames=['공격','수비','체력','회복','전술','유소년 육성','팀워크','균형']
const trainingHelp=['공격 +4 · 공격수 집중 성장','수비 +4 · 수비수 집중 성장','체력 +12 · 경기 중 소모 완화','체력 +22 · 부상 위험 절반','숙련 +12 · 점유 +2','유스와 21세 이하 선수 집중 성장','조직력 +11 · 사기 +6','체력 +7 · 조직력과 숙련 +3']
const roles=['유망주','로테이션','주전','핵심']
const leadership=p=>p.lead??clamp(Math.round(p.ovr*.53+p.age*.76+(p.id*37%29)-13),12,98)
const influence=p=>clamp(Math.round(leadership(p)*.45+p.ovr*.28+(g.line.includes(p.id)?14:3)+Math.min(12,(p.apps||0)/2)))
const condition=p=>p.energy??100
const clockQ=()=>g.year*4+g.q
const clubName=id=>clubs[id]?.name||'자유 계약'
const owned=id=>players(id).filter(p=>!p.loan&&!p.listed)
const clubRep=()=>Math.round(clamp((g.ratings[g.id]-55)*2+g.rep*.3))
function addSkill(i,n=1){g.skills[i]=clamp(g.skills[i]+n)}
function setupManager(fresh=false){
 g.kickers??=[null,null,null]
 g.skills??=[45,44,40,40,45]
 g.coachAge??=34
 g.loanLog??=[]
 g.renewals??=0
 g.ledger??={}
 g.since??=g.year
 if(fresh||!g.plan){
  Object.assign(g,{plan:[7,7,7,7],cohesion:65,familiar:62,morale:68,losses:0,tempo:1,width:1,transition:1,
   mentality:fresh?2:g.mentality*2,training:null,leaders:[],kickers:[null,null,null],prevXI:[...g.line],prevShape:null,turnover:0,development:[],lastTraining:[]})
  g.prevShape=shapeKey()
 }
 for(const p of squad())preparePlayer(p)
 repairLine()
 if(!g.armyStarted)startService()
}
function preparePlayer(p){
 p.lead??=leadership(p)
 p.energy??=100
 p.apps??=0
 if(!p.loan&&!p.contract&&p.club!==ARMY)p.contract={end:g.year+1+p.id%3,role:p.ovr>=me().rating?2:1,fee:0,app:0,bonus:0,buyout:0,sell:0}
}
function repairLine(){
 const roster=squad()
 if(roster.length<11)throw Error('선발 인원 부족')
 const ids=new Set(roster.map(p=>p.id))
 const used=new Set()
 g.line=g.line.map(id=>{
  if(!ids.has(id)||used.has(id))return null
  used.add(id)
  return id
 })
 for(const [i,id] of g.line.entries()){
  if(id!==null)continue
  const slot=slots()[i]
  const best=roster.filter(p=>!used.has(p.id)).sort((a,b)=>b.ovr-fit(b,slot)-a.ovr+fit(a,slot))[0]
  g.line[i]=best.id
  used.add(best.id)
 }
 const priority=roster.sort((a,b)=>leadership(b)-leadership(a)).map(p=>p.id)
 g.leaders=[...new Set([...g.leaders.filter(id=>ids.has(id)),...priority])].slice(0,2)
}
function chooseLeader(id,i){
 if(player(id).club!==g.id)return
 const prev=g.leaders[i]
 if(g.leaders[1-i]===id)g.leaders[1-i]=prev
 g.leaders[i]=id
}
const captainPower=()=>mean(g.leaders.map((id,i)=>(leadership(player(id))*.7+influence(player(id))*.3)*(i?.84:1.16)))
function shapeKey(){return [g.form,g.mentality,g.tempo,g.width,g.transition,g.attack,g.defense]}
function continuity(){
 const rotated=g.line.filter(id=>!g.prevXI.includes(id)).length
 const changes=shapeKey().reduce((n,v,i)=>n+(v===g.prevShape[i]?0:i===0?2:Math.abs(v-g.prevShape[i])),0)
 return {rotated,changes,cohesion:clamp(g.cohesion-Math.max(0,rotated-2)*3-g.turnover*2),familiar:clamp(g.familiar-changes*4)}
}
function adjustStats(t){
 const c=continuity(),energy=mean(g.line.map(id=>condition(player(id))))
 const form=(c.cohesion-60)*.045+(c.familiar-60)*.055+(g.morale-60)*.045+(g.skills[0]-40)*.04-(100-energy)*.065
 const w=g.width-1,r=g.transition-1,s=g.tempo-1,m=g.mentality-2
 const train=g.training
 return {atk:t.atk+form+m*2+s*1.2+w*.9-r*.65+(train===0?4:0),
 def:t.def+form-m*1.7-s*.65-w*.65+(train===1?4:0),
 mid:t.mid+form+r*2-w*.65-s*.55+(train===4?2:0),ovr:t.ovr+form}
}
function trainStart(){
 const f=g.training=g.plan[g.q],c=continuity()
 g.development=[];g.progress=[]
 g.startSkills=g.skills.slice()
 g.injuries=[];g.allowances=0
 g.cohesion=clamp(c.cohesion+(c.rotated<=2?4:1)+Math.floor(captainPower()/30)+(f===6?11:f===7?3:0))
 g.familiar=clamp(c.familiar+(c.changes?1:5)+Math.floor(g.skills[0]/30)+(f===4?12:f===7?3:0))
 g.prevXI=[...g.line];g.prevShape=shapeKey();g.turnover=0
 g.morale=clamp(g.morale+Math.round((captainPower()-55)/10)+(f===6?6:0))
 const ps=squad()
 for(const p of ps){
  p.energy=clamp(condition(p)+[4,4,12,22,5,5,5,7][f]+g.levels[0]*2)
  p.qApps=0
 }
 const choice=g.decisions?.[g.q]||0
 const effect=briefings[g.q].choices[choice]
 g.morale=clamp(g.morale+effect.morale)
 g.familiar=clamp(g.familiar+effect.tactics)
 for(const p of ps)p.energy=clamp(p.energy+effect.energy)
 if(choice)news(briefings[g.q].name+' · '+effect.label)
 const focus=shuffle(ps.filter(p=>f===0?['FW','MF'].includes(group(p.pos)):f===1?['DF','GK'].includes(group(p.pos)):f===5?p.age<=21:p.age<=25))
 for(const p of focus.slice(0,f===5?3:f<2?2:1))grow(p,1)
 if(f===5)for(const p of g.academy)grow(p,1+Math.floor(g.skills[2]/65))
}
function grow(p,n){
 const gain=Math.min(95-p.ovr,n)
 if(gain<=0)return
 p.ovr+=gain;p.value*=1+gain*.09
 if(p.loan)p.loan.gain+=gain
 if(p.club===g.id||p.loan?.owner===g.id){
  g.development.push(p.name+' +'+gain)
  const change=g.progress?.find(x=>x.id===p.id)
  if(change)change.to=p.ovr
  else g.progress?.push({id:p.id,name:p.name,from:p.ovr-gain,to:p.ovr})
 }
}
function matchPlayers(){
 const starters=g.line.map(player),used=new Set(g.line)
 const bench=squad().filter(p=>!used.has(p.id)&&!p.hurt)
 return starters.map((p,i)=>{
  if(!p.hurt)return p
  const sub=bench.filter(x=>!used.has(x.id)).sort((a,b)=>b.ovr-fit(b,slots()[i])-a.ovr+fit(a,slots()[i]))[0]
  if(sub)used.add(sub.id)
  return sub||{...p,ovr:p.ovr-15,emergency:true}
 })
}
function afterMatch(m){
 const played=matchPlayers(),ids=new Set(played.filter(p=>!p.emergency).map(p=>p.id))
 const win=m.winner===g.id,loss=m.winner!==null&&!win
 g.losses=loss?g.losses+1:0
 const rally=g.losses>=2?Math.round(captainPower()/17):0
 g.morale=clamp(g.morale+(win?4:loss?-5:0)+rally+Math.floor(g.skills[4]/50)+(g.morale>85?-1:0))
 for(const p of squad()){
  if(p.hurt>0)p.hurt--
  if(!ids.has(p.id)){p.energy=clamp(condition(p)+5);continue}
  g.performances??={}
  const record=g.performances[p.id]??={id:p.id,name:p.name,pos:p.pos,apps:0,points:0}
  record.apps++
  record.points+=p.ovr+condition(p)*.12+(win?6:loss?0:2)
  p.apps++;p.qApps++
  if(p.loan)p.loan.apps++
  else g.allowances+=(p.contract?.app||0)/10000
  const load=1.6+(g.tempo-1)*.65+(g.defense-1)*.45+(g.width===2?.15:0)
  p.energy=clamp(condition(p)-Math.max(.2,load-g.skills[1]/120-g.levels[0]*.15-(g.training===2?.75:0)),20,100)
  const risk=(.008+(100-p.energy)*.00035)*(1-g.skills[1]/180)*(g.training===3?.5:1)*(1-g.levels[0]*.08)
  if(Math.random()<risk&&squad().length>11+squad().filter(x=>x.hurt).length){
   p.hurt=pick([1,2,3]);g.injuries.push(p.name+' '+p.hurt+'경기')
  }
 }
}
function trainEnd(place,titles){
 const f=g.training,ps=squad()
 if(f===4||place<=g.goal)addSkill(0)
 if([2,3,6].includes(f)||mean(ps.map(condition))>88)addSkill(1)
 if(f===5||ps.some(p=>p.age<=21&&p.qApps>=4))addSkill(2)
 if(g.morale>=70||f===6)addSkill(4)
 if(g.q===4){
  if(place<=g.goal)g.skills.forEach((_,i)=>addSkill(i,1))
  if(titles){addSkill(0,titles);addSkill(4,titles)}
  for(const p of ps)if(!p.loan&&p.contract&&place<=g.goal)g.allowances+=p.contract.bonus
 }
 const unhappy=ps.filter(p=>p.contract&&!p.loan&&p.qApps<[0,1,4,6][p.contract.role]).length
 const recovery=Math.max(0,Math.round((60-g.morale)*.28))
 g.morale=clamp(g.morale+recovery+(place<=g.goal?6:0)+titles*5-Math.min(6,Math.ceil(unhappy/3)))
 for(const p of ps){
  if(p.age<=21&&p.qApps>=5&&Math.random()<g.skills[2]/125)grow(p,1)
 }
 g.lastTraining.push(f)
 g.training=null
 g.ratings[g.id]=power(g.id)
}
function contractAsk(p,role=1){
 const age=p.age<23?.92:p.age>32?.88:1
 const base=Math.max(p.wage*.85,Math.pow(1.17,p.ovr-60)*40)
 const wage=Math.ceil(base*age*[.84,1,1.15,1.32][role]*(1.22-clubRep()/480-g.skills[3]/600))
 const years=p.age>33?1:p.age>29?2:3
 return {wage,years,fee:Math.ceil(wage*(role+1)*.02)/100,app:Math.round(wage*.1),bonus:Math.ceil(wage*.03)/100,buyout:Math.ceil(p.value*2),sell:5,role}
}
const price=p=>p.club===-1?0:Math.round(Math.min(p.contract?.buyout||Infinity,p.value*(1-g.levels[3]*.04-g.skills[3]*.0008))*100)/100
const pay=(id,amount)=>{
 if(id===g.id)g.cash+=amount
 else if(id>=0)g.ledger[id]=(g.ledger[id]||0)+amount
}
function sale(p,to,fee){
 const from=p.club
 const back=fee*(p.contract?.sell||0)/100
 if(back){pay(p.contract.seller,back);if(p.contract.seller===g.id)news(p.name+' 셀온 수입 '+money(back))}
 pay(from,fee-back);pay(to,-fee)
 if(g.id===from||g.id===to)g.turnover++
 changeClub(p,to);delete p.contract
 return fee-back
}
function denyTransfer(p){
 if(army()||p.club===ARMY)return '김천 상무는 입대 및 전역만 가능합니다.'
 if(p.loan)return '임대 중인 선수입니다.'
 if(p.club>=0&&p.club!==g.id&&playersCount(p.club)<=15)return '원소속팀의 선수가 부족합니다.'
 return ''
}
function negotiate(p,terms,option=false){
 const loan=p.loan
 const renew=p.club===g.id&&!option
 if(option){
  if(!loan||loan.borrower!==g.id||!loan.option||loan.service)return '완전 영입 옵션이 없습니다.'
 }else if(denyTransfer(p))return denyTransfer(p)
 if(!option&&dealStatus(p).reason)return dealStatus(p).reason
 const t=terms,ask=contractAsk(p,t.role)
 if(!Number.isInteger(t.role)||!ask.wage||Object.values(t).some(n=>!Number.isFinite(n)||n<0)||!Number.isInteger(t.years)||t.years<1||t.years>5||t.sell>30)return '계약 조건을 확인하세요.'
 const transfer=option?loan.option:renew?0:price(p)
 if(g.cash<transfer+t.fee)return '계약금과 이적료를 지불할 예산이 부족합니다.'
 if(t.wage<ask.wage*.75||t.wage+(t.fee*10000/t.years/52)+t.app*.4+t.bonus*60<ask.wage*(1.015+Math.abs(t.years-ask.years)*.04))return '선수가 제안을 거절했습니다. 주급이나 계약금을 높이세요.'
 if(t.buyout&&t.buyout<p.value*.7)return '구단이 선수 가치의 70% 미만인 바이아웃을 거부했습니다.'
 const seller=option?loan.owner:renew?p.contract?.seller:p.club
 if(renew&&t.sell<(p.contract?.sell||0)&&seller>=0)return '기존 구단과 약속한 셀온 비율을 유지하세요.'
 if(option){closeLoan(p,'완전 영입');sale(p,g.id,transfer)}
 else if(!renew)sale(p,g.id,transfer)
 g.cash-=t.fee
 p.wage=t.wage;p.contract={...t,end:renew?Math.max(g.year,p.contract?.end??g.year)+t.years:g.year+t.years-1+Number(g.q===4),seller:seller??-1};p.listed=false
 preparePlayer(p)
 if(renew)g.renewals++
 else {g.signings++;addSkill(3)}
 if(renew&&p.renewed!==g.year){addSkill(3);p.renewed=g.year}
 news(p.name+' '+(renew?'재계약':'영입')+' · '+p.contract.end+'년까지')
 return ''
}
function canRelease(p){
 return !p.loan&&p.club===g.id&&!army()&&(p.listed||owned(g.id).length>11)
}
function startLoan(p,to,total,share,option,service=false){
 if(!service){
  const error=denyTransfer(p)
  if(error)return error
  if(to===ARMY||!clubs[to]||p.club<0||to===p.club||p.listed||p.club===g.id&&!canRelease(p))return '이 선수는 지금 임대할 수 없습니다.'
  if(![1,2,3,4].includes(total)||!Number.isFinite(share)||share<0||share>100||!Number.isFinite(option)||option<0)return '임대 조건을 확인하세요.'
  if(option&&option<p.value*.7)return '완전 영입 금액은 가치의 70% 이상이어야 합니다.'
  if(p.contract&&p.contract.end*4+4<clockQ()+total)return '남은 계약보다 임대 기간이 깁니다. 먼저 재계약하세요.'
 }
 p.loan={owner:p.club,borrower:to,total,left:total,share,option,service,apps:0,gain:0}
 changeClub(p,to)
 if(!service){
  g.turnover++;addSkill(3);repairLine();preparePlayer(p)
  news(p.name+' · '+clubs[to].name+' 임대 합류 ('+total+'분기)')
 }
 return ''
}
function closeLoan(p,result='복귀'){
 const l=p.loan
 if([l.borrower,l.owner].includes(g.id)){
  g.loanLog.unshift({...l,name:p.name,year:g.year,q:g.q,result})
  g.loanLog.length=Math.min(g.loanLog.length,80)
  news(p.name+' '+result+' · '+l.apps+'경기 / OVR +'+l.gain)
  g.turnover++
 }
 delete p.loan
 changeClub(p,l.owner)
 if(p.club===g.id)preparePlayer(p)
}
function settleLoans(){
 for(const p of g.pool.filter(p=>p.loan)){
  const l=p.loan,before=l.apps
  if(l.borrower!==g.id){
   const chance=clamp(.65+(p.ovr-g.ratings[p.club])*.04,.15,.99)
   for(let i=0;i<g.splits[g.q-1];i++)if(Math.random()<chance){l.apps++;p.apps=(p.apps||0)+1}
  }
  const appearances=l.borrower===g.id?p.qApps:l.apps-before
  if(appearances>0&&l.apps>=4*(l.gain+1)&&p.ovr<95)grow(p,1)
  if(--l.left>0)continue
  const buy=l.borrower!==g.id&&l.option>0&&l.apps>=5*l.total&&l.option<=p.value
  closeLoan(p,l.service?'전역':buy?'완전 이적':'복귀')
  if(buy)sale(p,l.borrower,l.option)
 }
 reinforceArmy()
 repairLine()
}
function wageCost(){
 let n=0
 for(const p of g.pool){
  const l=p.loan
  if(p.club===g.id)n+=p.wage*(l?l.share/100:1)
  else if(l?.owner===g.id)n+=p.wage*(1-l.share/100)
 }
 return n/10000
}
// The starting roster predates the simulated season. Stagger discharge dates.
function startService(){
 g.armyStarted=true
 const origins=[11,8,4,8,9,1,10,7,1,1,6,0,4,10,1,10,6,1,0,4,9,0,3,8,8,8,11,8,10,7,10,1,0,7,4,3,2,3]
 players(ARMY).forEach((p,i)=>{
  const owner=origins[i]??0
  p.loan={owner,borrower:ARMY,left:1+i%6,total:6,share:100,option:0,service:true,apps:0,gain:0}
  p.listed=false;delete p.contract
 })
}
function reinforceArmy(){
 const need=24-playersCount(ARMY)
 if(need<=0)return
 const candidates=shuffle(g.pool.filter(p=>p.club>=0&&p.club<12&&p.club!==ARMY&&p.club!==g.id&&!p.loan&&!p.listed&&p.age<=28&&p.age>=19&&/^[가-힣]+$/.test(p.name)))
 for(const p of candidates){
  if(playersCount(ARMY)>=24)break
  if(playersCount(p.club)<=17)continue
  if(p.contract)p.contract.end+=2
  startLoan(p,ARMY,6,100,0,true)
 }
 while(playersCount(ARMY)<20){
  const owner=teams(0).find(c=>c.id!==ARMY&&c.id!==g.id).id
  const p={...pick(youth()),name:pick(['김민수','이하준','최준영','정우진','한도윤','박도현']),age:22,id:g.pool.length,club:owner}
  g.pool.push(p);g.delta??={};g.delta[owner]=(g.delta[owner]||0)+1
  startLoan(p,ARMY,6,100,0,true)
 }
}
function expireContracts(){
 for(const p of g.pool){
  if(p.loan||!p.contract||p.contract.end>=g.year)continue
  if(p.club===g.id){
   news(p.name+' 계약 만료 · 자유 계약 전환')
   changeClub(p,-1)
  }
  delete p.contract
 }
 while(squad().length<11&&!army()){
  const p={...pick(youth()),id:g.pool.length}
  g.pool.push(p);g.delta??={};g.delta[g.id]=(g.delta[g.id]||0)+1;preparePlayer(p)
  news('최소 인원 보충 · '+p.name+' 긴급 콜업')
 }
 repairLine()
}

// Recompute from the active tactical instructions and current match fitness.
function selectionScore(p,slot){
 const line=group(slot),wide=['LB','RB','LM','RM','LW','RW'].includes(slot)
 const load=(g.tempo===2)+(g.defense===2)+(wide&&g.width===2)
 const emphasis=line==='FW'?g.mentality-2:line==='DF'?2-g.mentality:
  line==='MF'&&g.transition===2?2:0
 const specialist=(p.pos===slot?1:0)*(Math.max(0,emphasis)+(wide&&g.attack===2?2:0))
 return p.ovr-2*fit(p,slot)+specialist-(100-condition(p))*(.13+.09*load)-(p.hurt?200:0)
}
function recommendedXI(){
 const pool=squad().filter(p=>!p.hurt&&!p.listed)
 return slots().map(slot=>{
  if(!pool.length)return null
  pool.sort((a,b)=>selectionScore(b,slot)-selectionScore(a,slot))
  return pool.splice(0,1)[0].id
 })
}
const kicks=['프리킥','코너킥','페널티킥']
function kickRating(p,i){
 const preferred=[['CM','CAM','ST'],['LM','RM','LW','RW','CM'],['ST','CF']][i]
 return Math.round(p.ovr+ (preferred.includes(p.pos)?4:0) - (100-condition(p))*.14)
}
function taker(i,xi){
 const eligible=xi.filter(p=>!p.hurt&&!p.emergency)
 return eligible.find(p=>p.id===g.kickers?.[i])||
  eligible.sort((a,b)=>kickRating(b,i)-kickRating(a,i))[0]
}
function kickEffect(){
 const xi=matchPlayers()
 return mean(kicks.map((_,i)=>{
  const p=taker(i,xi)
  return p?clamp(kickRating(p,i)-g.ratings[g.id],-12,12):0
 }))*.12
}
function quarterMood(rounds){
 const counts=[0,0,0]
 for(const round of rounds){
  const m=round.find(m=>m.a===g.id||m.b===g.id)
  if(m)counts[m.winner===g.id?0:m.winner==null?1:2]++
 }
 const [w,d,l]=counts
 return {w,d,l,mood:w>Math.max(d,l)?'win':l>Math.max(d,w)?'loss':'draw'}
}
function dealStatus(p){
 const own=p.club===g.id,kind=own?'재계약':'영입'
 const role=p.contract?.role??(p.ovr>=g.ratings[g.id]?2:1)
 const terms=contractAsk(p,role)
 terms.sell=own?p.contract?.sell||0:p.club<0?0:terms.sell
 const fee=own?0:price(p)
 const reason=denyTransfer(p)||(own&&p.renewed===g.year?'이번 시즌 재계약 완료':
  g.cash<fee?'이적 예산 부족':!own&&p.ovr>g.ratings[g.id]+10+Math.floor(g.rep/20)?'구단 위상 차이가 큽니다.':'')
 const instant=!reason&&fee+terms.fee<=g.cash&&(own?p.ovr<=g.ratings[g.id]&&g.morale>=50:p.club<0||p.ovr<=g.ratings[g.id]-2)
 return {terms,fee,reason,instant,label:reason?kind+' 불가':instant?'즉시 '+kind:kind+' 협상'}
}

// The default plan keeps fast season simulation available without extra prompts.
const briefings=[
 ['개막전 준비','첫 홈경기를 앞두고 선수들이 긴장하고 있습니다.','팀 미팅','전술 리허설'],
 ['빡빡한 일정','원정이 이어집니다. 훈련 시간을 어떻게 쓸까요?','하루 휴식','세트피스 특훈'],
 ['라커룸 분위기','출전 기회가 적은 선수들이 면담을 요청했습니다.','개별 면담','합동 훈련'],
 ['마지막 승부','시즌 마지막 분기입니다. 어디에 집중할까요?','선수단 격려','상대 분석']
].map(([name,question,left,right],i)=>({name,question,choices:[
 {label:'기존 일정 유지',morale:0,tactics:0,energy:0},
 {label:left,morale:i===1?2:8,tactics:-3,energy:i===1?9:0},
 {label:right,morale:0,tactics:7,energy:-4}
]}))

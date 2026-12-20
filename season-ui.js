function returnToMain(){
 save()
 if(!saveOk)return
 dismiss()
 hideHint()
 window.scrollTo(0,0)
 landing()
}
function jingle(notes){
 if(audioOn)notes.forEach((hz,i)=>setTimeout(()=>tone(hz,.19),i*105))
}
function personSprite(kit,arms=false){
 const pose=arms?'200000002/123333321/003343300':'000000000/003333300/023343320'
 return tileSprite('000111000/001111100/001222100/002121200/000222000/'+pose+'/000333000/000111000/000404000/001101100',{1:'#101932',2:'#f5ae75',3:kit,4:'#fffce2'},30,'runner')
}
function walkers(){
 return ['#ffbe32','#5edaff','#fb7164','#fffaf0'].map((kit,i)=>`<i class="walk walk${i}" aria-hidden="true">${personSprite(kit)}</i>`).join('')
}
function managerChoices(all){
 const fields=briefings.map(({name,question,choices},i)=>{
  if(i<g.q||!all&&i!==g.q)return ''
  return `<label class="brief">${i+1}분기 · ${name}<small>${question}</small><select data-choice="${i}" aria-label="${i+1}분기 감독 선택">${choices.map((c,j)=>{
   const impact=[['사기',c.morale],['숙련도',c.tactics],['체력',c.energy]].filter(x=>x[1]).map(([k,v])=>k+' '+fmt(v)).join(' / ')
   return `<option value="${j}">${c.label}${impact?' · '+impact:''}</option>`
  }).join('')}</select></label>`
 }).join('')
 return all?`<details><summary>분기별 감독 선택 · 선택 사항</summary>${fields}</details>`:fields
}
function quarterCard(ms,start,r){
 const choice=briefings[g.q-1].choices[r.choice||0]
 const delta=r.priorMorale==null?'':fmt(g.morale-r.priorMorale)
 const note=`<p>최근 분기 · ${choice.label}　사기 ${g.morale} (${delta||'–'})</p>`
 if(!ms.length)return note
 const score=m=>m.a===g.id?m.x:m.y
 const pickMatch=m=>(m.winner===g.id?20:0)+score(m)
 const m=ms.reduce((a,b)=>pickMatch(b)>pickMatch(a)?b:a)
 return `<div class="moment">${kicker('MATCH PICK　/　R'+(start+ms.indexOf(m)+1))}${matchRow(m)}
 <div class="shortPitch ${score(m)?'hasGoal':''}" aria-hidden="true">${personSprite('#ffdc58')}${mark}${personSprite('#65d9ff')}<i></i></div></div>${note}`
}
function seasonCard(){
 const trophies=g.cups.filter(c=>c.year===g.year)
 const stars=Object.values(g.performances||{}).sort((a,b)=>b.points-a.points)
 const best=[]
 for(const slot of slots()){
  const available=stars.filter(x=>!best.includes(x))
  if(available.length)best.push(available.find(x=>group(x.pos)===group(slot))||available[0])
 }
 const grade=rank()===1||trophies.length>1?'S':trophies.length||rank()<g.goal?'A':rank()===g.goal?'B':rank()<=g.goal+3?'C':'D'
 return `${trophies.length?`<div class="parade">${personSprite('#61d9ff',true)}${trophies.map(c=>cupArt(c.name)).join('')}${personSprite('#ffba39',true)}</div>`:''}
 <div class="seasonGrade"><strong>${grade}</strong><div><small>시즌 평가 · ${g.table[g.id].points}점</small>
 ${stars.length?'구단 MVP　'+stars[0].name+' · '+stars[0].apps+'경기':'기록 집계 중'}</div></div>
 ${best.length?`<details><summary>시즌 베스트 11 · ${g.form}</summary><p>리그와 컵 출전마다 OVR, 체력, 경기 결과를 합산해 MVP를 선정합니다. 베스트 11은 현재 포메이션에 맞춰 포지션별로 뽑습니다.</p>${best.map(p=>line(p.pos+'　'+p.name,p.apps+'경기')).join('')}</details>`:''}`
}

// Original two-voice loop, enabled only by an explicit click.
let musicTimer=null
function toggleMusic(){
 if(musicTimer){
  clearInterval(musicTimer);musicTimer=null
 }else{
  if(!window.AudioContext)return toast('이 브라우저는 배경음악을 지원하지 않습니다.')
  ctx??=new AudioContext()
  ctx.resume()
  const melody=[64,67,71,74,72,0,67,64,62,66,69,0,71,69,66,0,60,64,67,71,69,67,64,0,62,67,69,0,66,62,0,0]
  let beat=0
  const playNote=(note,type,volume,duration)=>{
   const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
   osc.type=type;osc.frequency.value=440*2**((note-69)/12)
   gain.gain.setValueAtTime(.0001,t)
   gain.gain.linearRampToValueAtTime(volume,t+.015)
   gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
   osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+duration)
  }
  musicTimer=setInterval(()=>{
   if(document.hidden||playing)return
   if(melody[beat])playNote(melody[beat],'square',.018,.24)
   if(beat%4===0)playNote([48,43,38,45,41,48,43,38][beat/4],'triangle',.064,.55)
   beat=(beat+1)%melody.length
  },215)
 }
 settings()
}

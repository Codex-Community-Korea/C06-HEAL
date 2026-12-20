const $=s=>document.querySelector(s),app=$('#app'),popup=$('#popup')
const paths={
 play:'M6 4v16l14-8Z',arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7 7-7-7 7-7',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',close:'M5 5l14 14M19 5 5 19',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 down:'m6 9 6 6 6-6',home:'M3 10l9-7 9 7v11h-6v-7H9v7H3Z',
 team:'M16 21v-2a5 5 0 00-5-5H7a5 5 0 00-5 5v2M13 7a4 4 0 11-8 0 4 4 0 018 0M17 4q6 3 0 7m1 4q4 1 4 6',
 club:'M3 21V7l9-4 9 4v14ZM8 10h1m6 0h1m-8 4h1m6 0h1m-6 7v-4h4v4',
 market:'M3 7h18l-5-5M21 17H3l5 5',
 league:'M6 3h12v7a6 6 0 01-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 4v5m-5 0h10',
 career:'M18 9a6 6 0 11-12 0 6 6 0 0112 0M8 14l-1 8 5-3 5 3-1-8',
 check:'m4 12 5 5L20 6',gear:'M9.5 3l.5-1h4l.8 2.4 2.5 1.5 2.6-.4 2 3.5-1.8 2v2l1.8 2-2 3.5-2.6-.4-2.5 1.5L14 22h-4l-.8-2.4-2.5-1.5-2.6.4-2-3.5 1.8-2v-2l-1.8-2 2-3.5 2.6.4 2.5-1.5Z M15.5 12a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0',
 exit:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',plus:'M12 4v16M4 12h16',minus:'M4 12h16',
 field:'M2 5h20v14H2zM12 5v14M15 12a3 3 0 11-6 0 3 3 0 016 0M2 9h3v6H2m20-6h-3v6h3'
}
const icon=(key,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${key==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`
const mark=`<svg class="mark" viewBox="0 0 90 42" aria-label="FW"><path fill="var(--lime)" d="M12 3h34l-4 9H19l-2 5h19l-4 9H14l-5 13H0z"/><path fill="white" d="M49 3h10l-9 23L63 9h8l-2 16L80 3h10L70 39H58l2-15-12 15H35z"/></svg>`
const logo=`<span class="logo">${mark}<span>FINAL WHISTLE</span></span>`
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(label,action,cls='',off=false)=>`<button class="${cls}" onclick="${action}" ${off?'disabled':''}>${label}</button>`
const circle=(i,title,fn)=>`<button class="circle" aria-label="${title}" title="${title}" onclick="${fn}">${icon(i)}</button>`
const dismiss=()=>popup.close()
const key='fw-career-v1'
let audioOn=false,ctx,fast=false,timer,saveOk=true
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
function save(){
 saveOk=write(key,g)
 if(!saveOk)toast('저장 공간이 부족합니다. 현재 창에서만 플레이할 수 있습니다.')
}
function toast(s){
 clearTimeout(timer);$('#toast').textContent=s;$('#toast').classList.add('on')
 timer=setTimeout(()=>$('#toast').classList.remove('on'),2650)
}
function tone(hz,d=.09){
 if(!audioOn||!window.AudioContext)return
 ctx??=new AudioContext()
 const o=ctx.createOscillator(),v=ctx.createGain()
 o.type='sine';o.frequency.value=hz;v.gain.setValueAtTime(.075,ctx.currentTime);v.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+d)
 o.connect(v);v.connect(ctx.destination);o.start();o.stop(ctx.currentTime+d)
}
document.addEventListener('click',e=>{if(e.target.closest('button'))tone(480)})
function audioToggle(){
 audioOn=!audioOn
 document.querySelectorAll('.sound').forEach(el=>el.innerHTML=audioButton())
 if(popup.open)settings()
 tone(760,.18)
}
const audioButton=()=>circle(audioOn?'sound':'mute',audioOn?'효과음 끄기':'효과음 켜기','audioToggle()')
async function expand(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('이 브라우저에서는 전체 화면을 지원하지 않습니다.')}
}
const toolsBar=()=>`<div class="tools"><span class="sound">${audioButton()}</span>${circle('expand','전체 화면','expand()')}${circle('gear','게임 설정','settings()')}</div>`
function modal(title,body,wide=false){
 popup.className=wide?'wide':''
 popup.innerHTML=`<div class="row"><h2>${title}</h2>${circle('close','닫기','dismiss()')}</div>${body}`
 if(!popup.open)popup.showModal()
 popup.scrollTop=0
}
popup.addEventListener('click',e=>{
 const r=popup.getBoundingClientRect()
 if(e.target===popup&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dismiss()
})
function settings(){
 modal('게임 설정',`<div class="item">효과음 ${btn(audioOn?'켜짐':'꺼짐','audioToggle()',audioOn?'primary':'')}</div>
 <div class="item">경기 컷신 건너뛰기 ${btn(fast?'켜짐':'꺼짐','fast=!fast;settings()',fast?'primary':'')}</div>
 <div class="item">전체 화면 ${btn(icon('expand')+' 전환','expand()')}</div>
 <p>진행 상황은 이 브라우저에 자동 저장됩니다. 새 계약에 서명할 때 이전 커리어가 교체됩니다.</p>
 ${btn('게임 방법','help()','full')}${$('.shell')?btn('저장 후 타이틀로','save();dismiss();landing()','full'):''}`)
}
function help(){
 modal('게임 방법',`<div class="guide">${[
 ['감독으로 부임하기','에이전트에게 이름과 국적을 알려 주세요. 리그와 구단을 고르고 계약서에 서명하면 커리어가 시작됩니다.'],
 ['선발과 전술 정하기','팀 → 전술에서 선수를 드래그해 위치를 옮기거나 두 선수를 차례로 선택해 교체하세요. 상대와의 전력 차이에 맞춰 공격과 압박을 조정하세요.'],
 ['구단 운영하기','이적료와 시설비는 같은 예산에서 지출됩니다. 매 분기 구단 수입에서 임대 분담금을 반영한 13주치 주급과 수당을 뺀 금액이 정산됩니다.'],
 ['분기 훈련과 주장단','경기 진행을 누르면 각 분기의 훈련을 선택할 수 있습니다. 팀에서 주장단을 정하고 커리어에서 감독 능력치 성장을 확인하세요.'],['시즌 진행하기','홈에서 한 분기씩 또는 시즌 끝까지 진행하세요. 리그 승점은 승리 3점, 무승부 1점입니다. 같은 승점은 득실차, 다득점, 예상 순위 순으로 나뉩니다.'],
 ['재계약과 우승','목표 순위와 컵 성적이 신뢰와 명성을 결정합니다. 우승할 때마다 시즌 시작 예산의 5%를 받습니다. 계약 만료 시 신뢰가 40 이상이면 연장할 수 있습니다.']
 ].map(([t,d],i)=>`<h3><em>0${i+1}</em> ${t}</h3><p>${d}</p>`).join('')}</div>${btn('확인','dismiss()','primary full')}`)
}
const kicker=t=>`<div class="kicker"><i></i>${t}</div>`
let slide=0
function goSlide(i){$('.landing').scrollTo({top:i*$('.landing').clientHeight,behavior:'smooth'})}
function updateSlide(el){
 slide=Math.round(el.scrollTop/el.clientHeight)
 $('#progress').innerHTML=`0${slide+1} ${[0,1,2].map(i=>`<button class="${slide===i?'on':''}" aria-label="${i+1}번째 화면" onclick="goSlide(${i})"></button>`).join('')} <span>03</span>`
 $('#scroll').innerHTML=slide===2?'TOP '+icon('back',16):'<span class="mouse"></span> SCROLL '+icon('down',16)
}
function landing(){
 const previous=read(key)
 const resumed=previous&&!previous.retired
 app.innerHTML=`<div class="landing" onscroll="updateSlide(this)">
 <header>${logo}${toolsBar()}</header>
 ${[['FOOTBALL MANAGEMENT SIMULATOR','FINAL','WHISTLE','한 시즌 15분, 당신의 전술로 우승을 이끌어라.'],['CLUB MANAGEMENT','YOUR','CLUB','7개 리그, 138개 구단. 나만의 팀을 만들어라.'],['MATCHDAY','YOUR','LEGACY','전술을 완성하고, 트로피로 커리어를 증명하라.']].map(([tag,a,b,copy],i)=>`<section class="hero h${i}">
 <div class="heroImage"></div><div class="heroText">${kicker(tag)}
 <h1><span>${a}</span><span>${b}</span></h1>
 <div class="intro">${copy}</div>
 <div class="startButtons">${btn(icon('play',18)+(resumed?'이어하기':'새 커리어 시작')+icon('arrow',23),resumed?'resume()':'begin()','primary start')}
 ${resumed?btn(icon('plus')+'새 커리어','begin()','outline'):btn(icon('book')+'게임 방법','help()','outline')}</div></div></section>`).join('')}
 <footer><div id="progress"></div><button id="scroll" onclick="goSlide((slide+1)%3)"></button><span>VER. 1.1</span></footer></div>`
 updateSlide($('.landing'))
}
let draft,stage,staying=false
function resume(){g=read(key);setupManager();nav('home')}
function begin(){
 draft={name:'',nation:'대한민국',l:0}
 staying=false;onboard(0)
}
function crest(id,size=34){
 return `<img class="crest" width="${size}" height="${size}" src="assets/crests/${id}.png" alt="${clubs[id].name} 엠블럼">`
}
const teamLabel=id=>`<span class="teamLabel">${crest(id,24)}${clubs[id].name}</span>`
const agent=s=>`<div class="agent">${s}</div>`
const reply=s=>`<div class="reply">${s}</div>`
const options=(a,v)=>a.map(x=>`<option ${v===x?'selected':''}>${x}</option>`).join('')
const stat=(t,v)=>`<div class="stat"><small>${t}</small><strong>${v}</strong></div>`
function onboard(n){
 stage=n
 const c=clubs[draft.id],l=draft.l
 let body=''
 if(n<3)body=agent('안녕하세요! 축구 에이전트 윤서진입니다.<br>감독님을 어떻게 부르면 될까요?')+(n?reply(safe(draft.name)+'입니다.')+agent('반갑습니다, '+safe(draft.name)+' 감독님. 국적을 선택해 주세요.'):'')+(n>1?reply(draft.nation)+agent('어느 리그에서 첫 시즌을 시작할까요?'):'')+
 [`<form onsubmit="event.preventDefault();submitName()"><input id="coach" aria-label="감독 이름" maxlength="14" placeholder="감독 이름 입력" value="${safe(draft.name)}" required><button class="primary">전송 ${icon('arrow')}</button></form>`,
 `<form onsubmit="event.preventDefault();draft.nation=$('#nation').value;onboard(2)"><select id="nation" aria-label="국적">${options(countries.concat(['브라질','포르투갈','아르헨티나','이탈리아','네덜란드','벨기에','호주','캐나다','중국','우루과이','멕시코','스위스','스웨덴','덴마크','노르웨이','나이지리아','가나','이집트','튀르키예','폴란드','크로아티아']),draft.nation)}</select><button class="primary">선택 ${icon('arrow')}</button></form>`,
 `<div class="choices">${leagues.map((x,i)=>btn('<small>'+countries[i]+'</small>'+x,'draft.l='+i+';onboard(3)')).join('')}</div>`][n]
 if(n===3)body=`<div class="row"><h2>${leagues[l]}</h2><small>${countries[l]} · ${teams(l).length}개 구단</small></div>
 <p>선수단 전력 기준 예상 순위입니다. 부임할 구단을 선택하세요.</p>
 ${teams(l).map((t,i)=>btn(`<small>${i+1}</small>${teamLabel(t.id)}<b>OVR ${Math.round(t.rating)}</b><span class="pill">${t.id===ARMY?'군팀':tier(l,i+1)}</span>`,'draft.id='+t.id+';onboard(4)','clubChoice',staying&&t.id===g.id)).join('')}`
 if(n===4){
  const r=teams(l).indexOf(c)+1
  body=`<div class="center">${crest(c.id,62)}<h2>${c.name} 감독 계약서</h2><p>${safe(draft.name)} 감독 · ${draft.nation}　/　${leagues[l]}</p></div>
  <div class="stats">${stat('계약 기간','2시즌')+stat('첫 시즌 예산',money(c.budget))+stat('목표 순위',target(l,r)+'위 이내')}</div>
  ${c.id===ARMY?armyNote():''}
  ${staying?'':`<label class="specialty">감독 전문 분야 <select id="specialty" aria-label="감독 전문 분야">${skillNames.map((name,i)=>'<option value="'+i+'">'+name+' +10</option>').join('')}</select></label>`}
  <div class="row"><h3>감독 서명</h3>${btn('다시 쓰기','clearSign()','flat')}</div>
  <canvas id="signature" aria-label="서명란" width="1000" height="240"></canvas>
  <p>마우스 또는 손가락으로 서명하세요.${!staying&&read(key)?' 서명 완료 시 기존 저장 파일이 교체됩니다.':''}</p>
  ${btn('서명하고 부임하기 '+icon('arrow'),'signContract()','primary full')}`
 }
 if(n===5)body=`<div class="center">${crest(g.id,76)}<h2>${me().name}, ${safe(g.name)} 감독 선임</h2><p>${g.year} 시즌 · 2년 계약 · 리그 ${g.goal}위 이내 목표</p></div>
 <h3>팬 커뮤니티</h3>${reactions('new')+btn('구단으로 이동 '+icon('arrow'),"nav('home')",'primary full')}`
 app.innerHTML=`<div class="onboard"><header>${logo}${toolsBar()}</header><div class="dialogCard">
 <div class="row titlebar">${n===5?mark:circle('back','뒤로',n===0?'landing()':n===2&&staying?"nav('home')":'onboard('+(n-1)+')')}<b>${['에이전트 윤서진','에이전트 윤서진','리그 선택','구단 선택','계약 체결','취임 기자회견'][n]}</b><small>0${n+1} / 06</small></div>
 <div class="cardBody">${body}</div></div></div>`
 if(n===0)$('#coach').focus()
 if(n===4)initSign()
}
function submitName(){
 let name=$('#coach').value.trim()
 if(!name)return toast('이름을 입력해 주세요.')
 draft.name=name;onboard(1)
}
let signed=false
function clearSign(){signed=false;$('#signature').getContext('2d').clearRect(0,0,1000,240)}
function initSign(){
 signed=false
 const el=$('#signature'),pen=el.getContext('2d')
 pen.strokeStyle='#101820';pen.lineWidth=5;pen.lineCap='round'
 const point=e=>[e.offsetX*1000/el.clientWidth,e.offsetY*240/el.clientHeight]
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pen.beginPath();pen.moveTo(...point(e))}
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId)&&e.buttons){pen.lineTo(...point(e));pen.stroke();signed=true}}
}
function signContract(){
 if(!signed)return toast('계약서에 서명해 주세요.')
 if(staying){finishYear();appoint(draft.id)}
 else {
  createCoach(draft.name,draft.nation,draft.id)
  g.specialty=+$('#specialty').value
  addSkill(g.specialty,10)
 }
 save();onboard(5)
}
function reactions(mode){
 const name=safe(g.name),team=me().name
 let comments=mode==='new'?[name+' 감독이라니! 첫 선발 명단 기대된다.',team+' 이번엔 '+g.goal+'위 안에 들 수 있을까?','새 시즌은 유스 출신한테도 기회 주셨으면.']:mode==='win'?['이 맛에 '+team+' 응원하지!','오늘 전술이 통했네. '+name+' 감독 믿고 있었다.','오늘 경기 다시 봐야겠다. 수비 집중력 최고!']:['다음 경기엔 선발 좀 바꿔 보자.','후반에 너무 지쳐 보이던데, 회복 훈련이 필요해.','아직 끝난 게 아니다. '+team+' 힘내자!']
 return comments.map((c,i)=>`<div class="post"><small>${['북쪽스탠드','축구보는밤','원정대장'][i]} · ${i*3+1}분 전</small>${c}</div>`).join('')
}

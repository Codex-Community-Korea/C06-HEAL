// Matchday office. The home screen stays mounted behind the room during both transitions.
let stadiumRoom=null
const quietMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches
const roomTools=[
 ['board','field','전술판'],['desk','desk','훈련 계획'],['locker','team','선수단'],['cups','league','트로피']
]
function roomStatus(){
 const phase=g.q<4?(g.q+1)+'분기':'시즌 종료'
 return '<div class="roomTeam">'+crest(g.id,36)+'<div><small>'+g.year+' · '+phase+'</small><b>'+me().name+'</b></div></div>'+
 '<div class="roomData"><span>'+g.form+'</span><span>조직력 <em>'+continuity().cohesion+'</em></span><span>사기 <em>'+g.morale+'</em></span></div>'
}
function roomZoom(out=false){
 const root=stadiumRoom.root,frame=$('.mapCard .mapFrame').getBoundingClientRect()
 if(quietMotion()||!frame.width)return Promise.resolve()
 const world=root.querySelector('.flyMap'),scene=root.querySelector('.skyRoom')
 const pin=document.querySelector('.pin[data-place="'+stadiumRoom.place+'"]')
 const x=parseFloat(pin.style.left),y=parseFloat(pin.style.top)
 world.firstElementChild.style.translate=`-${x}% -${y}%`
 const midX=frame.x+x/100*frame.width,midY=frame.y+y/100*frame.height
 const box=(x,y,w,h)=>'inset('+y+'px '+(innerWidth-x-w)+'px '+(innerHeight-y-h)+'px '+x+'px)'
 const full='inset(0px 0px 0px 0px)'
 const opts={duration:out?440:780,easing:'cubic-bezier(.42,0,.18,1)',direction:out?'reverse':'normal',fill:'both'}
 const entries=[
  root.animate([{clipPath:box(frame.x,frame.y,frame.width,frame.height)},{clipPath:full,offset:.68},{clipPath:full}],opts),
  world.animate([{transform:'translate('+midX+'px,'+midY+'px) scale('+frame.width/innerWidth+','+frame.height/innerHeight+')',opacity:1},
   {transform:'translate(50vw,50dvh) scale(2.45)',opacity:1,offset:.54},
   {transform:'translate(50vw,50dvh) scale(4.5)',opacity:0,offset:.8},
   {transform:'translate(50vw,50dvh) scale(4.5)',opacity:0}],opts),
  scene.animate([{transform:'scale(.87)',opacity:0},{transform:'scale(.93)',opacity:0,offset:.47},{transform:'scale(1)',opacity:1}],opts)
 ]
 return Promise.allSettled(entries.map(a=>a.finished)).then(()=>entries.forEach(a=>a.cancel()))
}
async function openStadium(place='stadium',initial=0,direct=false){
 if(stadiumRoom||page!=='home')return
 const marker=document.querySelector('.pin[data-place="'+place+'"]')
 const r=marker.getBoundingClientRect()
 if(r.bottom>innerHeight||r.top<80)marker.scrollIntoView({block:'center',behavior:'instant'})
 const root=document.createElement('section')
 root.id='stadiumRoom';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','경기장 감독실')
 const dots=Array.from({length:26},(_,i)=>'<i style="left:'+(4+i*31%93)+'%;top:'+(18+i*13%65)+'%;animation-delay:-'+(i*.37)+'s"></i>').join('')
 root.innerHTML=`<div class="flyMap" aria-hidden="true"><div></div></div>
 <div class="skyRoom">
 <div class="sunDust" aria-hidden="true">${dots}</div>
 <div class="roomHead"><button class="returnMap" onclick="exitStadium()">${icon('back',16)} 캠퍼스로</button>
 <h2>경기장 감독실</h2><span class="roomFloor">1F</span></div>
 ${roomTools.map(([id,s,name])=>`<button class="hot hot-${id}" data-tool="${id}" onclick="officeTool('${id}')"><span>${icon(s,16)} ${g.q===4&&id==='desk'?'시즌 결산':name}</span></button>`).join('')}
 <div class="roomFoot">${roomStatus()}</div>
 </div><div class="officePanel" hidden></div>`
 hideHint()
 if(direct){
  root.classList.add('direct',place==='league'?'scoreScene':'campusScene')
  root.setAttribute('aria-label',places[place][0])
  const sky=root.querySelector('.skyRoom')
  sky.replaceChildren()
  if(place==='league')sky.innerHTML='<div class="stands"></div><div class="stands mirror"></div><div class="flood leftLamp"></div><div class="flood rightLamp"></div>'
 }else if(place!=='stadium')mountFloor(root,place)
 const state=stadiumRoom={place,root,direct,panel:null,closing:false,transition:null}
 app.inert=true;document.documentElement.classList.add('inStadium')
 document.body.append(root)
 rememberRoom()
 tone(650)
 state.transition=roomZoom()
 if(direct)openDetail(place,initial)
 else root.querySelector('.returnMap').focus({preventScroll:true})
 await state.transition
 if(stadiumRoom===state&&!state.closing)root.classList.add('ready')
}
async function exitStadium(immediate=false){
 const state=stadiumRoom
 if(!state||state.closing)return
 state.closing=true
 if(history.state?.fwRoom)history.back()
 if(!immediate){
  if(state.direct)state.root.querySelector('.officePanel').hidden=true
  else if(state.panel)closeOfficePanel()
  await state.transition
  state.root.classList.remove('ready')
  await roomZoom(true)
 }
 if(state.panel==='detail')resetView('home')
 state.root.remove();stadiumRoom=null;selected=null;app.inert=false
 document.documentElement.classList.remove('inStadium')
 if(!immediate){render();document.querySelector('.pin[data-place="'+state.place+'"]')?.focus({preventScroll:true})}
}
function officeTool(id){
 if(!stadiumRoom||stadiumRoom.closing||!stadiumRoom.root.classList.contains('ready'))return
 if(id==='desk'){
  if(g.q===4){exitStadium(true);settle()}
  else trainingDialog(false,true)
  return
 }
 if(id==='cups'){
  modal('트로피 진열장',cabinet())
  return
 }
 if(id!=='board'&&id!=='locker')return floorAction(id)
 stadiumRoom.panel=id
 selected=null
 const pane=$('.officePanel')
 pane.hidden=false
 $('.skyRoom').inert=true
 pane.innerHTML='<div class="panelTitle"><button onclick="closeOfficePanel()">'+icon('back',15)+' '+(stadiumRoom.place==='stadium'?'감독실로':'구조도로')+'</button><h2>'+(id==='board'?'전술판':'선수단')+'</h2></div><div class="officeContent"></div>'
 paintOfficePanel()
 pane.scrollTop=0;pane.querySelector('button').focus({preventScroll:true})
}
function paintOfficePanel(){
 const pane=$('.officePanel'),scroll=pane.scrollTop
 const content=$('.officeContent')
 if(stadiumRoom.panel==='detail'){paintDetail(content)}else if(stadiumRoom.panel==='board'){
  content.innerHTML=tactics()
  bindPitch()
 }else{
  const lineOrder=p=>g.line.includes(p.id)?g.line.indexOf(p.id):100-p.ovr+11
  const ordered=squad().sort((a,b)=>lineOrder(a)-lineOrder(b))
  content.innerHTML=captains(true)+
   panel(title('선수 명단',ordered.length+'명')+'<div class="roster">'+ordered.map(p=>
    '<button onclick="profile('+p.id+')"><em>'+p.pos+'</em><span>'+p.name+'<small>'+(g.line.includes(p.id)?'선발':'후보')+' · '+(p.hurt?'부상 '+p.hurt+'경기':'체력 '+Math.round(condition(p)))+'</small></span><b>'+p.ovr+'</b></button>').join('')+'</div>')
 }
 pane.scrollTop=scroll
}
function closeOfficePanel(){
 const state=stadiumRoom
 if(!state?.panel)return
 if(state.previous&&!state.closing){
  const {dest,t,scroll}=state.previous
  state.previous=null;resetView(dest,t);paintOfficePanel()
  $('.officePanel').scrollTop=scroll
  $('.panelTitle button').focus({preventScroll:true});return
 }
 if(state.direct)return exitStadium()
 const pin=state.panel==='detail'?state.origin:state.panel
 if(state.panel==='detail')resetView('home')
 state.panel=null;selected=null
 $('.officePanel').hidden=true;$('.officePanel').replaceChildren()
 $('.skyRoom').inert=false;$('.roomFoot').innerHTML=roomStatus()
 document.querySelector('[data-tool="'+pin+'"]')?.focus({preventScroll:true})
 if(pin?.startsWith('f'))floorAction(pin)
}
document.addEventListener('keydown',e=>{
 if(!stadiumRoom||popup.open)return
 if(e.key==='Escape'){
  e.preventDefault()
  if(!e.repeat)stadiumRoom.panel?closeOfficePanel():exitStadium()
 }else if(e.key==='Tab'){
  const controls=[...stadiumRoom.root.querySelectorAll('button:not(:disabled),input,select,summary')].filter(n=>n.offsetWidth&&!n.closest('[inert]'))
  if(e.shiftKey&&document.activeElement===controls[0]){e.preventDefault();controls.at(-1)?.focus()}
  else if(!e.shiftKey&&document.activeElement===controls.at(-1)){e.preventDefault();controls[0]?.focus()}
 }
})

const places={
 league:['리그 센터','리그 순위와 경기 일정을 확인합니다.'],
 team:['팀 관리','선수단, 전술, 유소년, 주장단과 세트피스를 관리합니다.'],
 stadium:['경기장 감독실','전술과 훈련 계획을 정하고 선수단과 트로피를 확인합니다.'],
 club:['클럽하우스','회복, 훈련, 유소년, 스카우트, 상업 시설을 증축합니다.'],
 market:['훈련장','훈련을 계획하고 전술과 영입 후보를 살펴봅니다.'],
 career:['숙소','선수 컨디션과 주장단, 감독 기록과 우승 컵을 확인합니다.']
}
const floors={
 club: ['f0','f1','f2','f3','f4'],
 market:['board','locker','desk','transfer','youth'],
 career:['sleep','contract','cups','study','dining']
}
function locationInfo(id){
 if(/^f\d$/.test(id)){
  const i=+id[1]
  return [facilities[i][0],`Lv. ${g.levels[i]} / 5　·　레벨당 ${facilities[i][1]}`]
 }
 return ({
 board:['전술판','포메이션, 선발 명단과 경기 운영 방식을 정합니다.'],
 locker:['라커룸','선수별 체력과 능력치를 보고 주장단을 정합니다.'],
 desk:g.q===4?['시즌 결산','시즌 성적과 감독 평가를 확인합니다.']:['훈련 계획','이번 분기 집중 훈련을 선택하고 효과를 확인합니다.'],
 transfer:['이적 시장','영입할 선수를 검색하고 이적이나 임대를 제안합니다.'],
 youth:['유스 구장','유소년 능력치를 비교하고 1군으로 콜업합니다.'],
 sleep:['침실','체력이 낮은 선수와 부상으로 결장할 선수를 확인합니다.'],
 contract:['면담실','감독 계약 기간과 이사회 목표, 신뢰도를 확인합니다.'],
 cups:['트로피 진열장','대회별 우승 컵과 획득한 시즌, 소속 구단을 봅니다.'],
 study:['감독 서재','감독 능력치와 성장 조건, 역대 시즌 기록을 봅니다.'],
 dining:['선수 식당','선수단 사기와 조직력을 보고 주장과 부주장을 정합니다.']
 })[id]
}
function mountFloor(root,place){
 const scene=root.querySelector('.skyRoom')
 root.setAttribute('aria-label',places[place][0])
 scene.querySelector('h2').textContent=places[place][0]
 scene.querySelectorAll('.hot').forEach(el=>el.remove())
 scene.classList.add('indoors')
 scene.insertAdjacentHTML('afterbegin',`<div class="floor plan-${place}">${floors[place].map(id=>{
  const [name,help]=locationInfo(id)
  return `<button class="hot zone" data-tool="${id}" aria-description="${help}" onclick="officeTool('${id}')"><span>${name}</span></button>`
 }).join('')}</div>`)
}
function floorAction(id){
 if(id[0]==='f'){
  const i=+id[1],level=g.levels[i]
  const [text,dest,t]=facilityLinks[i]
  modal(facilities[i][0]+' · Lv. '+level,`<img class="facilityArt" alt="" src="assets/room${i}.png"><p>레벨당 ${facilities[i][1]}</p>${line('보유 예산',money(g.cash))}<div class="row">${btn(text,`dismiss();openDetail('${dest}',${t},'${id}')`)}${btn(level>=5?'최고 레벨':'증축 · '+money(cost(i)),`upgrade(${i});floorAction('${id}')`,'primary',level>=5||cost(i)>g.cash)}</div>`)
 }else if(id==='transfer')openDetail('market',0,id)
 else if(id==='youth')openDetail('team',2,id)
 else if(id==='study')openDetail('career',0,id)
 else if(id==='contract')modal('감독 면담',line('계약 만료',g.end+'년')+line('이사회 목표',g.goal+'위 이내')+line('현재 순위',rank()+'위')+meter('이사회 신뢰',g.trust))
 else if(id==='sleep')openDetail('fitness',0,id)
 else if(id==='dining')modal('선수 식당',meter('사기',g.morale)+meter('조직력',continuity().cohesion)+captains(true))
}
function cupArt(name){
 const i=leagues.includes(name)?leagues.indexOf(name):name==='인터컨티넨탈 컵'?8:7
 return `<img class="cupArt" src="assets/prize${i}.png" alt="${name} 트로피">`
}
function cabinet(){
 const l=me().l
 return '<div class="prizes">'+[leagues[l],domestic[l],'인터컨티넨탈 컵'].map(name=>{
 const count=g.cups.filter(c=>c.name===name).length
 return `<div>${cupArt(name)}<b>${name}</b><small>${count?count+'회 우승':'도전 중'}</small></div>`
 }).join('')+'</div>'+g.cups.slice().reverse().map(c=>`<div class="wonCup">${cupArt(c.name)}<div>${c.year} · ${c.name}<small>${c.club}</small></div></div>`).join('')
}
const hint=document.createElement('div')
hint.id='pixelHint';hint.hidden=true;hint.setAttribute('role','tooltip')
document.body.append(hint)
function hideHint(){hint.hidden=true}
function showHint(node,x,y){
 const {place,tool}=node.dataset
 const [name,detail]=place?(places[place]||locationInfo('f'+place)):locationInfo(tool)
 if(hint.hidden||hint.dataset.key!==(place||tool)){
  hint.dataset.key=place||tool
  hint.innerHTML=`<b>◆ ${name}</b>${detail}`
  hint.hidden=false
 }
 const w=hint.offsetWidth,h=hint.offsetHeight
 hint.style.left=Math.max(9,x+w+26>innerWidth?x-w-16:x+16)+'px'
 hint.style.top=Math.max(9,y+h+26>innerHeight?y-h-16:y+16)+'px'
}
document.addEventListener('pointermove',e=>{
 if(popup.open||e.pointerType==='touch'||stadiumRoom&&!stadiumRoom.root.classList.contains('ready'))return hideHint()
 let node=e.target.closest('.pin,.hot')
 if(!node&&page==='home'&&e.target.matches('#map img')){
  const r=e.target.getBoundingClientRect()
  node=document.querySelectorAll('#map .pin')[(e.clientY>=r.y+r.height/2?2:0)+(e.clientX>=r.x+r.width/2?1:0)]
 }
 if(node)showHint(node,e.clientX,e.clientY)
 else hideHint()
})
for(const event of ['pointerdown','keydown','blur','resize'])window.addEventListener(event,hideHint,true)
document.documentElement.addEventListener('pointerleave',hideHint)
window.addEventListener('scroll',()=>{
 if(!document.querySelector('.pin:hover,.hot:hover,#map img:hover'))hideHint()
},true)

const facilityLinks=[['체력 확인','fitness',0],['라인업','team',1],['유소년 명단','team',2],['이적 시장','market',0],['재정 현황','finance',0]]
function openDetail(dest,t,origin){
 const state=stadiumRoom,pane=state.root.querySelector('.officePanel')
 state.origin=origin
 state.panel='detail'
 resetView(dest,t)
 state.root.querySelector('.skyRoom').inert=true
 pane.hidden=false
 pane.innerHTML='<div class="detailBox" role="dialog" aria-labelledby="detailName"><div class="panelTitle"></div><div class="officeContent"></div></div>'
 paintOfficePanel()
 pane.scrollTop=0
 pane.querySelector('button').focus({preventScroll:true})
}
function fitnessList(){
 const list=squad().sort((a,b)=>b.hurt-a.hurt||condition(a)-condition(b))
 return `<div class="fitnessSummary">${miniCard('평균 체력',Math.round(mean(list.map(p=>condition(p))))+' / 100')}${miniCard('부상 선수',list.filter(p=>p.hurt).length+'명')}</div>
 <div class="fitnessList">${list.map(p=>`<button onclick="profile(${p.id})"><em>${p.pos}</em><span>${p.name}<small>${p.hurt?p.hurt+'경기 결장':g.line.includes(p.id)?'선발':'후보'}</small></span><progress aria-label="${p.name} 체력" max="100" value="${condition(p)}"></progress><b>${Math.round(condition(p))}</b></button>`).join('')}</div>`
}
function paintDetail(content){
 const {origin,direct,place}=stadiumRoom
 const facility=origin?.startsWith('f')
 const back=stadiumRoom.previous?.label|| (direct?'캠퍼스로':facility?locationInfo(origin)[0]+'로':place==='market'?'훈련장으로':places[place][0]+'로')
 const name={fitness:'선수 체력',finance:'재정 현황',league:leagues[me().l],career:'감독 서재',market:'이적 시장',team:'팀 관리'}[page]
 const box=content.parentElement
 box.dataset.view=page
 box.querySelector('.panelTitle').innerHTML=btn(icon('back',15)+' '+back,'closeOfficePanel()')+`<h2 id="detailName">${name}</h2>`+circle('close','닫기','closeOfficePanel()')
 content.innerHTML={team,career,market,league,finance:financeSummary,fitness:fitnessList}[page]()
 if(page==='team'&&['f1','f2','youth'].includes(origin))content.querySelector('.viewPicker')?.remove()
 if(page==='league'){
  const picker=content.querySelector('.viewPicker')
  const score=`<div class="leagueBand">${cupArt(leagues[me().l])}<div><small>${g.year} SEASON</small><strong>${g.q?'현재':'예상'} ${rank()}위 · 승점 ${g.table[g.id].points}</strong></div>${picker.outerHTML}</div>`
  picker.outerHTML=score
  if(tab===0)content.querySelector('.table').insertAdjacentHTML('beforebegin',btn('세부 기록 보기','toggleColumns(this)','recordSwitch'))
 }
 if(content.querySelector('#pitch'))bindPitch()
}

function toggleColumns(button){
 const expanded=button.nextElementSibling.classList.toggle('expanded')
 button.textContent=expanded?'간단히 보기':'세부 기록 보기'
}
function rememberRoom(){
 if(!history.state?.fwRoom){
  try{history.pushState({fwRoom:true},'')}catch{}
 }
}
window.addEventListener('popstate',()=>{
 const state=stadiumRoom
 if(!state||state.closing||history.state?.fwRoom)return
 if(popup.open){dismiss();rememberRoom()}
 else if(state.panel&&(!state.direct||state.previous)){closeOfficePanel();rememberRoom()}
 else exitStadium()
})

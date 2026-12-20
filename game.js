const pages={home:'홈',team:'팀',club:'클럽',market:'이적',league:'리그',career:'커리어'}
let page='home',tab=0,selected=null,zoom=1,filter='전체',query='',sortField='ovr',limit=40,affordable=false,roundIndex
const fmt=n=>(n>0?'+':'')+n
const title=(s,text='')=>`<div class="row"><h3>${s}</h3>${text}</div>`
const panel=(body,cls='')=>`<div class="panel ${cls}">${body}</div>`
const tabs=arr=>`<select class="viewPicker" aria-label="${pages[page]} 메뉴" onchange="nav(page,this.selectedIndex)">${options(arr,arr[tab])}</select>`
function resetView(p,t=0){
 bounds={};room=-1;page=p;tab=t;selected=null;filter='전체';query='';sortField='ovr';limit=40;affordable=false;zoom=1;roundIndex=Math.min(g.played.length,g.schedule.length-1)
}
function nav(p,t=0){
 if(stadiumRoom?.panel==='detail'&&p!=='home'){
  if(p!==page)stadiumRoom.previous={dest:page,t:tab,scroll:$('.officePanel').scrollTop,label:page==='finance'?'재정 현황으로':'팀 관리로'}
  resetView(p,t);paintOfficePanel();$('.officePanel').scrollTop=0;return
 }
 if(stadiumRoom)exitStadium(true)
 if(p==='club')return openStadium('club')
 if(['team','league','career','market'].includes(p))return openStadium(p,t,true)
 resetView(p,t);render();window.scrollTo(0,0)
}
function render(){
 if(stadiumRoom?.panel){paintOfficePanel();return}
 const scroll=window.scrollY
 app.innerHTML=`<div class="shell"><div class="topBar"><div class="topRow">
 <button class="clubLogo" aria-label="구단 캠퍼스로" title="구단 캠퍼스로" onclick="nav('home')">${logo}${page==='home'?'':'<span class="backCaption">← 캠퍼스로</span>'}</button>
 <div class="returnGroup"><small class="${saveOk?'':'saveFail'}">${saveOk?'자동 저장':'저장 실패'}</small>${btn(icon('exit',16)+' 메인으로','returnToMain()','returnMain')}</div>
 </div></div>
 <div class="workspace"><div class="row top"><div class="coachTitle">${crest(g.id,42)}<div><small>${g.year} · ${leagues[me().l]}</small><h2>${['감독 데스크','팀 관리','클럽하우스','이적 시장','리그 센터','감독의 길'][Object.keys(pages).indexOf(page)]}</h2></div><div class="coachName">${me().name}<small>${safe(g.name)} 감독</small></div></div>${toolsBar()}</div>
 ${{home,team,club,market,league,career}[page]()}</div></div>`
 if($('#pitch'))bindPitch()
 if($('#map'))bindMap()
 window.scrollTo(0,scroll)
}
function commit(msg){save();render();if(msg)toast(msg)}
function home(){
 const m=g.schedule[g.played.length]?.find(p=>p.includes(g.id))
 const next=m?`<div class="versus">${m.map(id=>`<div>${crest(id,68)}${clubs[id].name}</div>`).join('<i>VS</i>')}</div>`:`<div class="center"><h2>${rank()===1?'리그 우승!':'시즌 종료 · '+rank()+'위'}</h2><p>${g.table[g.id].points}점 · ${g.table[g.id].w}승 ${g.table[g.id].d}무 ${g.table[g.id].l}패</p></div>`
 return `<div class="grid homeGrid">${panel(title('구단 캠퍼스',btn('시설 관리 '+icon('arrow',13),"nav('club')",'flat'))+campus(false),'mapCard')}<div class="panel match">
 ${kicker(m?'NEXT MATCH　 /　 R'+(g.played.length+1):'SEASON COMPLETE')}${next}
 ${planStrip()}<div class="row"><div class="quarters">${g.splits.map((n,i)=>`<span class="${i<g.q?'done':i===g.q?'now':''}">${i+1}분기</span>`).join('')}</div>
 <div>${m?btn(icon('play',16)+(g.q+1)+'분기 '+g.splits[g.q]+'경기 진행','play(false)','primary full')+btn((g.q?'남은 시즌':'시즌 전체')+' 진행 '+icon('arrow',15),'play(true)','flat full'):btn('시즌 결산 '+icon('arrow'),'settle()','primary full')}</div></div></div>
 ${homeSummary()}
 
 ${financeSummary()}
 ${panel(title('토너먼트 일정')+g.events.map((e,i)=>btn(e.name+' · '+eventText(e)+icon('arrow'),"nav('league',"+(i+2)+")",'full')).join(''))}
 ${panel(title('최신 소식')+g.news.slice(0,4).map(n=>`<p>${safe(n.msg)}</p>`).join('')+(!g.q?'<p>이적 시장 개장 · '+(army()?'입대 선수만 합류할 수 있습니다.':marketList()[0]?.name+' 등 영입 협상 가능')+'</p>':''))}
 </div>${g.report?btn('최근 분기 리포트 다시 보기','report(g.report.start)','full'):''}`
}
const line=(a,b)=>`<div class="item"><span>${a}</span><b>${b}</b></div>`
const meter=(t,n)=>`<div class="meter"><small>${t} <b>${n}</b></small><progress max="100" value="${n}"></progress></div>`
const stages=['16강','8강','준결승','결승','우승']
function eventText(e){
 const i=e.alive.indexOf(g.id)
 if(i<0)return '탈락'
 if(g.q===4)return '우승'
 return stages[g.q]+' · '+(clubs[e.alive[i^1]]?.name||'부전승')
}
let playing=false
function runPlan(all){
 if(playing||g.q===4)return
 playing=true
 const start=g.played.length
 function run(){
  if(all&&g.q<4)step()
  else{playing=false;nav('home');report(start)}
 }
 function step(){
  quarter();save();jingle([1200,1540])
  if(fast)run()
  else cinema(me().color,g.q,run,g.report)
 }
 step()
}
const mine=m=>m.a===g.id||m.b===g.id
function matchRow(m,tag=''){
 const result=m.b==null?'부전승':m.x==null?'VS':m.x+' : '+m.y
 return `<div class="matchRow ${mine(m)?'mine':''}"><small>${tag}</small><span>${clubs[m.a].name}</span><b>${result}</b><span>${clubs[m.b]?.name||''}</span>${m.pen!=null?'<small>'+clubs[m.pen].name+' 승부차기 승</small>':''}</div>`
}
function report(start){
 const ms=g.played.slice(start).map(r=>r.find(mine)),w=ms.filter(m=>m.winner===g.id).length,d=ms.filter(m=>m.winner==null).length
 const r=g.report
 if(g.cups.some(c=>c.year===g.year))jingle([523,659,784,1047,784,1047])
 modal((g.q===4?'시즌 종료':g.q+'분기 종료')+' · '+rank()+'위',`<div class="stats">${stat('리그 전적',w+'승 '+d+'무 '+(ms.length-w-d)+'패')+stat('승점',g.table[g.id].points)+stat('이번 시즌 보너스',money(g.earned))}</div>
 ${g.cups.some(c=>c.year===g.year)?'<div class="champions">'+g.cups.filter(c=>c.year===g.year).map(c=>'<h3>'+cupArt(c.name)+c.name+' 우승!</h3>').join('')+'</div>':''}
 <p>최근 분기 · 신뢰 ${fmt(r.trust)} / 명성 ${fmt(r.rep)} / 운영 수지 ${money(r.income-r.expense)}</p>
 ${g.events.map(e=>line(e.name,eventText(e))).join('')}
 ${quarterCard(ms,start,r)}${trainingReport(r)}<details><summary>리그 경기 결과 · ${ms.length}경기</summary>${ms.map((m,i)=>matchRow(m,'R'+(start+i+1))).join('')}</details>
 <h3>팬 커뮤니티</h3>${reactions(w>=ms.length/2?'win':'loss')}
 ${btn(g.q===4?'시즌 결산으로':'구단으로 돌아가기',g.q===4?'settle()':'dismiss()','primary full')}`)
}
function settle(){
 const expired=g.end<=g.year,renew=!expired||g.trust>=40
 modal(g.year+' 시즌 결산',`<div class="center">${crest(g.id,55)}<h2>${me().name} · ${rank()}위</h2><p>목표 ${g.goal}위 이내 ${rank()<=g.goal?'달성':'미달성'}　/　이사회 신뢰 ${g.trust}</p></div>
 ${seasonCard()}${g.events.map(e=>line(e.name,eventText(e))).join('')+line('우승 특별 보너스',money(g.earned))}
 ${expiring().length?btn('계약 만료 예정 '+expiring().length+'명 확인하기',"dismiss();nav('team')",'full'):''}
 <p>${expired?renew?'구단이 2년 연장 계약을 제안했습니다.':'계약이 만료되었습니다. 이사회 신뢰 40 미만으로 재계약이 어렵습니다. 다른 구단을 선택하세요.':'계약이 한 시즌 남았습니다.'}</p>
 ${renew?btn(expired?'2년 재계약 후 다음 시즌':'다음 시즌 시작','nextSeason()','primary full'):''}
 ${btn('다른 구단으로 이직','changeJob()','full')}`)
}
function nextSeason(){
 dismiss();finishYear()
 if(g.year>g.end){g.end=g.year+1;g.extensions=(g.extensions||0)+1}
 season();news(g.year+' 시즌 개막 · 리그 '+g.goal+'위 이내 목표');save();nav('home')
}
function changeJob(){
 dismiss();staying=true;draft={name:g.name,nation:g.nation,l:me().l};onboard(2)
}
function campus(facility){
 const pins=facility?[[83,75,'상업 센터',4],[17,25,'회복 센터',0],[17,75,'트레이너실',1],[50,50,'유소년 아카데미',2],[83,25,'스카우트실',3]]:[[25,23,'경기장','stadium',1],[75,23,'클럽하우스','club',0],[25,73,'훈련장 · 이적','market',0],[75,73,'숙소 · 커리어','career',0],[25,49,'리그 센터','league'],[75,49,'팀 관리','team']]
 return `<div class="mapFrame"><div id="map"><img src="assets/${facility?'club':'campus'}.png" alt="${facility?"클럽하우스 구조도":"구단 전경"}" draggable="false">${facility?"":walkers()}${pins.map(([x,y,t,p,i])=>`<button data-place="${p}" class="pin ${p==='stadium'?'stadiumPin':!facility&&i===undefined?'roadPin':''}" style="left:${x}%;top:${y}%" onclick="${facility?'enterRoom('+p+','+x+','+y+')':i===undefined?"nav('"+p+"')":"openStadium('"+p+"')"}">${facility?'':icon(p,16)}${t}</button>`).join('')}</div>
 ${facility?'<div class="zoom">'+circle('minus','축소','scaleMap(-.5)')+circle('plus','확대','scaleMap(.5)')+'</div>':''}</div>`
}
function scaleMap(d){
 zoom=clamp(zoom+d,1,2.5)
 $('#map').style.transform='scale('+zoom+')'
}
function bindMap(){
 if(page==='home'){
  $('#map img').onclick=e=>{
   const r=e.currentTarget.getBoundingClientRect()
   const x=(e.clientX-r.x)/r.width,y=(e.clientY-r.y)/r.height
   const area=(y>=.5?2:0)+(x>=.5?1:0)
   $('#map').querySelectorAll('.pin')[area].click()
  }; return
 }
 if(page!=='club')return
 const map=$('#map')
 if(room>=0){
  const pin=map.querySelectorAll('.pin')[[1,2,3,4,0][room]]
  map.style.transformOrigin=pin.style.left+' '+pin.style.top
  map.style.transform='scale(2.4)'
 }
 map.onwheel=e=>{
  if(!e.ctrlKey)return
  e.preventDefault()
  map.style.transformOrigin=e.clientX-map.parentNode.getBoundingClientRect().x+'px '+(e.clientY-map.parentNode.getBoundingClientRect().y)+'px'
  scaleMap(-Math.sign(e.deltaY)*.25)
 }
}
const facilities=[['회복 센터','분기 시작 체력 +2 · 부상 확률 8% 감소'],['트레이너실','공격 · 중원 · 수비력 0.75 상승'],['유소년 아카데미','다음 시즌 유스 OVR 평균 1.5 상승'],['스카우트실','선수 영입 비용 4% 할인'],['상업 센터','분기 수입에 기본 예산의 2.5% 추가']]
const cost=i=>me().budget*.08*(g.levels[i]+1)
function upgrade(i){
 if(g.levels[i]>=5||cost(i)>g.cash)return
 g.cash-=cost(i);g.levels[i]++;zoom=1;commit(facilities[i][0]+' 증축 완료')
}
function promote(i){
 if(army())return
 const p=g.academy.splice(i,1)[0]
 p.id=g.pool.length;g.pool.push(p)
 g.delta??={};g.delta[g.id]=(g.delta[g.id]||0)+1
 g.ratings[g.id]=power(g.id)
 preparePlayer(p);addSkill(2);g.promoted++;commit(p.name+' 콜업 완료')
}
function swap(id){
 if(selected==null||selected===id){selected=selected===id?null:id;render();return}
 const a=g.line.indexOf(selected),b=g.line.indexOf(id)
 if(a>=0)g.line[a]=id
 if(b>=0)g.line[b]=selected
 selected=null;commit()
}
function bindPitch(){
 const pitch=$('#pitch')
 pitch.querySelectorAll('.token').forEach(el=>{
  const i=+el.dataset.index
  el.onpointerdown=e=>{
   el.setPointerCapture(e.pointerId)
   const r=pitch.getBoundingClientRect()
   let point
   el.onpointermove=m=>{
    if(Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)<6&&!point)return
    point=[clamp((m.clientX-r.x)/r.width*100,9,91),clamp((m.clientY-r.y)/r.height*100,7,92)]
    el.style.left=point[0]+'%';el.style.top=point[1]+'%';el.style.zIndex=4
   }
   el.onpointerup=()=>{
    el.onpointermove=null
    if(!point)return swap(g.line[i])
    const coords=g.coords||layout()
    const j=coords.findIndex(([x,y],j)=>j!==i&&Math.abs(x-point[0])<14&&Math.abs(y-point[1])<10)
    if(j>=0){selected=g.line[i];swap(g.line[j]);return}
    coords[i]=point;g.coords=coords;selected=null;commit()
   }
   el.onpointercancel=()=>render()
  }
  el.onclick=e=>{if(!e.detail)swap(g.line[i])}
 })
}
function league(){
 const top=tabs(['순위','경기 일정',...g.events.map(e=>e.name)])
 if(tab===0)return top+panel(title(g.q?'리그 순위':'시즌 예상 순위',g.played.length+' / '+lengths[me().l]+' R')+`<div class="table"><table><thead><tr>${['순위','구단','OVR','경기','승','무','패','득점','실점','득실','승점'].map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${standings().map((t,i)=>`<tr class="${t.id===g.id?'mine':''}">${[i+1,teamLabel(t.id),Math.round(g.ratings[t.id]),t.w+t.l+t.d,t.w,t.d,t.l,t.gf,t.ga,t.gf-t.ga,'<b>'+t.points+'</b>'].map(x=>'<td>'+x+'</td>').join('')}</tr>`).join('')}</tbody></table></div>`)
 if(tab===1)return top+panel(title('라운드별 일정',`<select aria-label="라운드" onchange="roundIndex=this.selectedIndex;render()">${options(g.schedule.map((_,i)=>(i+1)+'R'),(roundIndex+1)+'R')}</select>`)+(g.played[roundIndex]||g.schedule[roundIndex].map(([a,b])=>({a,b}))).map(m=>matchRow(m)).join('')+(g.schedule.length===33?'<p>34~38라운드는 33라운드 후 상·하위 그룹별로 편성됩니다.</p>':''))
 const e=g.events[tab-2],inCup=e.alive.includes(g.id)
 return top+panel(title(e.name,eventText(e))+(g.q===4?title('우승',teamLabel(e.alive[0])):title(stages[g.q]) +e.alive.map((a,i)=>i%2?'':matchRow({a,b:e.alive[i+1]})).join(''))+
 e.history.map((ms,i)=>`<details ${i===g.q-1?'open':''}><summary>${stages[i]} 결과</summary>${ms.map(m=>matchRow(m)).join('')}</details>`).reverse().join('')+(g.q?title('팬 커뮤니티')+reactions(inCup?'win':'loss'):''))
}
function logic(){
 modal('이사회와 감독 평가',`<h3>이사회 신뢰 · 부임 시 60</h3><p>매 분기 (목표 순위 − 현재 순위) × 2를 반영합니다. 최소 −10점, 최대 +8점입니다. 컵 1승당 +2점, 우승당 +10점입니다. 시즌 종료 시 목표 달성은 +8점, 미달은 −12점입니다. 계약 만료 시 40점 이상이면 재계약할 수 있습니다.</p>
 <h3>감독 명성 · 시작 시 20</h3><p>매 분기 예상 순위에서 현재 순위를 뺀 값을 −3~+4점 범위로 반영합니다. 목표권 진입 +1점, 컵 1승당 +1점, 우승당 +8점입니다. 다음 시즌 지원금은 기본 예산 × (1 + 명성 ÷ 300)입니다.</p><p>두 지표 모두 0~100점 사이에서 변동합니다.</p>`)
}
function retire(){
 modal('감독 은퇴',`<p>${safe(g.name)} 감독의 통산 기록은 ${g.games}경기 ${g.won}승, 트로피 ${g.cups.length}개입니다. 은퇴하면 이 커리어를 이어 할 수 없습니다.</p>${btn('은퇴 확정','g.retired=true;save();dismiss();landing()','full')}`)
}
landing()

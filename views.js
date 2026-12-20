function repLevel(){return g.rep>=90?'전설':g.rep>=75?'명장':g.rep>=55?'베테랑':g.rep>=35?'주목받는 지도자':'신인'}
function career(){
 const records=[...g.hist,{...g.table[g.id],year:g.year,rank:rank(),goal:g.goal,name:me().name,active:true}]
 const count=new Set(records.map(r=>r.id)).size
 const countriesPlayed=new Set(records.map(r=>clubs[r.id]?.l)).size
 const finished=g.hist.length+Number(g.q===4)
 const awards=[
 ['첫 시즌 완주','한 시즌 끝까지 지휘',finished>0],['목표 달성','이사회 목표 순위 달성',records.some(r=>(!r.active||g.q===4)&&r.rank<=r.goal)],
 ['정식 감독','감독 재계약 체결',g.extensions>0],['승격 감독','상위 등급 구단으로 이직',records.some((r,i)=>i>0&&clubs[r.id].rating>clubs[records[i-1].id].rating)],
 ['리그 우승','리그 챔피언 등극',g.cups.some(c=>leagues.includes(c.name))],['대륙 제패','인터컨티넨탈 컵 우승',g.cups.some(c=>c.name==='인터컨티넨탈 컵')],
 ['50승','통산 50승 달성',g.won>=50],['150승','통산 150승 달성',g.won>=150],['200경기','통산 200경기 지휘',g.games>=200],
 ['저니맨','3개 구단 지휘',count>=3],['해외 진출','2개국 이상에서 지휘',countriesPlayed>=2],['명장','명성 80 이상',g.rep>=80]]
 const unlocked=awards.filter(a=>a[2]).length
 const rankBar=`<div class="rankBar">${meter('지도자 명성 · '+repLevel(),g.rep)}<small>${g.rep<90?'다음 등급까지 '+([35,55,75,90].find(n=>n>g.rep)-g.rep)+'점':'최고 등급'}</small></div>`
 return `<div class="row careerActions"><small>${g.hist.length+1}번째 시즌 · ${count}개 구단 · 트로피 ${g.cups.length}개</small><div>${btn(icon('career',16)+' 은퇴','retire()')} ${btn(icon('plus',16)+' 새 커리어','begin()')}</div></div>
 ${panel(`<div class="profileGrid"><div><small>${g.year} 시즌　 /　${g.nation}　 /　만 ${g.coachAge}세</small>
 <h2>${safe(g.name)} <em>감독</em></h2><div class="teamLabel">${teamLabel(g.id)}<small>${leagues[me().l]} · ${skillNames[g.specialty]||'균형'} 전문</small></div>
 <div class="stats">${stat('계약 · '+(g.end-g.year+1)+'시즌 남음',g.end+'년')+stat('이사회 신뢰',g.trust+'점')+stat('예상 순위',g.seed+'위')}</div>
 ${rankBar}${btn('평가 산정 방식','logic()','flat')}</div>
 <div><h3>감독 기록</h3>${line('통산 경기',g.games+'경기')+line('통산 전적',g.won+'승 '+g.draw+'무 '+(g.games-g.won-g.draw)+'패')+line('승률',Math.round(g.won*100/(g.games||1))+'%')+line('현 구단',g.stint[0]+'승 '+g.stint[1]+'무 '+g.stint[2]+'패')+line('트로피',g.cups.length+'개')+line('업적',unlocked+' / 12')}</div></div>`)}
 ${panel(title('감독 능력치','<small>시즌 목표 달성 시 전체 +1</small>')+`<div class="skills">${skillNames.map((s,i)=>`<div class="mini">${meter(s,g.skills[i])}<small>${skillHelp[i]}</small></div>`).join('')}</div><p>전술 훈련, 체력 관리, 유스 기용, 계약 성사, 높은 사기 유지로 관련 능력치가 성장합니다.</p>`)}
 <div class="grid">
 ${panel(title('시즌 기록',finished+'시즌 완료')+records.reverse().map(r=>`<div class="timeline"><b>${r.year}</b>　<em>${r.active&&g.q<4?'진행 중':r.rank+'위'}</em><div>${teamLabel(r.id)}</div>
 <small>${r.goal?'목표 '+r.goal+'위 · ':''}${r.w}승 ${r.d}무 ${r.l}패 · 승점 ${r.points}</small></div>`).join(''))}
 ${panel(title('트로피 캐비닛',g.cups.length+'개')+(g.cups.length?g.cups.map(c=>line(icon('league')+' '+c.year+' '+c.name,c.club)).join(''):'<p>아직 비어 있습니다. 리그와 컵 우승에 도전하세요.</p>'))}</div>
 ${panel(title('마일스톤 '+unlocked+' / 12')+`<div class="awards">${awards.map(([name,d,ok])=>`<div class="award ${ok?'earned':''}">${icon(ok?'check':'league',18)}<div>${name}<small>${d}</small></div></div>`).join('')}</div>`)}`
}
const roomButtons=()=>`<div class="rooms">${facilities.map(([name],i)=>btn(name+' <small>Lv.'+g.levels[i]+'</small>','enterRoom('+i+')',room===i?'active':'')).join('')}</div>`
function roomView(i){
 const [name,d]=facilities[i]
 const links=[['선수 체력','team',1],['선발 라인업','team',1],['유소년 명단','team',2],['이적 시장','market',0],['재정 현황','home',0]]
 const [text,dest,tabId]=links[i]
 return `<img src="assets/room${i}.png" alt="${name} 내부"><div class="officeBody">
 ${btn(icon('back',16)+' 캠퍼스로','leaveRoom()','exitRoom')}
 <div class="officeInfo">${kicker('FACILITY 0'+(i+1))}<h2>${name} · Lv. ${g.levels[i]}</h2>
 <p>레벨당 ${d}</p>
 ${btn(g.levels[i]===5?'최고 레벨':'증축 · '+money(cost(i)),'upgrade('+i+')','primary',g.levels[i]===5||cost(i)>g.cash)}
 ${btn(text+' '+icon('arrow',16),"nav('"+dest+"',"+tabId+")")}</div></div>`
}
function club(){
 return title('시설 관리 · '+money(g.cash),'')+roomButtons()+`<div class="campusScene ${room<0?'':'inside'}">${campus(true)}<div id="office">${room<0?'':roomView(room)}</div></div>`+
 `<div class="grid facilities">${facilities.map(([name,d],i)=>`<div class="panel facility" id="fac${i}">${title(name,'Lv. '+g.levels[i]+' / 5')}<p>레벨당 ${d}</p>${btn('시설 들어가기 '+icon('arrow',16),'enterRoom('+i+')','full')}</div>`).join('')}</div>`
}
function enterRoom(i,x,y){
 const coords=[[58,35],[81,42],[28,72],[81,73],[23,27]]
 const scene=$('.campusScene'),office=$('#office'),map=$('#map')
 if(!scene)return
 if(room===i)return leaveRoom()
 room=i;zoom=1
 map.style.transformOrigin=(x??coords[i][0])+'% '+(y??coords[i][1])+'%'
 map.style.transform='scale(2.4)'
 office.innerHTML=roomView(i)
 office.querySelector('img').animate([{opacity:0,transform:'scale(1.08)'},{opacity:1,transform:'scale(1)'}],{duration:550})
 scene.classList.add('inside')
 $('.rooms').outerHTML=roomButtons()
 scene.scrollIntoView({behavior:'smooth',block:'nearest'})
}
function leaveRoom(){
 const scene=$('.campusScene')
 if(!scene||room<0)return
 room=-1;zoom=1
 scene.classList.remove('inside')
 $('#map').style.transform='scale(1)'
 $('.rooms').outerHTML=roomButtons()
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!popup.open&&page==='club')leaveRoom()})

let bounds={},room=-1
const armyNote=()=>'<p class="notice">김천 상무는 군 복무 구단입니다. 일반 이적·임대·재계약과 유스 콜업이 제한되며 입대 선수가 6분기 복무 후 원소속팀으로 돌아갑니다.</p>'
const miniCard=(a,b,c='')=>`<div class="mini"><small>${a}</small><strong>${b}</strong>${c?'<small>'+c+'</small>':''}</div>`
const expiring=()=>squad().filter(p=>!p.loan&&p.contract?.end===g.year)
function homeSummary(){
 const c=continuity()
 return panel(title('시즌 현황',btn('순위 보기 ↗',"nav('league')",'flat'))+
 `<div class="summaryGrid">${miniCard(g.q?'현재 순위':'예상 순위',rank()+'위','목표 '+g.goal+'위 이내')+miniCard('승점',g.table[g.id].points,g.table[g.id].w+'승 '+g.table[g.id].d+'무 '+g.table[g.id].l+'패')+miniCard('이사회 신뢰',g.trust+'점',g.trust>=40?'재계약 기준 충족':'재계약 주의')+miniCard('감독 명성',g.rep+'점',repLevel())}</div>
 <div class="compact">${meter('조직력',c.cohesion)+meter('전술 숙련도',c.familiar)+meter('사기',g.morale)}</div>${btn('전술 보드 열기 '+icon('field'),"nav('team',1)",'full')}`)
}
function financeSummary(){
 const income=g.revenue+me().budget*g.levels[4]*.025
 return panel(title('구단 재정',btn('계약 관리 ↗',"nav('team')",'flat'))+
 `<div class="balance"><small>사용 가능 예산</small><b>${money(g.cash)}</b></div>
 <div class="summaryGrid">${miniCard('분기 수입',money(income))+miniCard('실부담 주급',money(wages()))+miniCard('분기 급여',money(wages()*13),'13주 기준')+miniCard('우승 보너스',money(g.earned),'시즌 누적')}</div>
 ${line('시즌 말 계약 만료',expiring().length+'명')}${army()?armyNote():''}`)
}
function planStrip(){
 return g.q===4?'':btn(icon('team',18)+' '+(g.q+1)+'분기 훈련　<em>'+trainingNames[g.plan[g.q]]+'</em>'+icon('down',16),'trainingDialog(false,true)','planStrip')
}
function play(all){trainingDialog(all,false)}
function trainingDialog(all,edit){
 const rows=g.plan.map((n,i)=>{
  if(i<g.q||!all&&i!==g.q)return ''
  return `<div class="trainingRow"><label>${i+1}분기 · ${g.splits[i]}경기<select data-quarter="${i}" aria-label="${i+1}분기 훈련" onchange="this.closest('.trainingRow').querySelector('small').textContent=trainingHelp[this.selectedIndex]">${options(trainingNames,trainingNames[n])}</select></label><small>${trainingHelp[n]}</small></div>`
 }).join('')
 modal('분기별 훈련 계획',`<p>매 분기에 집중할 훈련을 고르세요. 빠른 템포와 강한 압박은 체력을 더 소모합니다.</p>
 <div class="compact">${meter('선발 체력',Math.round(mean(g.line.map(id=>condition(player(id))))))+meter('조직력',continuity().cohesion)+meter('숙련도',continuity().familiar)}</div>
 ${rows}${edit?"":managerChoices(all)}${btn(edit?'훈련 계획 저장':icon('play',16)+(all?'남은 시즌 진행':'훈련 후 경기 진행'),'confirmPlan('+all+','+edit+')','primary full')}`)
}
function confirmPlan(all,edit){
 popup.querySelectorAll('[data-quarter]').forEach(el=>g.plan[el.dataset.quarter]=el.selectedIndex)
 if(!edit)popup.querySelectorAll('[data-choice]').forEach(el=>{g.decisions??=[];g.decisions[+el.dataset.choice]=+el.value})
 dismiss();save()
 if(edit)render()
 else runPlan(all)
}
function trainingReport(r){
 if(r.training==null)return ''
 const skills=r.gains.map((n,i)=>n?skillNames[i]+' +'+n:'').filter(Boolean)
 return `<details open><summary>최근 훈련 · ${trainingNames[r.training]}</summary>
 <div class="compact">${meter('조직력',continuity().cohesion)+meter('숙련도',continuity().familiar)+meter('사기',g.morale)}</div>
 <p>감독 성장　${skills.join(' · ')||'변동 없음'}<br>선수 성장　${r.progress?.length?r.progress.map(x=>`<span class="gain">${x.name}　${x.from} → <em>${x.to}</em></span>`).join(''):r.development.join(' · ')||'변동 없음'}<br>부상　${r.injuries.join(' · ')||'없음'}<br>출전·성과 수당　${money(r.extra)}</p>
 ${g.loanLog.filter(l=>l.year===g.year&&l.q===g.q).map(l=>line(l.name+' '+l.result,l.apps+'경기 · +'+l.gain)).join('')}</details>`
}
function team(){
 const head=tabs(['스쿼드','전술 · 라인업','유소년','주장단','세트피스'])
 if(tab===1)return head+tactics()
 if(tab===2)return head+panel(title('유소년 아카데미','Lv. '+g.levels[2])+(army()?armyNote():'<p>콜업 즉시 1군에 합류합니다. 유소년 훈련은 아카데미와 21세 이하 선수의 성장을 돕습니다.</p>'+playerTable(g.academy,'youth')))
 if(tab===3)return head+captains()
 if(tab===4)return head+kickPanel()
 const urgent=expiring()
 return head+panel(title('1군 선수단 · '+squad().length+'명',btn('자동 선발',"autoLine();commit('선발을 배치했습니다.')"))+
 (army()?armyNote():urgent.length?`<p class="notice">시즌 말 계약 만료 ${urgent.length}명　${urgent.map(p=>p.name).join(', ')}<br>다음 시즌으로 넘어가면 자유 계약 선수가 됩니다.</p>`:'')+filters()+`<div id="results">${results()}</div>`)
}
function captains(compact=false){
 const list=squad().sort((a,b)=>leadership(b)-leadership(a))
 return panel(title('주장단','리더십 종합 '+Math.round(captainPower()))+
 `<p>주장과 부주장의 리더십과 영향력이 분기마다 조직력과 사기를 높입니다. 2연패부터 매 패배 후 사기 +${Math.round(captainPower()/17)}점이 반영됩니다.</p>
 <div class="grid">${g.leaders.map((id,i)=>`<label class="mini"><small>${i?'부주장':'주장'}</small><select aria-label="${i?'부주장':'주장'}" onchange="chooseLeader(+this.value,${i});commit()">${list.map(p=>`<option value="${p.id}" ${id===p.id?'selected':''}>${p.name} · 리더십 ${leadership(p)}</option>`).join('')}</select></label>`).join('')}</div>
 ${compact?'':`<div class="table"><table><thead><tr><th>선수</th><th>리더십</th><th>영향력</th><th>선임</th></tr></thead><tbody>${list.map(p=>`<tr><td>${p.name}<small>${p.pos} · ${p.apps||0}경기</small></td><td>${leadership(p)}</td><td>${influence(p)}</td><td>${g.leaders.map((id,i)=>btn(i?'부주장':'주장','chooseLeader('+p.id+','+i+');commit()',id===p.id?'active':'')).join(' ')}</td></tr>`).join('')}</tbody></table></div>`}`)
}
const presets=[
 ['수비 안정',0,0,0,0,1,0],['역습',1,2,1,0,1,0],['균형',2,1,1,1,1,1],['점유',3,0,1,2,0,1],['공격',4,2,2,1,2,2]
]
const tacticsKeys=['mentality','tempo','width','transition','attack','defense']
function applyPreset(i){tacticsKeys.forEach((k,j)=>g[k]=presets[i][j+1]);commit()}
function segment(key,arr){
 return `<div class="segment">${arr.map((x,i)=>btn(x,'g.'+key+'='+i+';commit()',g[key]===i?'active':'')).join('')}</div>`
}
function formationIcon(form){
 const rows=[1,...form.split('-').map(Number)]
 return `<svg viewBox="0 0 66 42" width="56" height="38">${rows.map((n,i)=>Array.from({length:n},(_,j)=>`<rect x="${(j+.5)*66/n-2.5}" y="${35-34*i/(rows.length-1)}" width="5" height="5" fill="currentColor"/>`).join('')).join('')}</svg>`
}
function tactics(){
 const picks=recommendedXI(),index=g.line.indexOf(selected)
 const bench=squad().filter(p=>!g.line.includes(p.id)&&!p.hurt&&!p.listed)
 const subs=index<0?picks:bench.sort((a,b)=>selectionScore(b,slots()[index])-selectionScore(a,slots()[index])).slice(0,2).map(p=>p.id)
 const s=teamStats(),coords=g.coords||layout(),c=continuity()
 const active=presets.findIndex(a=>tacticsKeys.every((k,i)=>a[i+1]===g[k]))
 const controls=[
 ['멘탈리티',['매우 수비적','수비적','균형','공격적','매우 공격적']],
 ['템포',['느림','보통','빠름']],['공격 폭',['좁게','보통','넓게']],['전환',['역습','균형','점유 유지']],
 ['공격 전술',['점유율','역습','측면 돌파']],['수비 전술',['낮은 블록','균형','전방 압박']]
 ]
 return panel(title('전술 프리셋','<em>'+(presets[active]?.[0]||'사용자 설정')+'</em>')+`<div class="segment presets">${presets.map((a,i)=>btn(a[0],'applyPreset('+i+')',active===i?'active':'')).join('')}</div>
 <small>프리셋은 아래 지시를 한 번에 바꿉니다. 이전 분기 대비 선발 교체 ${c.rotated}명 · 전술 숙련도 ${fmt(c.familiar-g.familiar)}</small>`)+
 `<div class="grid tactical"><div class="panel lineup">${title('선발 라인업',btn('위치 초기화','g.coords=null;commit()','flat')+'<small>11 / 11 선택</small>')}
 <div id="pitch"><div class="pitchLines"></div><small class="direction">공격 방향 ↑</small>${g.line.map((id,i)=>{
  const p=player(id),fitness=Math.round(condition(p))
  return `<button data-index="${i}" style="left:${coords[i][0]}%;top:${coords[i][1]}%" title="${p.name} · ${p.pos} · 리더십 ${leadership(p)}" class="token ${picks[i]===id?"recommended":""} ${selected===id?'chosen':''}">
  <b>${p.ovr}</b><span>${picks[i]===id?"★ ":""}${g.leaders[0]===id?'Ⓒ ':''}${p.name}</span><small>${slots()[i]} · ${p.hurt?'부상 '+p.hurt+'경기':'체력 '+fitness}</small><progress max="100" value="${fitness}"></progress></button>`
 }).join('')}</div><p><em>★ 전술·체력 추천</em>　선발을 고르면 해당 위치의 추천 후보가 표시됩니다. 빈 곳에 끌어 이동하거나 두 선수를 선택해 교체하세요. 부상자는 경기 중 후보가 대신 출전합니다.</p>${btn('자동 선발',"autoLine();selected=null;commit()",'full')}</div>
 ${panel(title('팀 전력','OVR '+Math.round(s.ovr))+['atk','def','mid'].map((k,i)=>meter(['공격력','수비력','점유력'][i],Math.round(s[k]))).join('')+
 `<div class="compact">${meter('조직력',c.cohesion)+meter('숙련도',c.familiar)+meter('사기',g.morale)}</div><h3>포메이션</h3>
 <div class="segment forms">${Object.keys(formations).map(form=>btn(formationIcon(form)+form,"g.form='"+form+"';autoLine();selected=null;commit()",g.form===form?'active':'')).join('')}</div>
 <h3>형태 지시</h3>${controls.map(([name,arr],i)=>'<small class="controlName">'+name+'</small>'+segment(tacticsKeys[i],arr)).join('')}
 <p class="notice">빠른 템포와 전방 압박은 체력 소모를 늘립니다. 넓게 펼치면 공격력이 오르고, 점유 유지는 중원에 유리합니다.</p>`,'instruct')}</div>
 ${panel(title('교체 명단',selected!=null?player(selected).name+' 선택 중':'')+`<div class="bench">${squad().filter(p=>!g.line.includes(p.id)).map(p=>btn((subs.includes(p.id)?'★ ':'')+p.pos+'　'+p.name+'　'+p.ovr+' · '+(p.hurt?'부상':Math.round(condition(p))+'%'),'swap('+p.id+')',selected===p.id?'active':subs.includes(p.id)?'recommended':'')).join('')}</div>`)}`
}
function listPlayer(id){
 const p=player(id)
 if(!canRelease(p))return toast('임대 선수를 제외하고 11명 이상 필요합니다.')
 p.listed=!p.listed;commit(p.listed?'분기 말 매각 예정 · 바이아웃과 셀온 조건이 적용됩니다.':'방출 등록을 취소했습니다.')
}
function marketList(){
 return g.pool.filter(p=>p.club!==g.id&&!denyTransfer(p)&&(!affordable||price(p)+contractAsk(p).fee<=g.cash))
}
function market(){
 const top=tabs(army()?['군 복무 현황','전역 기록']:['영입','임대 방출','임대 현황','복귀 기록'])
 const budget=`<div class="stats">${stat('이적 예산',money(g.cash))+stat('실부담 주급',money(wages()))+stat('구단 명성',clubRep()+'점')}</div>`
 if(army())return top+armyNote()+loanList(tab===1)
 if(tab>=2)return top+budget+loanList(tab===3)
 return top+budget+panel(title(tab?'임대 보낼 선수':'선수 검색',btn('필터 초기화','nav(page,tab)','flat'))+filters()+`<div id="results">${results()}</div>`)
}
const metrics={value:'가격 (억 원)',age:'나이',ovr:'OVR',wage:'주급 (만 원)'}
function filters(){
 return `<div class="filters"><input aria-label="선수 검색" placeholder="선수 또는 구단 검색" value="${safe(query)}" oninput="query=this.value;refreshResults()">
 <select aria-label="포지션" onchange="filter=this.value;refreshResults()">${options(['전체','GK','DF','MF','FW','CB','LB','RB','CDM','CM','CAM','LM','RM','LW','RW','ST'],filter)}</select>
 <select aria-label="정렬" onchange="sortField=this.value;refreshResults()">${Object.entries({ovr:'OVR 높은 순',value:'가격 낮은 순',age:'나이 낮은 순',wage:'주급 낮은 순'}).map(([k,v])=>`<option value="${k}" ${sortField===k?'selected':''}>${v}</option>`).join('')}</select>
 ${page==='market'&&!tab?`<label><input type="checkbox" ${affordable?'checked':''} onchange="affordable=this.checked;refreshResults()"> 영입 가능</label>`:''}</div>
 ${page==='market'?`<div class="ranges">${Object.entries(metrics).map(([k,name])=>`<div><small>${name}</small><div>${['최소','최대'].map((label,i)=>`<input type="number" min="0" step="any" aria-label="${name} ${label}" placeholder="${label}" value="${bounds[k+i]??''}" oninput="bounds['${k+i}']=this.value;refreshResults()">`).join(' ~ ')}</div></div>`).join('')}</div>`:''}`
}
function refreshResults(n=40){limit=n;$('#results').innerHTML=results()}
function results(){
 const incoming=page==='market'&&!tab
 const value=(p,k)=>k==='value'&&incoming?price(p):p[k]
 const ps=(incoming?marketList():squad()).filter(p=>
  (filter==='전체'||group(p.pos)===filter||p.pos===filter)&&
  (p.name+' '+clubName(p.club)).toLowerCase().includes(query.toLowerCase().trim())&&
  Object.keys(metrics).every(k=>(!bounds[k+0]||value(p,k)>=+bounds[k+0])&&(!bounds[k+1]||value(p,k)<=+bounds[k+1]))
 ).sort((a,b)=>sortField==='ovr'?b.ovr-a.ovr:value(a,sortField)-value(b,sortField))
 return '<small>검색 결과 '+ps.length+'명</small>'+playerTable(ps.slice(0,limit),page)+(ps.length>limit?btn('더 보기 · '+limit+' / '+ps.length,'refreshResults(limit+40)','full'):'')
}
function playerActions(p,mode,i){
 if(mode==='youth')return btn('콜업','promote('+i+')','primary')
 if(mode==='market'&&!tab)return dealButton(p)+' '+btn('임대 영입','loanForm('+p.id+')','',p.club===-1)
 if(mode==='market')return btn('임대 방출','loanForm('+p.id+')','',p.listed||!canRelease(p))
 if(p.loan)return btn(p.loan.service?'복무 현황':'임대 현황',"nav('market',"+(army()?0:2)+")")
 return dealButton(p)+' '+btn(p.listed?'등록 취소':'방출 등록','listPlayer('+p.id+')',p.listed?'active':'',!canRelease(p))
}
function playerTable(ps,mode){
 const incoming=mode==='market'&&!tab
 return ps.length?`<div class="table"><table><thead><tr><th>포지션</th><th>선수</th><th>OVR</th><th>나이</th><th>주급</th><th>${incoming?'이적료':'가치'}</th><th>관리</th></tr></thead><tbody>
 ${ps.map((p,i)=>`<tr><td>${p.pos}</td><td>${mode==='youth'?p.name:btn(p.name,'profile('+p.id+')','flat playerName')}<small>${incoming?clubName(p.club):mode==='youth'?'유스':(g.line.includes(p.id)?'선발':'후보')+' · '+(p.loan?'임대':(p.contract?.end||'')+'년')+(p.hurt?' · 부상 '+p.hurt+'경기':'')}</small></td><td><em>${p.ovr}</em></td><td>${p.age}</td><td>${p.wage.toLocaleString()}만 원</td><td>${money(incoming?price(p):p.value)}</td><td>${playerActions(p,mode,i)}</td></tr>`).join('')}</tbody></table></div>`:'<p>조건에 맞는 선수가 없습니다.</p>'
}
function profile(id){
 const p=player(id),t=p.contract
 modal(p.name,title(clubName(p.club),p.pos+' · OVR '+p.ovr)+line('누적 출전',(p.apps||0)+'경기')+meter('체력',Math.round(condition(p)))+meter('리더십',leadership(p))+meter('영향력',influence(p))+
 (t?line('계약 종료',t.end+'년 · '+roles[t.role])+line('주급',p.wage+'만 원')+line('계약금',money(t.fee))+line('바이아웃',t.buyout?money(t.buyout):'없음')+line('출전 수당',t.app+'만 원')+line('목표 달성 보너스',money(t.bonus))+line('셀온',t.sell+'%'):'')+
 (p.loan?line('원소속팀',clubName(p.loan.owner))+line('남은 기간',p.loan.left+'분기'):''))
}
const field=(name,label,v,min=0,max=1000000,step=.01)=>`<label><small>${label}</small><input name="${name}" type="number" step="${step}" required min="${min}" max="${max}" value="${v}"></label>`
const selectField=(key,label,values,v)=>`<label><small>${label}</small><select name="${key}">${values.map(([k,n])=>`<option value="${k}" ${k===v?'selected':''}>${n}</option>`).join('')}</select></label>`
function loanForm(id){
 const p=player(id),out=p.club===g.id
 modal(out?'임대 방출':'임대 영입',title(p.name,p.pos+' · OVR '+p.ovr)+
 `<form class="deal" onsubmit="event.preventDefault();confirmLoan(${id},this)" oninput="loanQuote(${id},this)">
 ${out?selectField('dest','임대 구단',clubs.filter(c=>c.id!==ARMY&&c.id!==g.id).map(c=>[c.id,c.name])):line('원소속팀',clubName(p.club))}
 ${selectField('duration','임대 기간',[1,2,3,4].map(x=>[x,x+'분기']),2)}
 ${field('share','임차 구단 주급 분담률 (%)',50,0,100,1)}
 ${field('option','완전 영입 금액 (억 원 · 0은 없음)',0)}
 <p class="span" id="quote"></p><small class="span">${out?'임차팀은 분기당 평균 5경기 이상 출전하고 옵션 금액이 가치 이하일 때 만료 시 영입합니다.':'임대 현황에서 만료 전에 완전 영입을 결정하세요. 만료 시 자동 복귀합니다.'}</small>
 <div class="error span" role="alert"></div><button class="primary span">임대 계약 확정</button></form>`)
 loanQuote(id,popup.querySelector('form'))
}
function loanQuote(id,form){
 const p=player(id),share=Number(form.elements.share.value)
 $('#quote').textContent='내 구단 부담 주급 '+(p.wage*(p.club===g.id?100-share:share)/100).toLocaleString('ko-KR')+'만 원 · 선수 가치 '+money(p.value)
}
const values=form=>Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,Number(v)]))
function confirmLoan(id,form){
 const t=values(form),error=startLoan(player(id),t.dest??g.id,t.duration,t.share,t.option)
 if(error){form.querySelector('.error').textContent=error;return}
 dismiss();save();nav('market',2);toast('임대 계약이 체결됐습니다.')
}
function loanList(history){
 const list=history?g.loanLog:g.pool.filter(p=>p.loan&&[p.club,p.loan.owner].includes(g.id)).map(p=>({...p.loan,name:p.name,id:p.id}))
 if(!list.length)return panel('<p>'+(history?'복귀·완전 이적 기록이 없습니다.':'진행 중인 임대가 없습니다.')+'</p>')
 return `<div class="grid">${list.map(l=>panel(title(l.name,history?l.result:l.service?'군 복무':l.borrower===g.id?'임대 영입':'임대 방출')+
 line(clubName(l.owner)+' → '+clubName(l.borrower),history?l.year+'년 '+l.q+'분기':l.left+' / '+l.total+'분기 남음')+line('임대 중 출전 · 성장',l.apps+'경기 · OVR +'+l.gain)+
 (l.service?'':line('임차팀 주급 분담',l.share+'%')+line('완전 영입 옵션',l.option?money(l.option):'없음'))+
 (!history&&l.borrower===g.id&&l.option?btn('완전 영입 협상','bid('+l.id+',true)','primary full'):'')
 )).join('')}</div>`
}
function bid(id,option=false,role=null){
 const p=player(id),renew=p.club===g.id&&!option
 if(!option){
  const status=dealStatus(p)
  if(status.reason)return modal(status.label,'<p>'+status.reason+'</p>')
  if(status.instant&&role==null)return quickDeal(p,status)
 }
 const a=contractAsk(p,role??p.contract?.role??(p.ovr>=g.ratings[g.id]?2:1))
 const fee=renew?0:option?p.loan.option:price(p)
 modal(renew?'재계약 협상':'영입 협상',title(p.name,p.age+'세 · OVR '+p.ovr)+
 `<p>구단 명성 ${clubRep()} · 협상 ${g.skills[3]} · 이적료 ${money(fee)}</p>
 <form class="deal" data-player="${id}" data-renew="${renew}" onsubmit="event.preventDefault();completeBid(${id},${option},this)" oninput="contractQuote(${fee},this)">
 ${selectField('role','선수단 지위',roles.map((x,i)=>[i,x]),a.role)}
 ${field('years',renew?'연장 기간 (시즌)':'계약 기간 (시즌)',a.years,1,5,1)}
 ${field('wage','주급 (만 원)',a.wage,1,1000000,1)}
 ${field('fee','계약금 (억 원)',a.fee)}
 ${field('buyout','바이아웃 (억 원 · 0은 없음)',a.buyout)}
 ${field('app','출전 수당 (만 원 / 경기)',a.app)}
 ${field('bonus','목표 달성 보너스 (억 원)',a.bonus)}
 ${field('sell','셀온 (다음 이적료의 %)',renew?p.contract?.sell||0:p.club<0?0:a.sell,0,30,1)}
 <small class="span">요구 주급 ${a.wage.toLocaleString()}만 원 · 희망 계약 ${a.years}시즌 · 약속 출전 분기당 ${[0,1,4,6][a.role]}경기<br>지위를 바꾸면 제안이 초기화됩니다. ${renew?'기존 '+p.contract.end+'년 만료일에서 연장합니다.':'계약은 '+(g.q===4?'다음':'이번')+' 시즌부터 적용됩니다.'}</small>
 <small class="span">바이아웃이 가치 이하이면 자동 이적할 수 있습니다. 셀온은 다음 이적료에서 공제됩니다.</small>
 <p class="span" id="quote"></p><div class="error span" role="alert"></div><button class="primary span">계약 확정</button></form>`)
 const form=popup.querySelector('form')
 form.elements.role.onchange=e=>bid(id,option,+e.target.value)
 contractQuote(fee,form)
}
function contractQuote(fee,form){
 const t=values(form)
 const p=player(+form.dataset.player)
 $('#quote').textContent=(form.dataset.renew==='true'?'만료 '+(p.contract.end+t.years)+'년 · ':'')+'즉시 지출 '+money(fee+t.fee)+' · 계약 후 예산 '+money(g.cash-fee-t.fee)+' · 분기 급여 '+money(t.wage*13/10000)
}
function completeBid(id,option,form){
 const error=negotiate(player(id),values(form),option)
 if(error){form.querySelector('.error').textContent=error;return}
 jingle([523,784,1047]);dismiss();commit('계약 완료 · '+player(id).name)
}

function dealButton(p){
 const {reason,instant,label}=dealStatus(p)
 return btn(label,'bid('+p.id+')',reason?'blocked':instant?'direct':'')+(reason?'<small>'+reason+'</small>':'')
}
function quickDeal(p,{terms:t,fee,label}){
 const own=p.club===g.id
 const end=own?p.contract.end+t.years:g.year+t.years-1+Number(g.q===4)
 modal(label,title(p.name,roles[t.role])+
  line('계약 만료',(own?p.contract.end+'년 → ':'')+end+'년')+
  line('주급',t.wage+'만 원')+line('이적료 / 계약금',money(fee)+' / '+money(t.fee))+
  line('출전 수당 / 보너스',t.app+'만 원 / '+money(t.bonus))+
  line('바이아웃 / 셀온',money(t.buyout)+' / '+t.sell+'%')+
  line('계약 후 예산',money(g.cash-fee-t.fee))+
  btn('조건 조정',`bid(${p.id},false,${t.role})`,'full')+
  btn(label+' 확정',`confirmQuick(${p.id})`,'primary full'))
}
function confirmQuick(id){
 const p=player(id),status=dealStatus(p)
 if(!status.instant)return bid(id)
 const error=negotiate(p,status.terms)
 if(error)return modal('계약 확인','<p>'+error+'</p>')
 jingle([523,784,1047]);dismiss();commit('계약 완료 · '+p.name)
}
function kickPanel(){
 const xi=matchPlayers()
 return panel(title('세트피스 키커','선발 11명')+
  '<p>선발에서 빠지거나 부상으로 결장하면 해당 경기의 출전 선수 중 적합도가 가장 높은 선수가 대신 찹니다. 키커의 체력, 포지션과 OVR이 공격력에 반영됩니다.</p>'+
  kicks.map((name,i)=>{
   const p=taker(i,xi),id=g.kickers[i]
   const list=g.line.map(player).sort((a,b)=>kickRating(b,i)-kickRating(a,i))
   return `<label class="kickRow">${name}<select aria-label="${name} 키커" onchange="g.kickers[${i}]=this.value===''?null:+this.value;commit()">
    <option value="">자동 선택</option>
    ${id!=null&&!g.line.includes(id)?`<option selected disabled>${player(id)?.name||'미등록'} · 선발 제외</option>`:''}
    ${list.map(x=>`<option value="${x.id}" ${id===x.id?'selected':''} ${x.hurt?'disabled':''}>${x.name} · ${x.pos} · ${x.hurt?'부상':kickRating(x,i)}</option>`).join('')}
    </select><small>${id!=null&&id!==p?.id?'자동 대체':'현재 키커'} · ${p?.name||'없음'}</small></label>`
  }).join(''))
}

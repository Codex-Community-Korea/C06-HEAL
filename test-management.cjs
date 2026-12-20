const assert=require("node:assert/strict")
const fs=require("node:fs"),vm=require("node:vm")
const context=vm.createContext({assert,console})
for(const file of ['rosters','engine','management']){
 vm.runInContext(fs.readFileSync(__dirname+'/'+file+'.js','utf8'),context)
}
vm.runInContext(`
let seed=5911
Math.random=()=>((seed=(seed*16807)%2147483647)/2147483647)
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' != '+b)
const verify=()=>{
 assert.ok(Number.isFinite(wages())&&Number.isFinite(g.cash))
 assert.equal(new Set(g.line).size,11)
 assert.ok(g.line.every(id=>player(id).club===g.id))
 assert.equal(new Set(g.leaders).size,2)
 assert.ok(g.leaders.every(id=>player(id).club===g.id))
 assert.ok(g.skills.every(n=>n>=0&&n<=100))
 for(const c of clubs)assert.equal(players(c.id).length,playersCount(c.id))
}
createCoach('테스트','대한민국',24)
let loan=players(3)[0],base=wages(),old=loan.ovr
assert.equal(startLoan(loan,g.id,1,35,0),'')
near(wages(),base+loan.wage*.35/10000)
assert.ok(denyTransfer(loan))
g.line[10]=loan.id
g.plan[0]=4
quarter()
assert.equal(loan.club,3)
assert.ok(loan.ovr>old&&g.loanLog[0].apps>=4)
assert.equal(g.lastTraining[0],4)
verify()
let own=player(g.line[0])
base=wages()
assert.equal(startLoan(own,13,2,75,0),'')
near(wages(),base-own.wage*.75/10000)
assert.ok(!g.line.includes(own.id))
quarter();assert.equal(own.loan.left,1);quarter()
assert.equal(own.club,g.id);assert.ok(own.apps>0)
verify()
const opt=players(0)[1],fee=opt.value
assert.equal(startLoan(opt,g.id,2,20,fee),'')
const terms=contractAsk(opt)
base=g.cash
assert.equal(negotiate(opt,terms,true),'')
near(g.cash,base-fee-terms.fee)
assert.equal(opt.club,g.id);assert.ok(!opt.loan)
assert.equal(opt.contract.seller,0)
base=g.cash
assert.ok(negotiate(opt,{...terms,wage:1}))
near(g.cash,base)
assert.equal(negotiate(opt,{...contractAsk(opt),sell:15}),'')
base=g.cash
sale(opt,13,100)
near(g.cash,base+85)
const captain=g.leaders[0]
chooseLeader(g.leaders[1],0)
assert.equal(g.leaders[1],captain)
const steady=continuity()
g.tempo=2;g.width=2;g.mentality=4
assert.ok(continuity().familiar<steady.familiar)
const a=teamStats().atk
g.morale=0
assert.ok(teamStats().atk<a)
quarter();verify()
const exp=player(g.line[0]);exp.contract.end=g.year
finishYear();season()
assert.equal(exp.club,-1)
assert.equal(price(exp),0)
verify()
createCoach('군팀','대한민국',ARMY)
assert.ok(denyTransfer(players(1)[0]))
assert.ok(startLoan(players(2)[0],ARMY,2,30,0))
assert.ok(!canRelease(squad()[0]))
for(let i=0;i<8;i++){
 for(let q=0;q<4;q++){
  g.plan[q]=(i+q)%8;quarter()
  assert.ok(squad().every(p=>p.loan?.service));verify()
 }
 finishYear();season()
}
createCoach('장기','대한민국',8)
for(let i=0;i<8;i++){
 for(let q=0;q<4;q++){quarter();verify()}
 finishYear();season()
}
assert.equal(g.hist.length,8)
console.log('Loans, payroll, option, contracts, leadership, tactics, 16 seasons passed')
`,context)

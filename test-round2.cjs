const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ctx=vm.createContext({assert,console})
for(const file of ['rosters','engine','management','screens']){
 vm.runInContext(fs.readFileSync(__dirname+'/'+file+'.js','utf8'),ctx)
}
vm.runInContext(`
createCoach('감독','대한민국',24)
g.cash=1e6
const mockRounds=ids=>ids.map(winner=>[{a:g.id,b:0,winner}])
for(const [ids,label] of [[[24,24,0],'win'],[[null,0,null],'draw'],[[0,0,24],'loss'],[[24,0],'draw']]){
 assert.equal(quarterMood(mockRounds(ids)).mood,label)
}
const p=player(g.line[1])
p.hurt=2
assert.ok(!recommendedXI().includes(p.id))
p.hurt=0
p.energy=40
g.tempo=0
const low=selectionScore(p,p.pos)
g.tempo=2
assert.ok(low>selectionScore(p,p.pos))
p.energy=100
assert.ok(selectionScore(p,p.pos)>low)
g.kickers=[p.id,p.id,p.id]
for(let i=0;i<3;i++)assert.equal(taker(i,matchPlayers()).id,p.id)
p.hurt=1
assert.notEqual(taker(0,matchPlayers()).id,p.id)
p.hurt=0
p.contract.end=g.year
assert.ok(expiring().includes(p))
const offer=dealStatus(p)
assert.equal(negotiate(p,{...offer.terms,years:1,wage:offer.terms.wage*2}),'')
assert.equal(p.contract.end,g.year+1)
assert.ok(!expiring().includes(p)&&squad().includes(p))
assert.equal(dealStatus(p).label,'재계약 불가')
assert.ok(negotiate(p,offer.terms))
const targetPlayer=players(3)[0]
targetPlayer.ovr=g.ratings[g.id]-3
assert.equal(dealStatus(targetPlayer).label,'즉시 영입')
targetPlayer.ovr+=5
assert.equal(dealStatus(targetPlayer).label,'영입 협상')
g.cash=0
assert.equal(dealStatus(targetPlayer).label,'영입 불가')
quarter()
assert.equal(g.report.w+g.report.d+g.report.l,g.splits[0])
console.log('Quarter, recommendations, contract extension, transfer states and kickers passed')
`,ctx)

// Run with Node.js. The game itself needs only a browser.
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const context = vm.createContext({ assert, console })
for (const file of ['rosters.js','engine.js','management.js']) {
 vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),context)
}
vm.runInContext(`
for (const c of clubs){
 createCoach('감독','대한민국',c.id)
 assert.equal(new Set(g.line).size,11)
 assert.equal(g.seed,rank())
 for(const form of Object.keys(formations)){
  g.form=form; autoLine()
  assert.equal(layout().length,11)
  assert.ok(Number.isFinite(teamStats().atk))
 }
 const opening=g.cash
 for(let q=0;q<4;q++){
  quarter()
  assert.equal(g.played.length,sum(g.splits.slice(0,q+1)))
  assert.equal(g.q,q+1)
  for (const t of standings()){
   assert.equal(t.w+t.d+t.l,g.played.length)
   assert.equal(t.points,3*t.w+t.d)
  }
  assert.equal(sum(standings().map(t=>t.gf-t.ga)),0)
  assert.ok(g.rep>=0&&g.rep<=100&&g.trust>=0&&g.trust<=100)
 }
 assert.equal(g.played.length,lengths[c.l])
 if(c.l!==0&&c.l!==5){
  const fixtures=new Set(g.schedule.flat().map(([a,b])=>a+'-'+b))
  assert.equal(fixtures.size,teams(c.l).length*lengths[c.l]/2)
 }
 assert.ok(g.events.every(e=>e.history.length===4&&e.alive.length===1))
 assert.ok(Math.abs(g.earned-opening*.05*g.cups.length)<.001)
 assert.equal(rank()===1,g.cups.some(cup=>cup.name===leagues[c.l]))
 assert.equal(g.games,lengths[c.l])
 assert.ok(Number.isFinite(g.cash))
 if(c.id===teams(c.l)[0].id){
  finishYear();season()
  assert.equal(g.year,2027)
  assert.equal(g.q,0)
  assert.equal(g.hist.length,1)
  assert.equal(g.table[g.id].points,0)
 }
}
console.log(clubs.length+' clubs passed')
`,context)

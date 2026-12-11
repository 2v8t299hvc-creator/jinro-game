const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const fn=vm.runInNewContext(html.slice(html.indexOf('function q837PublicSeerSplit('),html.indexOf('function q837SeerProposalText('))+';q837PublicSeerSplit');
const players=[{id:1,claimed:'seer',alive:true},{id:2,claimed:'seer',alive:true},{id:3,claimed:null,alive:true}];
const black={day:2,seerId:1,targetId:3,black:true},white={day:2,seerId:2,targetId:3,black:false};
const flow={day:2,action:'seerCompare',targets:[1,2]};
const run=(rows,extra={},f=flow,broken=[],refs=null)=>fn({day:2,phase:'day',players,publicRecords:{seerResults:rows},...extra},f,broken,refs);
test('requires same-day opposite announced reports about the exact same living person',()=>{
 const a=run([black,white]);assert.equal(a.targetId,3);assert.equal(a.black.i,0);assert.equal(a.white.i,1);
 for(const patch of [{day:1},{day:3},{visibility:'private'},{targetId:99},{black:true},{seerId:1}])assert.equal(run([black,{...white,...patch}]),null);
 for(const ctx of [{phase:'night'},{winner:'fox'},{players:players.map(p=>p.id===3?{...p,alive:false}:p)},{players:players.map(p=>p.id===2?{...p,claimed:null}:p)}])assert.equal(run([black,white],ctx),null);
});
test('excludes broken or inconsistent seers, and never renders a record not bound to the current speech',()=>{
 assert.equal(run([black,white],{},flow,[1]),null);
 assert.equal(run([black,white,{...black,black:false}]),null);
 assert.equal(run([black,white],{},flow,[],new Set([0])),null);
 assert.equal(run([black,white],{},flow,[],new Set([0,1])).targetId,3);
 assert.equal(run([black,white],{},{...flow,action:'gray'}),null);
});

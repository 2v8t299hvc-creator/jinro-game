const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const h=fs.readFileSync('index.html','utf8');
const src=h.slice(h.indexOf('function q889FullGuardPool'),h.indexOf('function q4PolicySpeechCandidate'));
const {signature,changed}=vm.runInNewContext(src+';({signature:q889FullGuardPool,changed:q889ChangedGuardPool})',{q4PolicyOf:e=>e.flowPolicy});
const f=(id,targets,day=1)=>({day,key:'fixed-pool-key',domain:'guard',action:'guardSeer',selection:'pool',boardId:id,targets});
const board=(ids,day=1,brokenIds=[],livingIds=[1,2,3,4])=>({facts:{day,claims:ids.map(id=>({id,role:'seer'})),livingIds,brokenIds,get roles(){throw Error('private roles accessed')}}});
const old=f('ab',[1,2]),next=f('abc',[1,2,3]),same=f('abAgain',[2,1]),different=f('ac',[1,3]);
const event=(flow,id='first',opts={})=>({id,day:flow.day,phase:'day',visibility:'public',command:'propose',flowPolicy:flow,...opts});
const boards={ab:board([1,2]),abc:board([1,2,3]),abAgain:board([2,1]),ac:board([1,2,3],1,[2])};
test('heard public proposals may be updated after an addition or public breakdown',()=>{
 const first=event(old),hear=new Set([first.id]);
 assert.equal(changed(next,boards,[first],hear),first);
 assert.equal(changed(different,boards,[first],hear),first);
 assert.equal(changed(same,boards,[first],hear),null);
 assert.equal(changed(next,boards,[first],new Set()),null);
 assert.equal(changed(next,boards,[event(old,'first',{visibility:'private'})],hear),null);
 assert.equal(changed(next,boards,[event(old,'first',{replyTo:'earlier'})],hear),null);
});
test('no private subset, no duplicate, no return to an already voiced pool',()=>{
 const first=event(old),last=event(next,'later'),hear=new Set([first.id,last.id]);
 assert.equal(changed({...next,targets:[1,3]},boards,[first],hear),null);
 assert.equal(changed(next,{...boards,ab:board([1,2,3])},[first],hear),null);
 assert.equal(changed(next,boards,[first,last],hear),null);
 assert.equal(changed(same,boards,[first,last],hear),null);
 assert.equal(signature({...next,day:2},boards.abc.facts),null);
 assert.equal(signature(next,board([1,2,3],1,[],[1,2]).facts),null);
 assert.equal(signature({...next,selection:'person'},boards.abc.facts),null);
 assert.deepEqual(Array.from(signature(different,boards.ac.facts)),[1,3]);
});

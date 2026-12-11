const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const text=html.slice(html.indexOf('function prepareBlackMediumCoResponses('),html.indexOf('/* 個別CO確認。'));
function scene(options={}){
 const people=[{id:1,alive:true,role:'medium',mediumResults:[{day:2,target:9,black:options.trueBlack??true}]},
  {id:2,alive:true,role:'wolf',claimed:null,fakeClaimRole:'medium',fakeMediumResults:[{day:2,target:9,black:true}]},
  {id:3,alive:true,role:'madman',claimed:options.already?'medium':null,fakeClaimRole:'medium',fakeMediumResults:[{day:2,target:9,black:true}]},
  {id:4,alive:false,role:'fox',fakeClaimRole:'medium',fakeMediumResults:[{day:2,target:9,black:true}]}];
 const trace=[],seen=options.seen?[{mediumId:2,targetId:9,day:2,black:true}]:[];
 const snap={day:options.day??2,counts:options.counts??{medium:1,wolf:1}};
 const ctx={state:{publicRecords:{executions:options.opening?[]:[{day:1,playerId:9}],mediumResults:seen}},coSnapshot:()=>snap,living:()=>people.filter(p=>p.alive),
  roleLiving:role=>people.filter(p=>p.alive&&p.role===role&&!(options.counts?.medium===0&&role==='medium')),hostile:p=>p.role!=='medium',
  canOfferFakeRole:p=>!(options.declinedFull||[]).includes(p.id),
  q81FakeCoResponse:(p,role,board)=>{assert.equal(role,'medium');assert.equal(board,snap);trace.push(['entry',p.id]);return (options.accept??[2]).includes(p.id);},
  ensureFakeMediumResults:p=>trace.push(['prepare',p.id]),
  temporaryPlayerResultColor:()=>options.override??null,
  log:(msg)=>trace.push(['log',msg]),save:()=>trace.push(['save']),renderAll:()=>trace.push(['render']),
  recordRoleClaim:p=>trace.push(['claim',p.id]),reportTrueMedium:p=>trace.push(['true',p.id]),reportFakeMedium:p=>trace.push(['fake',p.id]),completeCoInstruction:()=>trace.push(['finish'])
 };
 return {...vm.runInNewContext(text+';({prepare:prepareBlackMediumCoResponses,run:blackMediumCO})',ctx),trace,people};
}
const ids=x=>Array.from(x,r=>r.id);
test('limited black medium calls use the same cached entry policy as ordinary CO',()=>{
 const a=scene();assert.deepEqual(ids(a.prepare().responders),[1,2]);assert.deepEqual(a.trace,[['entry',2],['prepare',2],['entry',3]]);
 const b=scene({declinedFull:[2],already:true});assert.deepEqual(ids(b.prepare().responders),[1,3]);assert.deepEqual(b.trace,[['prepare',3]]);
});
test('no fresh false medium enters an impossible or unopened village',()=>{
 for(const options of [{counts:{medium:0,wolf:1}},{opening:true,day:1}]){
  const a=scene(options);a.run();assert.equal(a.trace.length,3);assert.equal(a.trace[0][0],'log');
  assert.match(a.trace[0][1],/返答なしでも、黒判定がないとは限りません/);
 }
});
test('private black overridden by a public white is not offered, but a published black stays black',()=>{
 const a=scene({override:false});a.run();assert.deepEqual(a.trace.filter(e=>['claim','true','fake'].includes(e[0])),[['claim',1],['true',1]]);
 const b=scene({override:false,seen:true});assert.deepEqual(ids(b.prepare().responders),[1,2]);
 const c=scene({trueBlack:false});c.people[1].fakeMediumResults[0].day=3;assert.deepEqual(ids(c.prepare().responders),[]);
});

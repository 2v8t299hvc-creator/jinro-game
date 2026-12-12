const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const start=html.indexOf('function q843PublicRetractionProof('),end=html.indexOf('function q85Purpose(p,c){',start);
function scene(){
 const oldBlack={type:'reportedResult',visibility:'public',source:{collection:'seerResults',index:0,snapshot:{seerId:1,targetId:3,day:2,black:true}}};
 const old={id:'D7',speakerId:4,command:'propose',day:2,flow:{domain:'execution',proposalKind:'black',selection:'person',targets:[3],boardId:'x',publicGrounds:[oldBlack]}};
 const w={seerId:2,targetId:3,day:2,black:false};
 const context={day:2,phase:'day',players:[1,2,3,4].map(id=>({id,alive:true})),publicRecords:{seerResults:[oldBlack.source.snapshot,w]},deliberation:{boards:{x:{facts:{confirmed:[],records:{seer:[oldBlack.source]}}}}}};
 const map=new Map([[old.id,old]]), p={id:4,alive:true},facts={confirmed:new Map([[2,'seer']]),broken:new Map(),verdicts:new Map([[3,new Set([false])]])};
 const names={1:'占いA',2:'占いB',3:'候補C',4:'話者'};
 const scope={state:context,hostile:()=>false,q4PolicyOf:e=>e?.flow,
 publiclyKnownRoleFor:(id,proof)=>proof.get(id),discussionEvidenceValid:refs=>refs.every(r=>r.visibility==='public'&&(r.type==='publicBreakdown'||JSON.stringify(r.source.snapshot)===JSON.stringify(context.publicRecords.seerResults[r.source.index]))),
 readPublicDiscussionLog:()=>({publicReplies:map}),q842FreshBlackFacts:()=>facts,q4Name:(_,id)=>names[id]};
 const {proof,text}=vm.runInNewContext(html.slice(start,end)+';({proof:q843PublicRetractionProof,text:q843RetractionText})',scope);
 const pick=()=>proof(p,old,map,facts);
 return {old,oldBlack,w,context,p,map,facts,pick,text};
}
test('only a newer verified white justifies a same-day retraction of one’s own public proposal',()=>{
 assert.equal(scene().pick()?.targetId,3);
 for(const alter of [
  s=>s.map.delete('D7'),s=>s.old.speakerId=1,s=>s.old.day=1,
  s=>s.w.visibility='private',s=>s.w.day=3,s=>s.w.targetId=4,
  s=>s.facts.confirmed.clear(),s=>s.facts.broken.set(2,[]),
  s=>s.facts.verdicts.get(3).add(true),
  s=>{const f=s.context.deliberation.boards.x.facts;f.confirmed=[{id:2,role:'seer'}];f.records.seer.push({snapshot:s.w});},
  s=>s.map.set('D8',{id:'D8',day:2,speakerId:4,subjectId:3,variant:'changedBlack843'}),
  s=>s.context.players[2].alive=false,s=>s.oldBlack.visibility='private'
 ]){const s=scene();alter(s);assert.equal(s.pick(),null,String(alter));}
});
test('four characters retract the argument in different voices without naming a different execution target',()=>{
 const s=scene(),proof=s.pick().proof,c={topic:{details:{priorId:'D7'}},subjectId:3,evidence:[proof]};
 const messages=['kaede','momiji','melbon','wanunu_iii'].map(characterId=>s.text({...s.p,characterId},c));
 assert.equal(new Set(messages).size,4);
 for(const m of messages){assert.match(m,/占いB/);assert.match(m,/候補C/);assert.doesNotMatch(m,/占いA|村人|妖狐|LW|最後/);}
 assert.equal(s.text({...s.p,characterId:'kaede'},{...c,evidence:[]}), '');
});
test('a newly broken source retracts only the old argument, not the target’s alignment',()=>{
 const broken=s=>{s.context.deliberation.boards.x.facts.brokenIds=[];s.facts.verdicts.clear();s.facts.broken.set(1,['公開判定の食い違い']);};
 const s=scene();broken(s);const evidence=s.pick().proof;
 assert.equal(evidence.type,'publicBreakdown');
 assert.equal(evidence.snapshot.playerId,1);
 const c={topic:{details:{priorId:'D7'}},subjectId:3,evidence:[evidence]};
 const lines=['kaede','momiji','melbon','wanunu_iii'].map(characterId=>s.text({...s.p,characterId},c));
 assert.equal(new Set(lines).size,4);
 for(const line of lines){assert.match(line,/占いA.*候補C/);assert.doesNotMatch(line,/占いB|村人|妖狐|LW|最後|白/);}
 const forged={...evidence,snapshot:{...evidence.snapshot,reasons:['別の理由']}};
 assert.equal(s.text(s.p,{...c,evidence:[forged]}),'');
 for(const change of [
   t=>t.context.deliberation.boards.x.facts.brokenIds.push(1),
   t=>t.facts.broken.delete(1),t=>t.facts.broken.set(1,[]),
   t=>t.facts.verdicts.set(3,new Set([true])),
   t=>t.facts.verdicts.set(3,new Set([true,false])),
   t=>t.oldBlack.source.snapshot.day=3,t=>t.oldBlack.source.snapshot.visibility='private',
   t=>t.map.set('D8',{id:'D8',day:2,speakerId:4,subjectId:3,variant:'changedBlack843'})
 ]){const t=scene();broken(t);change(t);assert.equal(t.pick(),null,String(change));}
});
function assent(){
 const s=scene();
 s.old.command='agree';s.old.replyTo='D6';
 const source={...s.old, id:'D6',speakerId:1,command:'propose',replyTo:null,flow:{...s.old.flow,publicGrounds:[s.oldBlack]}};
 s.map.set(source.id,source);
 return {...s,source};
}
test('only public agreement with the same named black execution argument can be revised',()=>{
 assert.equal(assent().pick()?.targetId,3);
 for(const change of [
  s=>s.map.delete('D6'),s=>s.old.replyTo='other',s=>s.source.command='question',
  s=>s.source.speakerId=s.p.id,s=>s.source.day--,s=>s.source.flow.targets=[2],
  s=>s.source.flow.selection='group',s=>s.source.flow.proposalKind='grayEvidence',
  s=>s.source.flow.publicGrounds=[],s=>s.source.flow.publicGrounds=[{...s.oldBlack,visibility:'private'}],
  s=>s.facts.confirmed.clear(),s=>s.old.command='rebut',
  s=>s.map.set('D8',{day:2,speakerId:4,subjectId:3,variant:'changedBlack843'})
 ]){const s=assent();change(s);assert.equal(s.pick(),null,String(change));}
});
test('all nineteen characters acknowledge their assent and distinguish credibility from innocence',()=>{
 const ids=['kaede','momiji','melbon','milk','wanunu_iii','joshua','geode','albert','francois','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','naminami'];
 for(const broken of [false,true]){
  const s=assent();
  if(broken){s.context.deliberation.boards.x.facts.brokenIds=[];s.facts.verdicts.clear();s.facts.broken.set(1,['公開判定の食い違い']);}
  const proof=s.pick().proof,c={topic:{details:{priorId:'D7'}},subjectId:3,evidence:[proof]};
  const messages=ids.map(characterId=>s.text({...s.p,characterId},c));
  assert.equal(new Set(messages).size,19);
  for(const m of messages){assert.match(m,broken?/占いA/:/占いB/);assert.match(m,/候補C/);assert.match(m,/賛成|さんせい|賛同|同意|乗った|うなず|でいいって/);assert.doesNotMatch(m,/LW|最後|村人|妖狐|無実/);if(broken)assert.doesNotMatch(m,/白|しろ/);}
 }
});

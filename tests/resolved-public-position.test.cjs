const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const src=html.slice(html.indexOf('function grayCoreEvents('),html.indexOf('function grayQuestionUsed('));
const {gap,explained}=vm.runInNewContext(src+';({gap:grayQuestionGap,explained:q848LaterPublicExplanation})',{discussionProposition:e=>e.p});
const earlier={id:'D1',speakerId:1,subjectId:3,phase:'day',day:2,command:'suspect',p:{issue:'wolf',role:null,direction:'affirm'},evidence:[]};
const later={...earlier,id:'D2',command:'trust',p:{...earlier.p,direction:'deny'},evidence:[{type:'reportedResult',source:{snapshot:{seerId:2,targetId:3,black:false,day:2}}}]};
const context=(events,day=3)=>({day,discussion:{events}});
test('stop asking an obsolete question after the same speaker explains that issue publicly',()=>{
 assert.equal(gap(earlier,context([earlier])).kind,'missingReason');
 assert.equal(explained(earlier,context([earlier,later])),true);
 assert.equal(explained(earlier,context([earlier,{...later,command:'answer'}])),true);
 assert.equal(explained(earlier,context([earlier,{...later,p:earlier.p}])),true);
 // A previous saved question remains valid even when today's generator would omit it.
 assert.equal(gap(earlier,context([earlier,later],2)).sourceEventId,'D1');
});
test('private, unrelated, future, generated-only, or ungrounded lines do not suppress the question',()=>{
 for(const patch of [{visibility:'private'},{day:4},{day:1},{phase:'night'},{speakerId:2},{subjectId:4},{variant:'semanticSupplement'},
  {topic:{variant:'grayBehavior'}},{command:'hold'},{p:{...later.p,issue:'fox'}},{p:{...later.p,direction:'unknown'}},{evidence:[]},
  {evidence:[{type:'subjectiveIntuition'}]},{evidence:[{...later.evidence[0],source:{snapshot:{visibility:'private'}}}]}]){
  assert.equal(explained(earlier,context([earlier,{...later,...patch}])),false,JSON.stringify(patch));
 }
 assert.equal(explained(earlier,context([later,earlier])),false);
});

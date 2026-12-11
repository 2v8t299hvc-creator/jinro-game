const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const section=html.slice(html.indexOf('function q827OpenGrayObservation('),html.indexOf('const quality2EvidenceValid='));
const open=vm.runInNewContext(section+';q827OpenGrayObservation',{
 discussionProposition:e=>e.proposition,grayMaterialRoots:e=>e.roots||[],graySpecificReason:e=>Array.isArray(e.roots)&&e.roots.length>0
});
const e=(id,changes={})=>({id,day:2,phase:'day',visibility:'public',speakerId:2,subjectId:3,command:'suspect',proposition:{issue:'wolf',role:null,direction:'affirm'},...changes});
const before=e(1,{command:'trust',proposition:{issue:'wolf',role:null,direction:'deny'},roots:['old']});
const reversal=e(2);
const later=e(3,{day:3,command:'answer',roots:['new']});
const row={kind:'unexplainedChange',actorId:2,targetId:3,sourceEventIds:[1,2]};
const run=(events,known=new Set([1,2,3]),r=row)=>open(r,events,known,{day:3});
test('an actual new public explanation retires the old gray reason without changing the history',()=>{
 assert.equal(run([before,reversal]),true);
 assert.equal(run([before,reversal,later]),false);
 assert.equal(run([before,reversal,later],new Set([1,2])),true);
 assert.equal(run([before,later,reversal]),true);
});
test('do not dismiss an unresolved switch because of a private, different, repeated or future explanation',()=>{
 for(const patch of [{visibility:'private'},{phase:'night'},{day:4},{speakerId:8},{subjectId:5},{roots:['old']},{roots:[]},{command:'question'},
  {proposition:{...later.proposition,issue:'fox'}},{proposition:{...later.proposition,direction:'deny'}}]){
   assert.equal(run([before,reversal,{...later,...patch}]),true,JSON.stringify(patch));
 }
});
test('new named execution proposals accept only visible known observation sources',()=>{
 assert.equal(run([{...before,visibility:'private'},reversal]),false);
 assert.equal(run([before,reversal],new Set([2])),false);
 assert.equal(run([before,reversal],new Set([1,2]),{...row,kind:'repeatedDeferral'}),true);
 assert.match(html,/q827OpenGrayObservation\(r,events,known,state\)/);
 const body=html.slice(html.indexOf('function q89ExecutionReason('),html.indexOf('const q8PreviousFlow='));
 const reason=vm.runInNewContext(body+';q89ExecutionReason',{byId:id=>({2:'候補',3:'相手'})[id]});
 const say=r=>reason({id:5},{selection:'person',targets:[2],proposalKind:'grayEvidence',publicGrounds:[{type:'publicBehaviorObservation',visibility:'public',snapshot:r}]},id=>({2:'候補',3:'相手'})[id]);
 assert.match(say(row),/候補を処刑候補.*相手への意見/);
 assert.match(say({...row,targetId:99}),/前の意見/);
});

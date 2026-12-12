const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const section=html.slice(html.indexOf('function q827OpenGrayObservation('),html.indexOf('const quality2EvidenceValid='));
const open=vm.runInNewContext(section+';q827OpenGrayObservation',{
 q858PublicGrayEvents:events=>events.map(e=>e.privateReason?{...e,roots:[]}:e),
 discussionQuestionRequest:e=>e.questionRequest,topicMatchesStoredGrayQuestion:(e,q)=>e.proposition.issue===q.issue&&e.proposition.role===q.role,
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
 assert.equal(run([before,reversal],new Set([1,2]),{...row,kind:'repeatedDeferral'}),false);
 assert.match(html,/q827OpenGrayObservation\(r,events,known,state\)/);
 const body=html.slice(html.indexOf('function q89ExecutionReason('),html.indexOf('const q8PreviousFlow='));
 const reason=vm.runInNewContext(body+';q89ExecutionReason',{byId:id=>({2:'候補',3:'相手'})[id]});
 const say=r=>reason({id:5},{selection:'person',targets:[2],proposalKind:'grayEvidence',publicGrounds:[{type:'publicBehaviorObservation',visibility:'public',snapshot:r}]},id=>({2:'候補',3:'相手'})[id]);
 assert.match(say(row),/候補を処刑候補.*相手への意見/);
 assert.match(say({...row,targetId:99}),/前の意見/);
});

const ask=(id,subjectId)=>e(id,{speakerId:5,command:'question',subjectId,questionRequest:{kind:'reason',respondentId:2,subjectId,issue:'wolf',role:null}});
const hold=(id,q)=>e(id,{command:'hold',subjectId:q.subjectId,replyTo:q.id});
const answer=(id,q,patch={})=>e(id,{command:'answer',day:3,subjectId:q.subjectId,replyTo:q.id,roots:['new'],...patch});
const a=ask(11,3),b=ask(13,4),c=ask(15,5);
const ha=hold(12,a),hb=hold(14,b),hc=hold(16,c);
const openHolds=(events,holds,known=new Set(events.map(e=>e.id)))=>run(events,known,{kind:'repeatedDeferral',actorId:2,sourceEventIds:holds.map(e=>e.id)});
test('two distinct questions warrant asking for an explanation, but one repeated hold does not',()=>{
 const ha2=hold(17,a);
 assert.equal(openHolds([a,ha,b,hb],[ha,hb]),true);
 assert.equal(openHolds([a,ha,ha2],[ha,ha2]),false);
 assert.equal(openHolds([{...a,visibility:'private'},ha,b,hb],[ha,hb]),false);
 assert.equal(openHolds([a,ha,b,hb],[ha,hb],new Set([12,13,14])),false);
});
test('a later concrete answer retires only its own known public question',()=>{
 const reply=answer(18,b);
 assert.equal(openHolds([a,ha,b,hb,reply],[ha,hb]),false);
 assert.equal(openHolds([a,ha,b,hb,reply,c,hc],[ha,hb,hc]),true);
 assert.equal(openHolds([a,ha,b,hb,reply],[ha,hb],new Set([11,12,13,14])),true);
 for(const patch of [{visibility:'private'},{day:4},{speakerId:9},{replyTo:99},{subjectId:9},{roots:[]},{proposition:{...reply.proposition,issue:'fox'}}]){
  assert.equal(openHolds([a,ha,b,hb,{...reply,...patch}],[ha,hb]),true,JSON.stringify(patch));
 }
});

test('the same verified concern has character-specific phrasing and never turns into a role claim',()=>{
 const body=html.slice(html.indexOf('function q89ExecutionReason('),html.indexOf('const q8PreviousFlow='));
 const reason=vm.runInNewContext(body+';q89ExecutionReason',{byId:id=>({2:'候補',3:'相手'})[id]});
 for(const entry of [row,{...row,kind:'repeatedDeferral'}]){
  const ask={selection:'person',targets:[2],proposalKind:'grayEvidence',publicGrounds:[{type:'publicBehaviorObservation',visibility:'public',snapshot:entry}]};
  const lines=['kaede','momiji','melbon','wanunu_iii'].map(characterId=>reason({id:5,characterId},ask,id=>({2:'候補',3:'相手'})[id]));
  assert.equal(new Set(lines).size,4);
  assert.match(lines[0],/^……候補/);assert.match(lines[1],/^俺は候補/);assert.match(lines[2],/うかがいませんか/);assert.match(lines[3],/^ぼくは、候補/);
  for(const line of lines){assert.match(line,/候補/);assert.doesNotMatch(line,/確定|人狼|妖狐|LW/);}
  if(entry.kind==='unexplainedChange')for(const line of lines)assert.match(line,/相手への/);
  else for(const line of lines)assert.doesNotMatch(line,/相手への/);
  const hidden={...ask,publicGrounds:ask.publicGrounds.map(x=>({...x,visibility:'private'}))};
  assert.doesNotMatch(reason({id:5,characterId:'kaede'},hidden,id=>id===2?'候補':id===3?(()=>{throw Error('private names mentioned')})():'')||'',/相手への/);
 }
});

const reviewSection=html.slice(html.indexOf('function q858PublicGrayEvents('),html.indexOf('function q843PublicRetractionProof('));
function ground(row){return {type:'publicBehaviorObservation',visibility:'public',snapshot:row};}
function grayFlow(rows=[row]){return {domain:'execution',action:'gray',selection:'person',targets:[2],proposalKind:'grayEvidence',publicGrounds:rows.map(ground)}}
function verdict(events,flow=grayFlow(),{command='agree',hostile=false,known=events.map(e=>e.id)}={}){
 const check=vm.runInNewContext(reviewSection+';q812EndorsementAllowed',{
  q4PolicyOf:e=>e.flow,hostile:p=>p.hostile,state:{day:3},grayCoreEvents:()=>events,grayKnownEventIds:()=>new Set(known),
  buildPublicExecutionEvaluation:()=>({keep:null}),q812ExecutionFlowAllowed:()=>true,
  q827OpenGrayObservation:open,
 });
 return check({hostile},{command,flow});
}
test('village endorsements are blocked only when their known public gray grounds have actually expired',()=>{
 const events=[before,reversal,later];const snapshot=JSON.stringify(events);
 assert.equal(verdict(events),false);
 assert.equal(verdict([before,reversal]),true);
 assert.equal(verdict(events,undefined,{known:[1,2]}),true);
 assert.equal(verdict([before,reversal,{...later,visibility:'private'}]),true);
 assert.equal(verdict(events,undefined,{command:'question'}),true);
 assert.equal(verdict(events,undefined,{command:'rebut'}),true);
 assert.equal(verdict(events,undefined,{hostile:true}),true);
 assert.equal(JSON.stringify(events),snapshot);
});
test('not every independent gray ground disappears when one concern is answered',()=>{
 const events=[before,reversal,a,ha,b,hb,later];
 const holds={kind:'repeatedDeferral',actorId:2,sourceEventIds:[12,14]};
 assert.equal(verdict(events,grayFlow([row,holds])),true);
 assert.equal(verdict([...events,answer(18,b)],grayFlow([row,holds])),false);
 assert.equal(verdict([...events,answer(18,b,{day:4})],grayFlow([row,holds])),true);
});
test('all 19 gray proposal voices differ for both reasons and either way ask before judging',()=>{
 const section=html.slice(html.indexOf('function q89ExecutionReason('),html.indexOf('const q8PreviousFlow='));
 const call=vm.runInNewContext(section+';q89ExecutionReason',{byId:id=>({2:'候補',3:'相手'})[id]});
 const ids='joshua geode albert momiji kaede francois melbon milk max cortes zaemon yamato henry dominic pattino makimura rixis wanunu_iii naminami'.split(' ');
 for(const r of [row,{...row,kind:'repeatedDeferral',targetId:null}]){
  const lines=ids.map(characterId=>call({id:9,characterId},grayFlow([r]),id=>({2:'候補',3:'相手'})[id]));
  assert.equal(new Set(lines).size,19);
  for(const line of lines){assert.match(line,/候補/);assert.doesNotMatch(line,/確定|人狼|妖狐|LW/);}
 }
});

test('new gray suspicion or support needs a currently open public reason; disagreement and questions remain valid',()=>{
 const parts=html.slice(html.indexOf('function q858PublicGrayEvents('),html.indexOf('function q857GrayGroundAllowed('));
 const can=vm.runInNewContext(parts+';q858LiveGraySpeech',{q827OpenGrayObservation:open});
 const base={command:'suspect',subjectId:2,topic:{variant:'grayBehavior'},evidence:[ground(row)]};
 const go=(c,ev,ids=ev.map(x=>x.id))=>can(c,ev,new Set(ids),{day:3});
 assert.equal(go(base,[before,reversal]),true);
 assert.equal(go(base,[before,reversal,later]),false);
 assert.equal(go({...base,command:'agree'},[before,reversal,later]),false);
 assert.equal(go({...base,command:'rebut'},[before,reversal,later]),true);
 assert.equal(go({...base,command:'question'},[before,reversal,later]),true);
 assert.equal(go({...base,topic:{variant:'other'}},[before,reversal,later]),true);
 assert.equal(go(base,[before,reversal,{...later,visibility:'private'}]),true);
 assert.equal(go(base,[before,reversal,later],[1,2]),true);
 assert.match(html,/if\(gray&&!q858LiveGraySpeech\(c,grayCoreEvents\(\),grayKnownEventIds\(p\),state\)\)return null/);
});

test('agreement clarifies only the common part of the current public gray proposal in 19 different voices',()=>{
 const section=html.slice(html.indexOf('function q859GrayAssent('),html.indexOf('const q84PreviousText='));
 const say=vm.runInNewContext(section+';q859GrayAssent',{q4PolicyOf:e=>e.flow});
 const pool={domain:'execution',action:'gray',selection:'pool',targets:[8,9]};
 const named={...pool,selection:'person',proposalKind:'grayEvidence',targets:[8]};
 const source={id:'q',day:2,phase:'day',command:'propose',speakerId:4,visibility:'public',flow:pool};
 const c={command:'agree',recipientId:4,replyTo:'q',evidence:[{eventId:'q',type:'discussionStatement',visibility:'public'}]};
 const ids='joshua geode albert momiji kaede francois melbon milk max cortes zaemon yamato henry dominic pattino makimura rixis wanunu_iii naminami'.split(' ');
 const lines=flow=>ids.map(characterId=>say({id:2,characterId},c,flow,{...source,flow},2,id=>({8:'ユキ',9:'ナギ'})[id]));
 for(const x of [lines(pool),lines(named)]){assert.equal(new Set(x).size,19);for(const l of x)assert.doesNotMatch(l,/確定|人狼|妖狐|LW|ナギ/);}
 for(const l of lines(pool)){assert.match(l,/グレー/);assert.doesNotMatch(l,/ユキ/);}
 for(const l of lines(named))assert.match(l,/ユキ/);
 for(const patch of [{visibility:'private'},{day:3},{day:1},{phase:'night'},{speakerId:3},{command:'suspect'},{flow:named}]){
  assert.equal(say({id:2},c,pool,{...source,...patch},2,()=>{throw Error('no private identity lookup')}),'');
 }
 assert.equal(say({id:2},{...c,evidence:[]},pool,source,2,()=>''),'');
 assert.equal(say({id:2},c,named,{...source,flow:{...named,targets:[9]}},2,()=>''),'');
 assert.equal(say({id:2},c,{...named,proposalKind:'black'},{...source,flow:named},2,()=>''),'');
});

test('two distinct questioners asking the same public issue do not create two deferrals',()=>{
 const other={...ask(21,3),speakerId:6,questionRequest:{...a.questionRequest,direction:'deny'}};
 const hOther=hold(22,other),holds={kind:'repeatedDeferral',actorId:2,sourceEventIds:[ha.id,hOther.id]};
 assert.equal(openHolds([a,ha,other,hOther],[ha,hOther]),false);
 assert.equal(verdict([a,ha,other,hOther],grayFlow([holds])),false,'do not renew a legacy proposal');
 assert.equal(verdict([a,ha,other,hOther],grayFlow([holds]),{command:'rebut'}),true);
 assert.equal(verdict([a,ha,other,hOther],grayFlow([holds]),{command:'question'}),true);
 assert.equal(verdict([a,ha,other,hOther],grayFlow([holds]),{known:[a.id,ha.id]}),true,'unknown historical basis is not a newly verified contradiction');
 const distinct={...other,questionRequest:{...other.questionRequest,issue:'fox'}};
 assert.equal(openHolds([a,ha,distinct,hOther],[ha,hOther]),true);
 assert.equal(verdict([a,ha,distinct,hOther],grayFlow([holds])),true);
 assert.equal(openHolds([a,ha,other,hOther,b,hb],[ha,hOther,hb]),true);
});
test('same target with different claimed role is distinct; a duplicate never hides a third separate question',()=>{
 const q=(question,role)=>({...question,subjectId:3,questionRequest:{...question.questionRequest,subjectId:3,issue:'roleTrust',role}});
 const first=q(a,'seer'),repeat=q(b,'seer'),another=q(c,'medium');
 const f=hold(ha.id,first),r=hold(hb.id,repeat),z=hold(hc.id,another);
 assert.equal(openHolds([first,f,repeat,r],[f,r]),false);
 assert.equal(openHolds([first,f,repeat,r,another,z],[f,r,z]),true);
 assert.equal(openHolds([first,f,repeat,r,another,z,answer(30,another,{proposition:{issue:'roleTrust',role:'medium'}})],[f,r,z]),false);
});

test('a public answer to another asker of the same statement resolves the shared deferral and only that deferral',()=>{
 const scoped={...a,questionRequest:{...a.questionRequest,aboutStatementId:101,direction:'affirm'}};
 const duplicate={...scoped,id:40,speakerId:6,questionRequest:{...scoped.questionRequest,questionerId:6}};
 const same=answer(41,duplicate);
 const ev=[scoped,ha,b,hb,duplicate,same];
 const x={kind:'repeatedDeferral',actorId:2,sourceEventIds:[ha.id,hb.id]};
 assert.equal(openHolds(ev,[ha,hb]),false);
 assert.equal(verdict(ev,grayFlow([x])),false);
 assert.equal(openHolds([...ev,c,hc],[ha,hb,hc]),true,'two separate concerns remain');
 for(const field of ['aboutStatementId','respondentId','subjectId','issue','role','direction','kind']){
  const changed={...duplicate,questionRequest:{...duplicate.questionRequest,[field]:'unmatched'}};
  assert.equal(openHolds([scoped,ha,b,hb,changed,same],[ha,hb]),true,field);
 }
 for(const [question,reply] of [[{...duplicate,visibility:'private'},same],[duplicate,{...same,visibility:'private'}],[duplicate,{...same,roots:[]}],[duplicate,{...same,privateReason:true}]]){
  assert.equal(openHolds([scoped,ha,b,hb,question,reply],[ha,hb]),true);
 }
 assert.equal(openHolds(ev,[ha,hb],new Set(ev.map(e=>e.id).filter(id=>id!==duplicate.id))),true);
 assert.equal(openHolds([scoped,ha,b,hb,same,duplicate],[ha,hb]),true);
 assert.equal(openHolds([scoped,ha,b,hb,duplicate], [ha,hb]),true);
});

test('an explicit public answer can withdraw the unexplained reversal without erasing the history',()=>{
 const q=e(15,{speakerId:5,command:'question',replyTo:2,questionRequest:{kind:'reason',aboutStatementId:2,respondentId:2,subjectId:3,issue:'wolf',role:null}});
 const answer={...later,originEventId:2,replyTo:15,proposition:{...later.proposition,direction:'deny'}};
 const events=[before,reversal,q,answer], known=new Set(events.map(x=>x.id));
 const saved=JSON.stringify(events);
 assert.equal(run(events,known),false);
 assert.equal(JSON.stringify(events),saved);
 for(const patch of [{originEventId:1},{replyTo:1},{privateReason:true},{roots:['old']},{visibility:'private'}])
  assert.equal(run([before,reversal,q,{...answer,...patch}],known),true);
 for(const patch of [{visibility:'private'},{questionRequest:{...q.questionRequest,aboutStatementId:1}},
  {questionRequest:{...q.questionRequest,issue:'fox'}}])assert.equal(run([before,reversal,{...q,...patch},answer],known),true);
 assert.equal(run(events,new Set([1,2,3])),true);
});

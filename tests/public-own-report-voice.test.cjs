const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const h=fs.readFileSync('index.html','utf8');
const f=h.slice(h.indexOf('function q899ReasonRecord('),h.indexOf('// An intuition is a provisional'));
function setup(){
 const row={targetId:4,seerId:2,black:false,day:1,order:2},state={phase:'day',day:2,players:[{id:2,claimed:'seer',get role(){throw Error('private role')}}],publicRecords:{seerResults:[row]}};
 const evidence=[{type:'reportedResult',visibility:'public',source:{collection:'seerResults',index:0,snapshot:{...row}}}];
 const o={q84Evidence:c=>c.evidence,q894OpinionReport:()=>null,q84Young:p=>p.characterId!=='momiji',state,morningName:(p,i)=>i===p.id?'ぼく':i===4?'ジオード':'別人',conversationReason:()=>null};
 const {reason,pick}=vm.runInNewContext(f+';({reason:q84Reason,pick:q899ReasonRecord})',o);
 return {row,state,evidence,read:(id='wanunu_iii')=>reason({id:2,characterId:id},{subjectId:4,evidence}),pick:()=>pick(evidence,4,state)};
}
test('young seer claimants quote their own announced result in first person regardless of secret role',()=>{
 const s=setup();assert.equal(s.pick(),s.row);
 for(const id of ['milk','wanunu_iii','momiji']){
  const line=s.read(id);assert.match(line,/ジオード/);assert.match(line,/しろ|白/);assert.doesNotMatch(line,/言ってた|本物|確定/);
 }
});
test('the explicit result wording cannot cite unpublished, stale, wrong-target or future information',()=>{
 for(const mutate of [
  s=>s.evidence[0].visibility='private',s=>s.evidence[0].source.visibility='private',s=>s.evidence[0].source.snapshot.visibility='private',
  s=>s.row.visibility='private',s=>s.evidence[0].source.snapshot.black=true,
  s=>{s.row.targetId=3;s.evidence[0].source.snapshot.targetId=3;},
  s=>{s.row.day=3;s.evidence[0].source.snapshot.day=3;},
  s=>s.state.players[0].claimed=null,s=>s.state.phase='night'
 ]){const s=setup();mutate(s);assert.equal(s.read(),null);assert.equal(s.pick(),null);}
});

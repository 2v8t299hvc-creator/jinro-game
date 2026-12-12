const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const start=html.indexOf('function q869DisputedSeerTargets('),end=html.indexOf('// 襲撃の評価',start);
const code=html.slice(start,end),people=Array.from({length:8},(_,i)=>({id:i+1,alive:true,...(i<2?{claimed:'seer'}:{})}));
const row=(speakerId,direction,subjectId=5,extra={})=>({speakerId,direction,subjectId,phase:'day',day:2,
 command:direction==='affirm'?'suspect':'trust',evidence:[{type:'publicBehaviorObservation',visibility:'public'}],...extra});
function qa(events,config={}){
 const state={day:2,discussion:{events},publicRecords:{seerResults:[]}};
 const logs=()=>({publicReplies:new Map(events.map((e,i)=>[i,e]))});
 const p=config.people||people,context={people:p,confirmed:new Map(),broken:new Map(),seerRows:[]};
 const select=vm.runInNewContext(code+';autoSeerTarget',{state,living:()=>p.filter(x=>x.alive),
  roleTrustPublicContext:()=>context,q851SplitDivinationTargets:()=>config.split||[],preferredSeerTargets:(_p,l)=>l.filter(x=>(config.pool||[4,5,6]).includes(x.id)),getPublicConfirmations:()=>new Map(),
  randomChoice:a=>a[0],readPublicDiscussionLog:logs,discussionProposition:e=>({issue:e.issue||'wolf',subjectId:e.subjectId,direction:e.direction}),
  discussionEvidenceValid:a=>!a.some(e=>e.bad)});
 return (seer=people[0],results=[])=>select(seer,results)?.id;
}
test('the public disagreement breaks an otherwise equal-night choice, but never outranks a published split',()=>{
 const args=[row(7,'affirm'),row(8,'deny')];
 assert.equal(qa(args)(),5);assert.equal(qa([])(),4);
 const more=people.map(x=>x.id===3?{...x,claimed:'seer'}:x);
 assert.equal(qa(args,{split:[6],people:more})(),6);
 assert.equal(qa(args)({...people[0],isSelf:true}),4);
 assert.equal(qa(args)(people[0],[{target:5,black:false}]),4);
 assert.equal(qa(args,{pool:[4,6]})(),4);
});
test('private, stale, self-defense, vague, unsupported, same-speaker or outdated stances cannot redirect divination',()=>{
 const first=row(7,'affirm');
 for(const other of [row(8,'deny',5,{visibility:'private'}),row(8,'deny',5,{phase:'night'}),row(8,'deny',5,{day:1}),row(8,'deny',5,{day:3}),
  row(5,'deny'),row(1,'deny'),row(7,'deny'),row(8,'deny',6),row(8,'deny',5,{issue:'fox'}),row(8,'deny',5,{evidence:[]}),
  row(8,'deny',5,{evidence:[{visibility:'public',type:'subjectiveIntuition'}]}),row(8,'deny',5,{evidence:[{visibility:'public',type:'reportedResult',bad:true}]})]){
  assert.equal(qa([first,other])(),4);
 }
 assert.equal(qa([first,row(8,'deny'),row(7,'deny')])(),4);
 assert.equal(qa([first,row(8,'deny')],{people:people.map(x=>x.id===8?{...x,alive:false}:x)})(),4);
});

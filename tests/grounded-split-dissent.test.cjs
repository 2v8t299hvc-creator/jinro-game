const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),slice=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const can=vm.runInNewContext(slice('function q867ContestedBlack(','// Rank live public details')+slice('function q900GroundedSplitDissent(','function q4EvaluationRows(')+';q900GroundedSplitDissent',{publiclyKnownRoleFor:(id,m)=>m.get(id)});
function board(white=false){
 const players=Array.from({length:6},(_,i)=>({id:i+1,alive:true,claimed:i<2?'seer':null,get role(){throw Error('secret role')}}));
 const row=(seerId,black,index)=>{const record={seerId,targetId:3,day:1,black};return {record,source:{collection:'seerResults',index,snapshot:{...record}}};};
 const b=row(1,true,0),w=row(2,false,1),source=structuredClone(white?w.source:b.source);
 const evidence={type:'reportedResult',visibility:'public',source},actor={id:5};
 const context={confirmed:new Map(),broken:new Map(),people:players,seerRows:[b,w]},ratings={1:{score:61},2:{score:58}};
 const pub={context,roles:{roles:{seer:ratings}}};
 const event={speakerId:4,phase:'day',day:2,evidence:[evidence]},claim={issue:'wolf',direction:white?'deny':'affirm',subjectId:3};
 return {b,w,context,ratings,source,evidence,actor,event,claim,read:(day=2)=>can(actor,event,claim,pub,day)};
}
test('respect a real cited public black or white when both similarly credible seer claims remain live',()=>{
 assert(board().read());assert(board(true).read());assert(board().read(3));
});
test('a hidden, future, stale or mismatched case cannot damp a disagreement',()=>{
 for(const change of [x=>x.event.visibility='private',x=>x.event.phase='night',x=>x.event.day=0,x=>x.event.day=3,x=>x.source.visibility='private',
  x=>x.evidence.visibility='private',x=>x.source.snapshot.visibility='private',x=>x.b.record.visibility='private',x=>x.w.source.visibility='private',
  x=>x.source.index=8,x=>x.source.snapshot.targetId=4,x=>x.claim.subjectId=6,x=>x.claim.issue='fox',
  x=>x.event.speakerId=3,x=>x.w.record.day=3,x=>x.w.source.snapshot.black=true,x=>x.event.evidence=[]]){
  const x=board();change(x);assert(!x.read(),String(change));
 }
});
test('preserve a public contradiction or genuinely stronger public evidence',()=>{
 for(const change of [x=>x.context.confirmed.set(1,'seer'),x=>x.context.broken.set(1,['proof']),x=>x.ratings[2].score=51,
  x=>x.ratings[2].status='false',x=>x.context.people[1].alive=false,
  x=>x.context.seerRows.push({record:{...x.w.record,black:true},source:{...x.w.source,index:2,snapshot:{...x.w.record,black:true}}})]){
  const x=board();change(x);assert(!x.read(),String(change));
 }
 const own=board();own.actor.id=1;assert(!own.read());
});

const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const fn=vm.runInNewContext(html.slice(html.indexOf('function q871AllowsQuestion'),html.indexOf('function q871CurrentQuestionAllowed'))+';q871AllowsQuestion');
function scene(){
 const p={id:1},c={command:'question',variant:'positionQuestion',recipientId:2,subjectId:2,replyTo:null};
 const e={id:'D1',command:'question',variant:'positionQuestion',day:2,phase:'day',speakerId:2,recipientId:1,subjectId:1,replyTo:null};
 const q={eventId:'D1',day:2,recipientId:1,status:'open'},s={day:2,discussion:{questions:[q]}};
 const logs=new Map([[e.id,e]]);
 return {p,c,e,q,s,logs,check:()=>fn(p,c,s,id=>logs.get(id))};
}
test('respond first instead of asking the same person the same open-ended question',()=>{
 const s=scene();assert.equal(s.check(),false);s.s.day=3;assert.equal(s.check(),false);
 s.q.status='answered';assert.equal(s.check(),true);
 for(const status of ['held','expired','refused']){s.q.status=status;assert.equal(s.check(),true);}
});
test('unrelated, scoped, expired, private and absent questions do not block a new one or an answer',()=>{
 for(const edit of [s=>s.c.recipientId=3,s=>s.c.command='answer',s=>s.c.command='hold',s=>s.c.replyTo='D2',
  s=>s.c.topicForReason={details:{requestedRole85:'seer'}},s=>s.e.topicForReason={details:{requestedRole85:'medium'}},
  s=>s.e.visibility='private',s=>s.s.day=4,s=>s.s.day=1,s=>s.e.phase='night',s=>s.e.recipientId=3,
  s=>s.e.subjectId=4,s=>s.logs.clear(),s=>s.e.day=3,s=>s.e.replyTo='D2']){
  const s=scene();edit(s);assert.equal(s.check(),true,String(edit));
 }
});

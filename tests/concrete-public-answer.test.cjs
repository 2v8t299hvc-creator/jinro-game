const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const code=html.slice(html.indexOf('function q865AnswerGround('),html.indexOf('function q84AssessmentText('));
function scenario(open=false){
 const req={respondentId:2,subjectId:open?2:3,issue:open?'reason':'wolf',kind:open?'currentView':'reason'};
 const q={id:'D1',command:'question',phase:'day',day:2,speakerId:1,recipientId:2};
 const a={id:'D2',replyTo:'D1',command:'answer',phase:'day',day:2,speakerId:2,recipientId:1,subjectId:req.subjectId,grounded:true};
 const row={visibility:'public',kind:open?'openViewAnswer':'responsiveAnswer',actorId:2,targetId:3,day:2,sourceEventIds:['D1','D2']};
 const pub=new Map([[q.id,q],[a.id,a]]),d={kind:'appropriateAnswer',direction:'affirm',scope:'record',sourceEventIds:['D1','D2'],actorId:2,subjectId:3};
 const label=id=>({1:'質問者',2:'回答者',3:'リンク先'})[id];
 const {ground,voice}=vm.runInNewContext(code+';({ground:q865AnswerGround,voice:q865AnswerVoice})',{graySpecificReason:e=>e.grounded,q858PublicGrayEvents:e=>e});
 return {q,a,row,req,pub,d,voice,next:()=>ground(d,2,pub,[row],()=>req,label)};
}
test('the exact public question and responsive public answer name the shared issue without certifying alignment',()=>{
 for(const open of [false,true]){
  const s=scenario(open),g=s.next();
  assert.equal(g.actor,'回答者');assert.equal(g.asker,'質問者');assert.equal(g.label,open?'リンク先を挙げた理由':'リンク先を狼と見るかどうか');
  const ids=['kaede','momiji','melbon','milk','wanunu_iii','joshua','geode','albert','francois','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','naminami'];
  const lines=ids.map(characterId=>s.voice({characterId},g));assert.equal(new Set(lines).size,19);
  for(const text of lines){for(const part of [g.actor,g.asker,g.label])assert(text.includes(part));assert.doesNotMatch(text,/LW|最後の狼|真確定|村確定/);}
 }
});
test('no assurance for wrong links, missing grounds, private rows, future speech, or another issue',()=>{
 for(const change of [s=>s.pub.delete('D1'),s=>s.pub.delete('D2'),s=>s.q.visibility='private',s=>s.a.visibility='private',
  s=>s.a.replyTo='D8',s=>s.a.day=3,s=>s.a.phase='night',s=>s.a.grounded=false,s=>s.a.recipientId=3,s=>s.q.recipientId=3,s=>s.a.subjectId=9,
  s=>s.row.sourceEventIds=['D1','D3'],s=>s.row.kind='openViewAnswer',s=>s.row.visibility='private',s=>s.d.scope='withheld',
  s=>s.req.respondentId=4,s=>s.req.kind='currentView',s=>s.d.actorId=1]){
  const s=scenario();change(s);assert.equal(s.next(),null,String(change));
 }
});

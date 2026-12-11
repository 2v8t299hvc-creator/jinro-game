const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('index.html','utf8');
const start=src.indexOf('function q850LiveSelfDefense('),end=src.indexOf('function q84Plan(',start);
const {live,text}=vm.runInNewContext(src.slice(start,end)+';({live:q850LiveSelfDefense,text:q850DefenseText})',{
 morningName:()=> 'ハル',
 hasPrivateSpeechData:x=>JSON.stringify(x).includes('"visibility":"private"'),
 discussionProposition:x=>x.p
});
const make=(issue='wolf',direction='affirm',extras={})=>({id:'D1',speakerId:2,subjectId:3,day:2,phase:'day',command:'suspect',p:{issue,direction,role:null},...extras});
function scene(rows){
 const p={id:3},context={day:2,players:[{id:2,alive:true},p],discussion:{events:rows}},publicRows=new Map(rows.map(r=>[r.id,r]));
 const c={replyTo:'D1',recipientId:2};
 return {p,c,context,publicRows,check:()=>live(p,c,context,publicRows)};
}
test('defends only against current logged public statements about self, not secret or future accusations',()=>{
 assert.equal(scene([make()]).check(),'wolf');
 for(const x of [{day:3},{day:0},{speakerId:4},{subjectId:4},{visibility:'private'},{evidence:[{source:{snapshot:{visibility:'private'}}}]}]){
  assert.equal(scene([make('wolf','affirm',x)]).check(),null);
 }
 const s=scene([make()]);s.publicRows.clear();assert.equal(s.check(),null);
});
test('later public reversal cancels defense only about the same person and issue; raised again restores',()=>{
 const accusation=make(),withdraw=make('wolf','deny',{id:'D2',command:'trust'});
 assert.equal(scene([accusation,withdraw]).check(),null);
 assert.equal(scene([accusation,withdraw,make('wolf','affirm',{id:'D3'})]).check(),'wolf');
 for(const x of [{day:3},{visibility:'private'},{subjectId:4},{speakerId:4},{command:'question'},{evidence:[{visibility:'private'}]}]){
  assert.equal(scene([accusation,{...withdraw,...x}]).check(),'wolf');
 }
 assert.equal(scene([accusation,{...withdraw,p:{issue:'roleTrust',direction:'affirm',role:'seer'}}]).check(),'wolf');
 const s=scene([accusation,withdraw]);s.publicRows.delete(withdraw.id);assert.equal(s.check(),'wolf');
});
test('four voices distinctly handle accusations, execution proposals, and CO doubts without revealing roles',()=>{
 for(const issue of ['wolf','execution','roleTrust']){
  const lines=['kaede','momiji','melbon','milk'].map(characterId=>text({characterId},{recipientId:2},issue));
  assert.equal(new Set(lines).size,4);
  for(const line of lines){assert.match(line,/ハル/);assert.doesNotMatch(line,/LW|最後の狼|真確定/);}
 }
});

const test=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const slice=html.slice(html.indexOf('function q847PublicOwnResult('),html.indexOf('const q81PreviousProposition='));
const {decision,text}=vm.runInNewContext(slice+';({decision:q81RivalDecision,text:q847OwnColorText})',{
 discussionProposition:e=>e.p,q4PolicyOf:()=>null,morningName:(_,id)=>id===3?'ハル':id
});
const row={seerId:1,targetId:3,black:false,day:2},p={id:1,claimed:'seer',role:'wolf'};
const source={id:'D9',day:2,speakerId:2,p:{issue:'wolf',direction:'deny'},evidence:[]};
const context={day:3,discussion:{events:[source]},publicRoleCounts:{seer:1},players:[p,{id:2,claimed:'seer'},{id:3}],publicRecords:{seerResults:[row]}};
const cand=(command,issue='wolf',direction='affirm')=>({command,subjectId:3,p:{issue,direction},evidence:[]});
test('true and false claimants cannot contradict their own public color, even without a reply',()=>{
 for(const role of ['wolf','seer','madman','fox']){
  for(const cmd of ['suspect','trust','propose','agree','defend','rebut','answer']){
   assert.equal(decision({...p,role},cand(cmd),context).reason,'contradictsOwnPublicResult');
  }
 }
 for(const [command,issue,direction] of [['question','wolf','affirm'],['trust','wolf','deny'],['suspect','fox','affirm'],['propose','execution','execute'],['hold','wolf','affirm']]){
  assert.equal(decision(p,cand(command,issue,direction),context).allow,true);
 }
});
test('an unread private, future or invalid public row and nonclaimants do not drive the decision',()=>{
 for(const bad of [{visibility:'private'},{day:4},{day:0},{black:0},{targetId:4},{seerId:2}]){
  const c={...context,publicRecords:{seerResults:[{...row,...bad}]}};
  assert.equal(decision(p,cand('suspect'),c).allow,true);
 }
 assert.equal(decision({...p,claimed:null},cand('suspect'),context).allow,true);
 const x={...context,publicRecords:{seerResults:[{...row,black:true}]}};
 assert.equal(decision(p,cand('defend','wolf','deny'),x).allow,false);
});
test('agreement names the own public claim only and conflict has separate natural voices',()=>{
 const v=decision(p,{...cand('agree','wolf','deny'),replyTo:'D9'},context);
 assert.equal(v.resultMatch,true);assert.equal(v.own.day,2);
 for(const conflict of [false,true]){
  const messages=['momiji','melbon','milk'].map(characterId=>text({...p,characterId},3,v.own,conflict));
  assert.equal(new Set(messages).size,3);
  for(const line of messages){assert.match(line,/2日目.*ハル.*白/);assert.doesNotMatch(line,/LW|最後|本物|確定|狼仲間/);}
 }
});

const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const src=html.slice(html.indexOf('function q909ConfirmedRoleReason('),html.indexOf('function conversationReason('));
const labels={seer:'占い師',medium:'霊媒師',knight:'騎士'};
const f=vm.runInNewContext(src+';q909ConfirmedRoleReason',{morningRoleLabel:r=>labels[r],state:{day:2},readPublicDiscussionLog:()=>({publicReplies:new Map()})});
const ids=['joshua','geode','albert','momiji','kaede','francois','melbon','milk','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','wanunu_iii','naminami'];
const p={characterId:'melbon'}, n=(_,id)=>id===2?'アルバート様':'別人';
const evidence=(role='seer',playerId=2,visibility='public')=>({type:'publicRoleConfirmation',visibility,snapshot:{playerId,role}});
const topic=(e=evidence(),targetId=2)=>({targetId,details:{evidence:[e]}});
test('19 spoken reasons explicitly name the already-confirmed role holder, not the person asking',()=>{
 for(const [role,label] of Object.entries(labels)){
  const reasons=ids.map(characterId=>f({characterId},topic(evidence(role)),`公開情報で真${label}と確定している`,n));
  assert.equal(new Set(reasons).size,19);
  for(const reason of reasons){assert.match(reason,/アルバート様/);assert.doesNotMatch(reason,/別人|LW|最後の狼|公開情報/);}
 }
 assert.equal(f(p,topic(),'公開情報で真占い師と確定している',n),'アルバート様が本物の占い師だということは、もう分かっています');
});
test('a mere claim, wrong subject, private observation or differently prioritized reason gets no confirmation line',()=>{
 for(const t of [topic({...evidence(),type:'claimSummary'}),topic(evidence('seer',2,'private')),
  topic(evidence('seer',2,'withheld')),topic(evidence('wolf')),topic(evidence('seer'),null),{targetId:2,details:{evidence:[]}}]){
   assert.equal(f(p,t,'公開情報で真占い師と確定している',n),null);
 }
 assert.equal(f(p,topic(),'本物だと思っただけ',n),null);
});

test('a confirmed role on somebody else names the trust speaker and the real role holder only through the actual public statement',()=>{
 const confirmed=evidence('seer',3), src={id:'D9',phase:'day',day:2,visibility:'public',speakerId:2,subjectId:3,command:'trust',
  proposition:{issue:'roleTrust',role:'seer',subjectId:3,direction:'affirm',confidence:'certain'},evidence:[confirmed]};
 const t={targetId:2,details:{evidence:[{type:'discussionStatement',visibility:'public',eventId:'D9'},confirmed]}};
 const name=(_,id)=>id===2?'アルバート様':'ナミナミ様', get=(event=src)=>()=>new Map([[event.id,event]]);
 const reason='公開情報で真占い師と確定している';
 const lines=ids.map(characterId=>f({characterId},t,reason,name,get(),2));
 assert.equal(new Set(lines).size,19);
 assert(lines.every(x=>x.indexOf('アルバート様')===0||x.indexOf('アルバート様')===2));
 assert(lines.every(x=>x.includes('ナミナミ様が')));
 for(const diff of [{id:'D8'},{visibility:'private'},{phase:'night'},{day:3},{speakerId:8},{subjectId:8},{command:'question'},{proposition:{...src.proposition,confidence:'inferred'}},{evidence:[{...confirmed,visibility:'withheld'}]}]){
  assert.equal(f(p,t,reason,name,get({...src,...diff}),2),'',JSON.stringify(diff));
 }
});

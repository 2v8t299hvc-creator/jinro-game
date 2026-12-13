const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b));
const labels={seer:'占い師',medium:'霊媒師',knight:'騎士'};
const get=vm.runInNewContext(part('function q909ConfirmedRoleReason(','function conversationReason(')+part('function q914ConfirmedKeep(','// Compare only what the same COM')+';({format:q914ConfirmedKeep,basis:q909ConfirmedRoleReason})',{morningRoleLabel:r=>labels[r],state:{day:2},naturalConversationText:t=>t});
function fixture(id='dominic',role='seer'){
 const p={characterId:id,get role(){throw Error('secret role');}};
 const e={type:'publicRoleConfirmation',visibility:'public',snapshot:{playerId:4,role}};
 const t={targetId:4,details:{evidence:[e]}};
 const c={subjectId:4,command:'trust',topicForReason:t},n=(_,id)=>id===4?'ナミナミ':'別人',v={s:get.basis(p,t,`公開情報で真${labels[role]}と確定している`,n)};
 return {p,e,t,c,v,run:()=>get.format(p,c,v.s,n)};
}
test('confirmed role comes first, then a single keep request in the speaker’s voice',()=>{
 assert.equal(fixture().run(),'ナミナミが本物の占い師だって、もう分かってるぜ。今日は吊らずに、もう少し話を聞こうじゃねえか。');
 assert.equal(fixture('albert','medium').run(),'ナミナミが本物の霊媒師だという点は、もう確かめられている。今日は処刑候補から外し、発言をもう少し聞きたい。');
});
test('do not change a claim, a quote, a different lead reason or another speaking intent',()=>{
 for(const change of [
  x=>x.e.type='claimSummary',x=>x.e.visibility='private',x=>x.e.snapshot.playerId=7,x=>x.t.targetId=7,x=>x.e.snapshot.role='wolf',
  x=>x.c.replyTo='E1',x=>x.c.command='answer',x=>x.v.s='ナミナミは昨日ここを説明していた',x=>x.p.characterId='naminami'
 ]){const x=fixture();change(x);assert.equal(x.run(),null);}
});

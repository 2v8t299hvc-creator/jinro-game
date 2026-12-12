const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
function fixture(){
 const names={1:'黒田',2:'白井',3:'見田',4:'候補',6:'司会'};
 const people=[1,2,3,4,6].map(id=>({id,alive:id!==2,claimed:id<=3?'seer':id===6?'villager':null,get role(){throw Error('secret role');}}));
 const row=(seerId,black,day=3,visibility)=>({record:{seerId,targetId:4,black,day,visibility},source:{collection:'seerResults',snapshot:{seerId,targetId:4,black,day,visibility}}});
 const context={people,seerRows:[row(1,true),row(2,false,2)],confirmed:new Map(),broken:new Map()};
 const state={day:3,discussion:{events:[]}};
 const sources=[{type:'publicClaim',visibility:'public',source:{snapshot:{playerId:3,day:2}}}];
 const decision={roles:{roles:{seer:{}}}};
 const sb={state,q85Role:()=>({possible:true}),buildSpeechDecisionInformation:()=>decision,buildCharacterOutlook:()=>({people:{4:{}}}),q85CoEvidence:()=>sources,
  q85NewCandidate:(p,c)=>c,affinityCandidateFactor:()=>1,isStrategicDiscussionVillage:()=>false,personalityProfile:()=>null,
  morningName:(p,id)=>id===p.id?(p.characterId==='momiji'?'俺':'僕'):names[id]};
 const {build,board,voice}=vm.runInNewContext(part('function q844DivinationContext(', 'const q85StrategicGoal')+
  part('function q844DivinationText(', 'function q85DivinationText(')+ ';({build:q85DivinationCandidates,board:q844DivinationContext,voice:q844DivinationText})',sb);
 const narrator={id:6,role:'villager',characterId:'kaede'};
 return {context,state,sources,decision,row,board,voice,candidate:(p=narrator)=>build(p,{context},[])[0]};
}
test('day can cite one recent deceased report, but only asks a living seer who has not reported',()=>{
 const t=fixture();
 assert.equal(t.board(t.context,4,3).pair,null,'night defaults stay unchanged');
 const c=t.candidate();assert.equal(c.topic.details.reason85,'compareResults');
 assert.deepEqual([...c.topic.details.quotedSplit844],[1,2]);assert.equal(c.topic.details.openSeer844,3);
 assert.deepEqual([...c.evidence].map(x=>x.source.snapshot.seerId??x.source.snapshot.playerId),[1,2,3]);
 assert(c.evidence.every(x=>x.visibility==='public'));
 assert.match(t.voice({id:6,characterId:'kaede'},c),/黒田が黒、白井が白.*見田/);
 assert.match(t.voice({id:6,characterId:'momiji'},c),/^待ってくれ.*黒田は黒、白井は白.*見田/);
 assert.match(t.voice({id:6,characterId:'cortes'},c),/記録にございます/);
 const voices=['kaede','momiji','melbon','cortes','pattino','milk','wanunu_iii','geode','yamato','naminami','albert','francois','max','zaemon','henry','dominic','makimura','rixis','joshua'].map(characterId=>t.voice({id:6,characterId},c));
 assert.equal(new Set(voices).size,19);
 for(const line of voices){for(const name of ['黒田','白井','候補','見田'])assert(line.includes(name),line);assert.doesNotMatch(line,/LW|本物|真占い/);}
 assert.match(t.voice({id:1,characterId:'momiji'},c),/俺は黒/);
 assert.equal(t.candidate({id:3,role:'seer'}),undefined,'speaker cannot request their own result');
 t.context.seerRows.push(t.row(3,false));assert.equal(t.candidate(),undefined,'no re-reading');
});
test('historical claims that are old, future, private, broken, or superseded do not justify the speaking branch',()=>{
 for(const edit of [
  t=>t.context.seerRows[1].record.day=1,t=>t.context.seerRows[1].record.day=5,
  t=>t.context.seerRows[1].record.visibility='private',t=>t.context.seerRows[1].source.visibility='private',
  t=>t.context.broken.set(2,['public']),t=>t.context.people.find(p=>p.id===2).claimed=null,
  t=>t.decision.roles.roles.seer[2]={status:'true'},
  t=>t.context.people.find(p=>p.id===3).alive=false,
  t=>t.state.discussion.events.push({day:3,topic:{variant:'divinationProposal85'},subjectId:4})
 ]){
  const t=fixture();edit(t);assert(!t.candidate()?.topic.details.pastSources863,edit.toString());
 }
 const t=fixture();t.context.people.find(p=>p.id===2).alive=true;assert.equal(t.candidate().topic.details.pastSources863,undefined);
});

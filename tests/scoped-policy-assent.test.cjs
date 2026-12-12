const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const text=html.slice(html.indexOf('function q884AssentPart('),html.indexOf('// Voice only: name the part'));
const {part,voice}=vm.runInNewContext(text+';({part:q884AssentPart,voice:q884AssentVoice})',{q4PolicyOf:e=>e.flow});
const flow={day:2,domain:'guard',action:'guardSeer',role:'seer',selection:'pool',targets:[5,7]};
const c={command:'agree',replyTo:9,recipientId:2,evidence:[{type:'discussionStatement',visibility:'public',eventId:9}]};
const e={id:9,day:2,phase:'day',speakerId:2,visibility:'public',command:'propose',flow};
const p={id:1,characterId:'kaede'},name=id=>id===7?'リクシス':'';
test('a policy agreement quotes only the matched current public proposal scope',()=>{
 const run=(f=flow,s=e,a=c)=>part(p,a,f,s,2,name);
 assert.match(run(),/占いCO.*護衛/);assert.doesNotMatch(run(),/リクシス/);
 const named={...flow,selection:'person',targets:[7]};
 assert.match(run(named,{...e,flow:named}),/リクシスを護衛候補/);
 assert.equal(run(named,e),'');
 assert.equal(run(named,{...e,flow:{...named,targets:[5]}}),'');
 assert.equal(run({...named,targets:[1]},{...e,flow:{...named,targets:[1]}}),'');
 assert.equal(run({...named,targets:[5]},{...e,flow:{...named,targets:[5]}}),'');
 for(const patch of [{visibility:'private'},{day:1},{phase:'night'},{speakerId:1},{speakerId:3},{command:'answer'}])
  assert.equal(run(flow,{...e,...patch}),'');
 assert.equal(run(flow,e,{...c,evidence:[{...c.evidence[0],visibility:'private'}]}),'');
 assert.equal(run({...flow,action:'guardOther'}),'');
});
test('execution policy scope is conditional, excludes gray and black pressure',()=>{
 const med={...flow,domain:'execution',role:'medium',action:'mediumRoll',completeRoll:false};
 const run=(f,s=f)=>part(p,c,f,{...e,flow:s},2,name);
 assert.match(run(med),/霊媒COを順に吊るか検討/);assert.equal(run(med,{...med,completeRoll:true}),'');
 assert.equal(run({...med,action:'gray'}),'');
 assert.equal(run({...med,action:'broken',selection:'person',targets:[7],proposalKind:'black'}),'');
 assert.match(run({...med,action:'catRun',role:'cat'}),/猫CO.*候補/);
});
test('19 distinct voices endorse the proposal without certifying any role or action',()=>{
 const ids=['joshua','geode','albert','momiji','kaede','francois','melbon','milk','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','wanunu_iii','naminami'];
 const proposal='護衛候補を比較する案',lines=ids.map(id=>voice(id,proposal));
 assert.equal(new Set(lines).size,19);
 for(const s of lines){assert(s.includes(proposal));assert.doesNotMatch(s,/狼確定|真確定|狐確定|LW|最後の狼|護衛を決定/);}
 assert.match(voice('yamato',proposal),/拙者/);assert.match(voice('naminami',proposal),/ワタシ/);
});

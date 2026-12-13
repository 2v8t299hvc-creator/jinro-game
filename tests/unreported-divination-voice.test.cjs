const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),source=html.slice(html.indexOf('function q896UnreportedProposal('),html.indexOf('function q85DivinationText('));
const {pick,voice}=vm.runInNewContext(source+';({pick:q896UnreportedProposal,voice:q896UnreportedVoice})');
const ids=['kaede','momiji','melbon','milk','wanunu_iii','joshua','geode','albert','francois','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','naminami'];
const fixture=()=>({p:{id:1},c:{command:'propose',subjectId:3,topic:{variant:'divinationProposal85',targetId:3,details:{reason85:'clarifyView'}}},ctx:{day:2,phase:'day',players:[{id:1,alive:true},{id:3,alive:true}],publicRecords:{seerResults:[]}}});
test('an unreported gray is described in 19 voices without asserting a role',()=>{
 const {p,c,ctx}=fixture();assert(pick(p,c,ctx));
 const outputs=ids.map(id=>voice(id,'対象者'));assert.equal(new Set(outputs).size,19);
 for(const line of outputs){assert.match(line,/対象者/);assert.match(line,/まだ|誰も/);assert.doesNotMatch(line,/狼|LW|狐|確定/);}
});
test('public color counts even from an eliminated or disproven claimant; private color does not',()=>{
 const {p,c,ctx}=fixture();const r={seerId:6,targetId:3,black:false,day:1};
 ctx.publicRecords.seerResults=[r];assert(!pick(p,c,ctx));r.black=true;assert(!pick(p,c,ctx));
 r.visibility='private';assert(pick(p,c,ctx));r.seerId=p.id;r.visibility='public';assert(!pick(p,c,ctx));
 r.targetId=4;assert(pick(p,c,ctx));
});
test('does not overwrite comparison, old quotes or an unavailable target',()=>{
 for(const change of [x=>x.ctx.phase='night',x=>x.ctx.players[1].claimed='medium',x=>x.ctx.players[1].alive=false,
  x=>x.c.day=1,x=>x.c.topic.details.reason85='compareResults',x=>x.c.topic.details.reason85='checkSuspicion',
  x=>x.c.topic.targetId=4,x=>x.c.visibility='private',x=>x.p.id=3]){
  const x=fixture();change(x);assert(!pick(x.p,x.c,x.ctx));
 }
});

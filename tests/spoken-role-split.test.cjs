const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),start=html.indexOf('function q910RoleSplitReason'),end=html.indexOf('const beforeQualityDiscussionText',start);
const f=vm.runInNewContext(html.slice(start,end)+';q910RoleSplitReason');
const row=(seerId,black,targetId=3)=>({type:'reportedResult',visibility:'public',source:{collection:'seerResults',snapshot:{seerId,black,targetId}}});
const testC=(claim='negative')=>({variant:'reportedRoleComparison',subjectId:1,claim,evidence:[row(2,false),row(1,true)]});
const ids=['joshua','geode','albert','momiji','kaede','francois','melbon','milk','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','wanunu_iii','naminami'];
const name=(_,id)=>({1:'ミルク',2:'リクシス',3:'コルテス'})[id];
test('19 distinct voices state the real opposing colors with a provisional view of the correct claimant',()=>{
 for(const stance of ['positive','negative']){
  const lines=ids.map(characterId=>f({id:4,characterId},testC(stance),name));assert.equal(new Set(lines).size,19);
  for(const s of lines){assert.match(s,/コルテス/);assert.match(s,/ミルク.{0,10}(黒|くろ)/);assert.match(s,/リクシス.{0,10}(白|しろ)/);assert.doesNotMatch(s,/どちらが本物|確定|残りの狼|LW/);}
 }
 assert.match(f({id:4,characterId:'max'},testC(),name),/ミルクを偽物寄りで見てる/);
 assert.match(f({id:4,characterId:'max'},testC('positive'),name),/ミルクを本物寄りで見てる/);
});
test('bypasses unrelated variants, whispered records, same colors, wrong target and invalid pair',()=>{
 for(const patch of [c=>c.variant='reportedPossibility',c=>c.subjectId=3,c=>c.claim=null,c=>c.evidence[0].visibility='private',
 c=>c.evidence[0].source.snapshot.visibility='withheld',c=>c.evidence[0].source.collection='mediumResults',
 c=>c.evidence[0].source.snapshot.black=true,c=>c.evidence[0].source.snapshot.targetId=4,
 c=>c.evidence[0].source.snapshot.seerId=1,c=>c.evidence.pop()]){
  const c=testC();patch(c);assert.equal(f({id:4,characterId:'max'},c,name),null);
 }
 assert.equal(f({id:1,characterId:'max'},testC(),name),null);
});

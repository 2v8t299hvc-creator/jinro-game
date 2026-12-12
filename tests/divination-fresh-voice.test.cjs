const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const slice=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const entries=()=>[1,2,3,4].map(id=>({id,alive:true,claimed:id===4?null:'seer'}));
const row=(seerId,black,day=2,visibility,sourceVisibility)=>({record:{seerId,targetId:4,black,day,visibility},source:{visibility:sourceVisibility}});
const qa=vm.runInNewContext(slice('function q844DivinationContext(', 'function q85DivinationCandidates(')+slice('function q844DivinationText(', 'function q85DivinationText(')+";({board:q844DivinationContext,text:q844DivinationText,others:q856ExternalSeers})",{morningName:(p,id)=>id===p.id?({kaede:'僕',momiji:'俺',melbon:'私',wanunu_iii:'ぼく',naminami:'ワタシ'}[p.characterId]||'僕'):['話者','黒田','白井','見田','候補'][id]});
const board=(rows,bad=[],people=entries())=>qa.board({people,seerRows:rows,broken:new Map(bad.map(id=>[id,[]]))},4,2);
const open=s=>Array.from(s.open);
test('the conflict quotes opposite public reports, not a candidate or a repeated scan',()=>{
 const a=row(1,true),b=row(2,false);const conflict=board([a,b]);
 assert.deepEqual(open(conflict),[3]);assert.equal(conflict.pair[0],a);assert.equal(conflict.pair[1],b);
 assert.deepEqual(open(board([a,b,row(3,true,1)])),[]);
 assert.equal(board([a,b],[2]).pair,null);
 assert.deepEqual(open(board([a,b],[3])),[]);
 assert.deepEqual(open(board([a,b],[],entries().map(p=>({...p,alive:p.id!==3})))),[]);
 assert.deepEqual(open(board([a,b,row(3,true,3),row(3,true,2,'private'),row(3,true,2,'public','private')])),[3]);
 assert.equal(board([a,row(2,false,3),row(2,false,2,'private'),row(2,false,2,'public','private')]).pair,null);
 assert.equal(board([a,row(1,false)]).pair,null);
});
test('character voices share the same evidence and ask the remaining claimant for another report',()=>{
 const c={subjectId:4,topic:{details:{quotedSplit844:[1,2],openSeer844:3}}};
 const text=['kaede','momiji','melbon','wanunu_iii','naminami'].map(characterId=>qa.text({characterId},c));
 assert.equal(new Set(text).size,5);
 for(const line of text){assert.match(line,/黒田.{0,4}(黒|くろ)/);assert.match(line,/白井.{0,4}(白|しろ)/);assert.match(line,/見田/);assert.match(line,/候補/);assert.doesNotMatch(line,/真占い|本物|LW/);}
 assert.equal(qa.text({characterId:'kaede'},{subjectId:4,topic:{details:{}}}),'');
});

test('an unresolved speaking seer cannot request their own next public result',()=>{
 const a=row(1,true),b=row(2,false);
 assert.deepEqual(Array.from(qa.others(board([a,b]),3)),[]);
 assert.deepEqual(Array.from(qa.others(board([a,b]),1)),[3]);
 const people=[...entries(),{id:5,alive:true,claimed:'seer'}];
 assert.deepEqual(Array.from(qa.others(board([a,b],[],people),3)),[5]);
});
test('a seer distinguishes their already published verdict from another claim without naming themselves in third person',()=>{
 const c={subjectId:4,topic:{details:{quotedSplit844:[1,2],openSeer844:3}}};
 for(const [characterId,id,self,opponent] of [['kaede',1,'僕','白井'],['momiji',2,'俺','黒田'],['melbon',1,'私','白井'],['wanunu_iii',2,'ぼく','黒田'],['naminami',2,'ワタシ','黒田']]){
  const line=qa.text({characterId,id},c);
  for(const need of [self,opponent,'見田','候補'])assert(line.includes(need),line);
  assert(!line.includes(id===1?'黒田':'白井'),line);
  assert.doesNotMatch(line,/真占い|本物|LW/);
 }
});

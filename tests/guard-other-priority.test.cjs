const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const h=fs.readFileSync('index.html','utf8'), code=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a)));
const people=[1,2,3,4,5,6,7].map(id=>({id,alive:true,claimed:id===6?'medium':id===7?'seer':null,role:'wolf'}));
const facts={livingIds:people.map(p=>p.id),brokenIds:[],confirmed:[{id:1,role:'wolf'},{id:2,role:'cat'},{id:3,role:'villager'},{id:4,role:'resonator'},{id:5,role:'medium'},{id:7,role:'seer'}],claims:[{id:6,role:'medium'},{id:7,role:'seer'}]};
const f=vm.runInNewContext(code('function q845GuardKind(', 'function q4PolicyCandidates(')+code('function q845GuardText(', 'const q84PreviousFlow=')+';({rank:q845OtherGuard,text:q845GuardText})',{morningName:(_,id)=>'候補'+id});
test('public information source beats seating order and private roles do not matter',()=>{
 assert.equal(f.rank(people,facts).p.id,5);
 assert.equal(f.rank([...people].reverse().map(p=>({...p,role:'cat'})),facts).p.id,5);
 assert.equal(f.rank(people,{...facts,brokenIds:[5]}).p.id,4);
 assert.equal(f.rank(people,{...facts,brokenIds:[4,5]}).p.id,6);
 assert.equal(f.rank(people,{...facts,brokenIds:[4,5,6]}).p.id,3);
 assert.equal(f.rank(people,{...facts,livingIds:[1,2,7]}),null);
 assert.equal(f.rank(people,{...facts,brokenIds:[3,4,5]},p=>p.id!==6),null);
});
test('actual reasons name the resource being protected and use familiar character voices',()=>{
 for(const [target,pattern] of [[4,/まとめ/],[5,/色|霊媒|狼|おおかみ/]]){
  const text=['kaede','momiji','melbon','wanunu_iii'].map(characterId=>f.text({id:8,characterId},{action:'guardOther',targets:[target]},facts));
  assert.equal(new Set(text).size,4);
  for(const m of text){assert.match(m,new RegExp('候補'+target));assert.match(m,pattern);assert.doesNotMatch(m,/最後|LW|潜伏/);}
 }
 assert.equal(f.text({id:8,characterId:'kaede'},{action:'guardOther',targets:[6]},facts),'');
});

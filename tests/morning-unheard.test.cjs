const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('index.html','utf8');
const block=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const {compare,prompt}=vm.runInNewContext(block('function q83CompareNight','// Inputs are finite')+
 block('function q854MissingMorningText','function q83NightText')+';({compare:q83CompareNight,prompt:q854MissingMorningText})',
 {state:{day:2},morningName:(p,id)=>['','カイ','レオ','ダイチ'][id]});
const row=(id,targetId,black=false,day=2)=>({record:{seerId:id,targetId,black,day},source:{visibility:'public'}});
function scene(){
 const people=[1,2,3].map(id=>({id,alive:true,claimed:'seer',get role(){throw Error('secret role')}}));
 return {pub:{context:{people,seerRows:[row(1,7),row(2,6,true)],broken:new Map()},roles:{roles:{seer:{}}}},
  board:{deathIds:[7,8]},night:{combinations:[{foxDeaths:1},{foxDeaths:0,attack:'cat'}],catPairCertain:false}};
}
test('missing report is distinct from a published white or black and is asked for by name and in character',()=>{
 const {board,pub,night}=scene(),c=compare({id:9},board,pub);
 assert.deepEqual([...c.missingIds],[3]);
 const lines=['kaede','momiji','melbon','milk','wanunu_iii'].map(characterId=>prompt({id:9,characterId},c,night));
 assert.equal(new Set(lines).size,5);
 for(const text of lines){assert.match(text,/カイ/);assert.match(text,/ダイチ/);assert.doesNotMatch(text,/レオ|最後の狼|真確定/);}
 assert.equal(prompt({id:3,characterId:'milk'},c,night),'');
 assert.equal(prompt({id:1,characterId:'milk'},c,night),'');
 assert.equal(prompt({id:9},c,{...night,catPairCertain:true}),'');
 pub.context.seerRows.push(row(3,6,true));assert.equal(prompt({id:9},compare({id:9},board,pub),night),'');
});
test('private, other-day, dead and publicly broken sources are not new morning reports',()=>{
 const {board,pub}=scene();
 pub.context.seerRows.push({...row(3,8),source:{visibility:'private'}},row(3,8,false,1),{...row(3,8),record:{...row(3,8).record,visibility:'private'}});
 assert.deepEqual([...compare({id:9},board,pub).missingIds],[3]);
 pub.context.broken.set(3,[]);assert.deepEqual([...compare({id:9},board,pub).candidateIds],[1,2]);
 pub.context.people[0].alive=false;assert.equal(compare({id:9},board,pub).pattern,'noCorpseWhite');
});

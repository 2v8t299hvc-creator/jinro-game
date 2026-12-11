const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const remove=vm.runInNewContext(html.slice(html.indexOf('function removeTonightGuardInstructions('),html.indexOf('function revokeTonightGuardInstructions('))+';removeTonightGuardInstructions');
function game(){
 const players=[
  {id:4,role:'wolf',forcedGuardTarget:3,forcedSeerTarget:0},
  {id:5,role:'knight',forcedGuardTarget:2,guardHistory:[{day:2,target:0}]},
  {id:6,role:'knight',forcedGuardTarget:8},
  {id:7,forcedGuardTarget:1}
 ];
 const row=(day,kind,targetId,recipientIds,order)=>({day,resultDay:day+1,kind,targetId,recipientIds,order});
 return {day:2,phase:'day',winner:null,players,publicRecords:{guardInstructions:[
  row(1,'hidden',1,[4,5,7],1),row(2,'public',2,[5,6],3),row(2,'hidden',3,[4,5],2),row(3,'public',8,[6],4)
 ],guards:[{knightId:5,targetId:0,day:2}]}};
}
test('cancel only the current latest effective guard override, including overlapping public and hidden orders',()=>{
 const s=game();assert(remove(s));assert.deepEqual(s.players.map(e=>e.forcedGuardTarget),[null,null,8,1]);
 assert.equal(s.players[0].forcedSeerTarget,0);
 assert.equal(s.players[1].guardHistory[0].target,0);
 assert.equal(s.publicRecords.guards.length,1);
 assert.deepEqual([...s.publicRecords.guardInstructions].map(x=>x.day),[1,3]);
 assert(!remove(s));
});
test('night, end and a village without instructions are left unchanged',()=>{
 for(const patch of [{phase:'night'},{winner:'終局'},{publicRecords:{}}]){
  const s={...game(),...patch},initial=JSON.stringify(s);assert(!remove(s));assert.equal(JSON.stringify(s),initial);
 }
});

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('index.html','utf8');
const take=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const participant=(id,claimed)=>({id,claimed,alive:true,get role(){throw Error('hidden role')}});
function game(second=null,confirmed=false){
 const players=[participant(1,'seer'),participant(2,'resonator'),participant(3,second?.claimed??null),participant(4,null)];
 const state={players,day:2,publicRoleCounts:{resonator:2},discussion:{events:[]},publicRecords:{seerResults:[],resonatorClaims:[{playerId:2,partnerIds:[3],day:2},...(second?[{playerId:3,partnerIds:[2],day:2,...second}]:[])]}};
 const context={people:players,confirmed:new Map(confirmed?[[2,'resonator']]:[]),broken:new Map(),seerRows:[]};
 return vm.runInNewContext(take('function isProtectedSeerTarget(','// 襲撃の評価')+take('function latestResonatorClaims(','function estimatePublicSuspicion(')+';({choose:(self,history)=>autoSeerTarget({id:1,claimed:"seer",isSelf:self},history)?.id})',
 {state,living:()=>players,roleTrustPublicContext:()=>context,randomChoice:x=>x[0],getPublicConfirmations:()=>context.confirmed,getPublicBreakdowns:()=>new Map(),publicRoleCount:()=>2,byId:id=>players.find(p=>p.id===id)});
}
test('claimed COM seer investigates an unread one-sided resonator claim before repeating an old reading',()=>{
 const history=[{target:4},{target:3}];
 for(const config of [null,{claimed:'resonator',visibility:'private'},{claimed:'resonator',day:3}]){
  const a=game(config);
  assert.equal(a.choose(false,history),2);
  assert.notEqual(a.choose(false,[]),2); // fresh gray before unproven CO
  assert.notEqual(a.choose(true,history),2); // manual/player fallback unaffected
 }
 assert.equal(game({claimed:'resonator'}).choose(false,history),4);
 assert.notEqual(game(null,true).choose(false,history),2);
});

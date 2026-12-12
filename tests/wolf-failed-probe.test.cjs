const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('index.html','utf8');
const policy=vm.runInNewContext(s.slice(s.indexOf('function q866WolfRetryPlan('),s.indexOf('function buildStrategicWolfAttack('))+';q866WolfRetryPlan',{WOLF_ATTACK_WEIGHTS:{middleWindow:15}});
const c=(targetId,over={})=>({targetId,challengeProbability:.4,strategyScore:40,catPenalty:0,ownBlackSources:[],...over});
const last={lastAttackWasPeace:true,lastAttackTarget:1};
const plan=(p=c(1),allowed=[p,c(2)],m=last,ng=false,role=null)=>JSON.parse(JSON.stringify(policy(p,allowed,m,ng,role)));
test('a recent failed seer challenge changes only the repeat chance if an actionable alternative exists',()=>{
 assert.deepEqual(plan(),{probability:.2,alternatives:[2]});
 assert.deepEqual(plan(c(1),[c(1),c(2,{catPenalty:30}),c(3,{ownBlackSources:[4]}),c(4,{strategyScore:24}),c(5,{strategyScore:25})]),{probability:.2,alternatives:[5]});
 for(const m of [{lastAttackWasPeace:false,lastAttackTarget:1},{lastAttackWasPeace:true,lastAttackTarget:3},null]){
  assert.deepEqual(plan(c(1),[c(1),c(2)],m),{probability:.4,alternatives:[]});
 }
 assert.deepEqual(plan(c(1),[c(1)]),{probability:.4,alternatives:[]});
});
test('public no-guard proof lifts hesitation only when the target is publicly nonfox',()=>{
 assert.deepEqual(plan(c(1),[c(1),c(2)],last,true,'seer'),{probability:.4,alternatives:[]});
 assert.deepEqual(plan(c(1),[c(1),c(2)],last,true),{probability:.2,alternatives:[2]});
 assert.deepEqual(plan(c(1),[c(1),c(2)],last,false,'seer'),{probability:.2,alternatives:[2]});
 assert.deepEqual(plan(c(1),[c(1),c(2)],last,true,'fox'),{probability:.2,alternatives:[2]});
 const poisoned=new Proxy(last,{get:(m,k)=>{if(k!=='lastAttackWasPeace'&&k!=='lastAttackTarget')throw Error('hidden input');return m[k]}});
 assert.deepEqual(plan(c(1),[c(1),c(2)],poisoned),{probability:.2,alternatives:[2]});
});

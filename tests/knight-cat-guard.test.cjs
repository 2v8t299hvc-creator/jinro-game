const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const code=html.slice(html.indexOf('function q813GuardPool('),html.indexOf('function resolveNightDivinations('));
function setup({known=[],broken=[],forced=null,self=false,eliminate=false}={}){
 const players=[
  {id:1,role:'knight',alive:true,isSelf:self,forcedGuardTarget:forced},
  {id:2,role:'cat',claimed:'cat',alive:true},
  {id:3,role:'villager',claimed:null,alive:!eliminate},
  {id:4,role:'wolf',claimed:null,alive:!eliminate},
 ];
 const context={confirmed:new Map(known),broken:new Set(broken)};
 const state={day:2,players};const ctx={state,publiclyKnownRoleFor:(id,c)=>c.get(id)||null,roleLiving:role=>players.filter(p=>p.alive&&p.role===role),
 living:()=>players.filter(x=>x.alive),byId:id=>players.find(p=>p.id===id),randomChoice:rows=>rows[0],buildSpeechPublicInformation:()=>({context})};
 return {context,players,vm:vm.runInNewContext(code+';({pool:(knight,targets)=>q813GuardPool(knight,targets,buildSpeechPublicInformation().context),targets:chooseNightGuardTargets})',ctx)};
}
test('auto knight favors another plausible target over a proven cat but never uses a mere claim or hidden role',()=>{
 for(const flipped of [false,true]){
  const a=setup(),b=setup({known:[[2,'cat']]});
  if(flipped){a.players[1].role='wolf';a.players[3].role='cat';b.players[1].role='villager';}
  assert.deepEqual([...a.vm.targets()],[2]); // identical with changed secret roles
  assert.deepEqual([...b.vm.targets()],[3]); // first otherwise plausible target
  assert.equal(b.players[0].guardHistory[0].target,3);
  assert.equal(b.players[0].guardHistory[0].day,3);
 }
});
test('manual guard order, a player knight, and fallback when cat alone stay valid',()=>{
 for(const extra of [{forced:2},{self:true},{eliminate:true}]){
  const a=setup({known:[[2,'cat']],...extra});assert.deepEqual([...a.vm.targets()],[2]);assert.equal(a.players[0].forcedGuardTarget,null);
 }
});
test('proven seer/medium and lone seer claim still take priority; broken and publicly hostile are excluded',()=>{
 for(const known of [[[2,'cat'],[4,'seer']],[[2,'cat'],[4,'medium']],[[2,'cat'],[3,'wolf']]]){
  const a=setup({known});assert.deepEqual([...a.vm.targets()],[4]);
 }
 const b=setup({known:[[2,'cat']]});b.players[3].claimed='seer';assert.deepEqual([...b.vm.targets()],[4]);
 const c=setup({known:[[2,'cat'],[4,'wolf']],broken:[3]});assert.deepEqual([...c.vm.targets()],[2]);
});

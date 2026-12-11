const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('index.html','utf8');
const block=src.slice(src.indexOf('function q855MediumOpeningLine'),src.indexOf('function recordGuardInstruction'));
function setup(){
 const log=[],published=[];
 const state={day:1,phase:'day',publicRecords:{executions:[],mediumResults:[]}};
 const ctx={state,log:(...a)=>log.push(a),publishedMediumRecord:(...a)=>published.push(a),byId:id=>({id,name:'対象'}),
  temporaryPlayerResultColor:()=>null,hostile:()=>true,ensurePublicRecords(){},appendMorningMediumResult(){},createFakeMediumResult(){}};
 const fn=vm.runInNewContext(block+';({real:reportTrueMedium,fake:reportFakeMedium,line:q855MediumOpeningLine})',ctx);
 return {...fn,log,published,state};
}
const cast='kaede momiji melbon milk wanunu_iii joshua geode albert francois max cortes zaemon yamato henry dominic pattino makimura rixis naminami'.split(' ');
test('same public opening: all 19 voices give identical logs as real and fake, with no public verdict',()=>{
 const s=setup(),lines=new Set();
 for(const characterId of cast){
  const start=()=>({id:1,alive:true,name:'テスト',characterId,mediumResults:[],fakeMediumResults:[]});
  const p=start();s.real(p,true);const real=s.log.splice(0);s.fake(start(),true);const fake=s.log.splice(0);
  assert.equal(real.length,2);assert.deepEqual(real,fake);assert.equal(real[1][1],'result');
  assert.match(real[1][0],/明日|あした/);lines.add(real[1][0]);
  s.real(p,false);assert.equal(s.log.length,0);
 }
 assert.equal(lines.size,19);assert.equal(s.published.length,0);
});
test('opening line does not read roles, and never labels delayed or blocked results as opening',()=>{
 const s=setup(),p={characterId:'kaede',get role(){throw Error('used hidden role')}};
 assert.match(s.line(p),/まだ処刑/);
 s.state.publicRecords.executions.push({day:1,playerId:2});assert.equal(s.line(p),'');
 s.state.publicRecords.executions=[];s.state.phase='night';assert.equal(s.line(p),'');
 s.state.day=2;s.state.phase='day';assert.equal(s.line(p),'');
});
test('next-day verdicts and existing unread cursor are preserved for either claimant',()=>{
 const s=setup();s.state.day=2;s.state.publicRecords.executions=[{day:1,playerId:8}];
 for(const k of ['real','fake']){
  const report={target:8,black:k==='real',day:2};
  const p={id:1,name:'判定役',alive:true,characterId:'kaede',mediumResults:[report],fakeMediumResults:[report]};
  s[k](p,true);const lines=s.log.splice(0);assert.equal(lines.length,2);
  assert.equal(lines[1][0],`判定役（霊媒師CO）：対象 → ${k==='real'?'人狼':'人狼ではない'}`);
  const [unit,id,black,day]=s.published.pop();
  assert.deepEqual([unit.id,id,black,day],[1,8,k==='real',2]);assert.equal(p.lastReportedMediumCount,1);
  s[k](p,false);assert.equal(s.log.length,0);assert.equal(s.published.length,0);
 }
});

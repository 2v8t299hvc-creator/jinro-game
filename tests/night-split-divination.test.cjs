const {test}=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('index.html','utf8');
const block=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const people=()=>[1,2,3,4,5,6].map(id=>({id,alive:true,claimed:id<=3?'seer':null,get role(){throw Error('secret role')}}));
const row=(id,targetId,black,day=3)=>({record:{seerId:id,targetId,black,day},source:{visibility:'public'}});
function scene(){
 const context={day:3,people:people(),seerRows:[row(2,4,true),row(3,4,false)],confirmed:new Map(),broken:new Map()};
 const scope={state:{day:3},living:()=>context.people,randomChoice:xs=>xs[0],roleTrustPublicContext:()=>context,
  publiclyKnownRoleFor:(id,confirmed)=>confirmed.get(id),preferredSeerTargets:()=>[context.people[4]]};
 const {ids,auto}=vm.runInNewContext(block('function q851SplitDivinationTargets','// 襲撃の評価')+
  block('function q844DivinationContext','function q85DivinationCandidates')+';({ids:q851SplitDivinationTargets,auto:autoSeerTarget})',scope);
 return {context,ids:(seen=[],fromArchive=false)=>[...ids(1,seen,context,fromArchive)],auto:(p=context.people[0],seen=[])=>auto(p,seen)?.id};
}
test('an open COM seer selects a timely unresolved split instead of a new gray by default',()=>{
 const s=scene();assert.deepEqual(s.ids(),[4]);assert.equal(s.auto(),4);
 s.context.seerRows.push(row(2,5,true),row(3,5,false,2));
 assert.deepEqual(s.ids(),[4]);assert.deepEqual(s.ids([{target:4}]),[5]);
 assert.equal(s.auto({id:1,claimed:'seer',isSelf:true}),5);
});
test('no priority based on hidden, future, stale, broken, confirmed, dead or previously read cases',()=>{
 for(const alter of [
  c=>c.seerRows[0].source.visibility='private',c=>c.seerRows[0].record.visibility='private',
  c=>c.seerRows[0].record.day=4,c=>c.seerRows[0].record.day=1,c=>c.seerRows[0].record.black=false,
  c=>c.seerRows[0].record.seerId=3,c=>c.broken.set(2,[]),c=>c.confirmed.set(2,'seer'),c=>c.confirmed.set(4,'medium'),
  c=>c.people[3].alive=false,c=>c.people[3].claimed='cat',
  c=>c.seerRows.push(row(1,4,true)),c=>c.broken.set(1,[]),
 ]){
  const s=scene();alter(s.context);assert.deepEqual(s.ids(),[],String(alter));assert.equal(s.auto(),5,String(alter));
 }
 const s=scene();assert.equal(s.auto(s.context.people[0],[{targetId:4}]),5);
 const self={id:1,claimed:'seer',isSelf:true};assert.equal(s.auto(self),5);
});

test('a recent archived black/white split remains worth checking if one claimant is still in the village',()=>{
 for(const id of [2,3]){
  const s=scene();s.context.people.find(p=>p.id===id).alive=false;
  assert.deepEqual(s.ids(),[]);
  assert.deepEqual(s.ids([],true),[4]);assert.equal(s.auto(),4);
  assert.equal(s.auto(s.context.people[0],[{target:4}]),5);
  assert.equal(s.auto({id:1,claimed:'seer',isSelf:true}),5);
 }
});
test('live splits come first; absent public backing, both dead, or publicly resolved do not trigger the archive',()=>{
 const a=scene();a.context.people[1].alive=false;
 a.context.people.push({id:7,alive:true,claimed:'seer'});
 a.context.seerRows.push(row(3,5,true,2),row(7,5,false,2));
 assert.equal(a.auto(),5);
 for(const change of [
  c=>c.people[2].alive=false,c=>c.seerRows[0].record.day=1,c=>c.seerRows[0].record.day=4,
  c=>c.seerRows[0].record.visibility='private',c=>c.seerRows[0].source.visibility='private',
  c=>c.broken.set(2,[]),c=>c.confirmed.set(3,'seer'),c=>c.people[3].alive=false,c=>c.people[3].claimed='cat'
 ]){
  const b=scene();b.context.people[1].alive=false;change(b.context);assert.equal(b.auto(),5,String(change));
 }
});

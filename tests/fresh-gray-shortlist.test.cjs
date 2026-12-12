const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('index.html','utf8');
const rank=vm.runInNewContext(src.slice(src.indexOf('function q873FreshGrayRows'),src.indexOf('const quality4PolicyCandidates=q4PolicyCandidates;'))+';q873FreshGrayRows');
function scene(){
 const publicRows=new Map(),rows=[];
 const add=(actorId,day,starting=day,kind='unexplainedChange')=>{
  const i=publicRows.size+1,src=[{id:'D'+i,day:starting},{id:'D'+(i+1),day}].map(x=>({...x,speakerId:actorId,phase:'day',visibility:'public'}));
  const r={id:'G'+i,day,kind,actorId,visibility:'public',sourceEventIds:src.map(e=>e.id)};
  for(const e of src)publicRows.set(e.id,e);
  rows.push(r);return r;
 };
 return {publicRows,rows,add,read:(omit=new Set())=>rank(rows,publicRows,4,omit)};
}
test('today and yesterday only; most recent true public grounds per actor before the three-person cap',()=>{
 const s=scene();s.add(1,1);s.add(2,2);s.add(3,3,2);const a=s.add(4,4,3);s.add(5,4);const latest=s.add(4,4,3,'repeatedDeferral');s.add(6,5);
 assert.deepEqual([...s.read()].map(r=>r.actorId),[4,5,3]);assert.equal(s.read()[0].id,latest.id);assert(s.read()[0].id!==a.id);
 assert.deepEqual([...s.read(new Set([4]))].map(r=>r.actorId),[5,3]);
});
test('discard unlogged, private, future, mismatched actor, wrong observation and fake dates',()=>{
 for(const change of [
  (s,r)=>s.publicRows.delete(r.sourceEventIds[0]),(s,r)=>s.publicRows.get(r.sourceEventIds[1]).visibility='private',
  (s,r)=>s.publicRows.get(r.sourceEventIds[0]).day=5,(s,r)=>s.publicRows.get(r.sourceEventIds[1]).speakerId=99,
  (s,r)=>r.kind='explainedChange',(s,r)=>r.visibility='private',(s,r)=>r.day=3
 ]){const s=scene(),r=s.add(3,4);change(s,r);assert.equal(s.read().length,0,String(change));}
});

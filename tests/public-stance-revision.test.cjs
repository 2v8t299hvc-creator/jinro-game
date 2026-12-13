const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const h=fs.readFileSync(new URL('../index.html', 'file://'+__filename),'utf8');
const revise=vm.runInNewContext(h.slice(h.indexOf('function q902PublicRevisions'),h.indexOf('function q4EvaluationRows'))+';q902PublicRevisions',{graySpecificReason:e=>e.evidence?.some(x=>x.source?.snapshot||x.type==='publicBreakdown')});
const row=(id,direction,extra={})=>({id,speakerId:'a',day:2,phase:'day',visibility:'public',stance:{issue:'wolf',subjectId:'b',direction},...extra});
const report={source:{collection:'seerResults',snapshot:{day:2,seerId:'k',targetId:'b',black:false}}};
const remove=(rows,known=rows)=>[...revise(rows,2,new Set(known.map(e=>e.id)),e=>e.stance)];
test('a public concrete reversal prevents a stale disagreement, without changing statement history',()=>{
 const old=row('e1','affirm'),next=row('e2','deny',{evidence:[report]});
 assert.deepEqual(remove([old,next]),['e1']);
 assert.equal(old.stance.direction,'affirm');assert.equal(next.stance.direction,'deny');
});
test('vague, wrong target, wrong author, private evidence and unobserved reversals do not erase disagreements',()=>{
 const old=row('e1','affirm');
 for(const next of [row('e2','deny'),row('e2','deny',{speakerId:'c',evidence:[report]}),row('e2','deny',{stance:{issue:'wolf',subjectId:'c',direction:'deny'},evidence:[report]}),row('e2','deny',{evidence:[{...report,visibility:'private'}]}),row('e2','deny',{evidence:[{source:{...report.source,snapshot:{...report.source.snapshot,visibility:'private'}}}]})])assert.deepEqual(remove([old,next]),[]);
 assert.deepEqual(remove([old,row('e2','deny',{evidence:[report]})],[old]),[]);
});

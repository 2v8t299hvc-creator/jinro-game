const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const take=(start,end)=>html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)));
const report=(seerId,targetId,black,day=2,visibility='public')=>({seerId,targetId,black,day,visibility});
const flow={domain:'execution',proposalKind:'black',targets:[3],publicGrounds:[{type:'reportedResult',visibility:'public',source:{collection:'seerResults',snapshot:report(1,3,true)}}]};
function scene(){
 const state={day:2,publicRecords:{seerResults:[report(1,3,true)],mediumResults:[]},players:[1,2,3,4].map(id=>({id,alive:true,claimed:id<3?'seer':null}))};
 for(const p of state.players)Object.defineProperty(p,'role',{get(){throw Error('hidden role inspected')}});
 let whiteTrusted=false,brokenReason;
 const parts=take('function roleTrustPublicContext(','function computeObserverRoleTrust(')+take('function q812ExecutionFlowAllowed(','const q85PolicyCandidates=q4PolicyCandidates;')+
  take('function q842FreshBlackFacts(', 'function q85Purpose(p,c){');
 const vmContext={state,solvePublicTruth(){const records=vmContext.state.publicRecords;
  const broken=new Map();if(brokenReason&&records.seerResults.some(r=>r.seerId===1&&r.targetId===4&&r.black===true))broken.set(1,['public contradiction']);
  return {broken,confirmed:new Map(whiteTrusted?[[2,'seer']]:[])};
 },publiclyKnownRoleFor:(id,m)=>m.get(id),q4PolicyOf:e=>e.flow,hostile:p=>p.hostile,grayCoreEvents:()=>[],grayKnownEventIds:()=>new Set(),buildPublicExecutionEvaluation:()=>({keep:{active:false}})};
 const run=vm.runInNewContext(parts+';({allow:q812EndorsementAllowed,facts:q842FreshBlackFacts})',vmContext);
 return {state,prove(){whiteTrusted=true},break(){brokenReason=true},ok:(command='agree',given=flow,hostile=false)=>run.allow({hostile},{command,flow:given}),facts:run.facts};
}
test('old black proposal loses fresh village endorsement when the public source is discredited',()=>{
 const t=scene();assert(t.ok());
 t.break();t.state.publicRecords.seerResults.push(report(1,4,true,2,'private'),report(1,4,true,3));
 assert(t.ok());assert(!t.facts().broken.has(1));
 t.state.publicRecords.seerResults.push(report(1,4,true));assert(!t.ok());assert(!t.ok('propose'));
 for(const command of ['rebut','question','answer'])assert(t.ok(command));
 assert(t.ok('agree',flow,true)); // Existing hostile motives are not rewritten.
});
test('a verified white defeats black as a reason, not every other execution policy',()=>{
 const t=scene();t.state.publicRecords.seerResults.push(report(2,3,false));assert(t.ok());
 t.prove();const rows=t.state.publicRecords.seerResults;rows[1].visibility='private';assert(t.ok());
 rows[1].visibility='public';rows[1].day=3;assert(t.ok());
 rows[1].day=2;assert(!t.ok());
 assert(t.ok('propose',{...flow,proposalKind:'grayEvidence'}));
 rows.push(report(2,3,true));assert(t.ok());
 assert.equal(t.state.publicRecords.seerResults.length,3);
});

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const f=html.slice(html.indexOf('function buildPublicExecutionEvaluation('),html.indexOf('// 対象・主張・公開根拠の同一性'));
const kills=html.slice(html.indexOf('function divinationKillsFox('),html.indexOf('function openingPublicDeaths('));
function compare({day=3,opening=1,extra=[],whites=[3,5],seerId=1,readDay=2,visible='public',isBroken=false,whiteRole='seer',counts={wolf:3,fox:1}}={}){
 const people=Array.from({length:8},(_,id)=>({id,name:'P'+id,alive:id<6,claimed:null}));
 for(const p of people)for(const field of ['role','seerResults','intuitions'])Object.defineProperty(p,field,{get(){throw Error('hidden '+field)}});
 const proof=whiteRole==='medium'?new Map([[1,'seer'],[2,'medium']]):new Map([[1,'seer']]);
 const row=(actor,targetId,black,day=2,visibility='public',isMedium=false)=>{const record={targetId,black,day,visibility,[isMedium?'mediumId':'seerId']:actor};return {record,source:{collection:isMedium?'mediumResults':'seerResults',snapshot:{...record}}};};
 const firm=[row(1,4,true),row(1,6,true),row(1,7,true)];
 const white=whites.map(targetId=>row(seerId,targetId,false,readDay,visible,whiteRole==='medium'));
 const context={people,counts,knownVillageIds:new Set([0,1,2]),broken:isBroken?new Map([[seerId,['破綻']]]):new Map(),
  confirmed:proof,seerRows:[...firm,...(whiteRole==='seer'?white:[]),...extra.map(([actor,id,black])=>row(actor,id,black))],mediumRows:whiteRole==='medium'?white:[]};
 const sb={state:{day,openingRulesVersion:opening,publicRoleCounts:counts},publiclyKnownRoleFor:(id,m)=>m.get(id),byId:id=>people[id],buildSpeechPublicInformation:()=>({context,roles:{roles:{seer:{1:{score:100,status:'true'},2:{score:70,status:'false'}}}}})};
 return vm.runInNewContext(kills+f+';buildExecutionSpeechCandidates({id:0})',sb);
}
test('verified post-night whites can free the confirmed final wolf from keep, only after every possible fox target is ruled out',()=>{
 let t=compare();assert.equal(t.evaluation.fox.possible,false);
 assert.equal(t.evaluation.keep.reason,'noFoxPossible');
 assert.deepEqual([...t.evaluation.fox.candidateIds],[]);
 assert.equal(t.topics.some(x=>x.variant==='wolfKeep'),false);
 assert.equal(t.topics.find(x=>x.variant==='lynchProposal')?.targetId,4);
 t=compare({whites:[3]});assert.deepEqual([...t.evaluation.fox.candidateIds],[5]);assert.equal(t.evaluation.keep.active,true);assert.equal(t.topics.some(x=>x.variant==='lynchProposal'),false);
});
test('unproven, private, future, medium and legacy nonlethal opening whites never exclude a fox',()=>{
 for(const variant of [{seerId:2},{seerId:2,isBroken:true},{visible:'private'},{visible:'internal'},{readDay:4},{readDay:1,opening:0},{seerId:2,whiteRole:'medium'}]){
  const t=compare(variant);assert.deepEqual([...t.evaluation.fox.candidateIds],[3,5],JSON.stringify(variant));assert.equal(t.evaluation.keep.active,true);
 }
 assert.equal(compare({opening:1,readDay:1}).evaluation.keep.reason,'noFoxPossible');
 const conflict=compare({extra:[[1,3,true]]});assert.equal(conflict.evaluation.remainingWolves.consistent,false);assert.deepEqual([...conflict.evaluation.fox.candidateIds],[3]);
});

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const contested=vm.runInNewContext(html.slice(html.indexOf('function q867ContestedBlack('),html.indexOf('const quality4PolicyCandidates=q4PolicyCandidates;'))+';q867ContestedBlack',{publiclyKnownRoleFor:(id,m)=>m.get(id)});
const P=[1,2,3,4].map(id=>({id,alive:true,claimed:id<=2?'seer':null,get role(){throw Error('hidden role access')}}));
const report=(id,black,index,patch={},src={})=>{const record={seerId:id,black,targetId:3,day:2,...patch};return {record,source:{collection:'seerResults',index,snapshot:{...record},...src}}};
const b=report(1,true,0),w=report(2,false,1);
const ground=[{type:'reportedResult',visibility:'public',source:b.source}];
function withBoard(rows=[b,w],patch={},scores={}){return {context:{people:P,confirmed:new Map(),broken:new Map(),seerRows:rows,...patch},roles:{roles:{seer:{1:{score:63},2:{score:60},...scores}}}};}
test('similarly credible opposing public claims lower only black-only village case',()=>{
 assert(contested({id:4},ground,withBoard(),2));
 assert(contested({id:4},ground,withBoard([b,report(2,false,1,{day:1})]),2));
 assert(!contested({id:1},ground,withBoard(),2));
 assert(!contested({id:4},[...ground,{type:'publicBehaviorObservation',visibility:'public'}],withBoard(),2));
 assert(!contested({id:4},ground,withBoard([b]),2));
 assert(!contested({id:4},ground,withBoard(undefined,{confirmed:new Map([[1,'seer']])}),2));
});
test('do not use private, future, fake-vetted, wrong subject or tied-internally contradictory whites',()=>{
 for(const altered of [
  report(2,false,1,{visibility:'private'}),report(2,false,1,{day:3}),report(2,false,1,{targetId:4}),
  report(2,false,1,{}, {visibility:'private'}),report(2,false,-1),report(2,false,1,{}, {snapshot:{...w.record,visibility:'private'}}),
  report(2,false,1,{}, {snapshot:{...w.record,day:1}}),report(2,false,1,{}, {collection:'mediumResults'})
 ])assert(!contested({id:4},ground,withBoard([b,altered]),2));
 assert(!contested({id:4},ground,withBoard([b,w,report(2,true,2)]),2));
 assert(!contested({id:4},ground,withBoard([w]),2));
 assert(!contested({id:4},ground,withBoard(undefined,{broken:new Map([[2,['x']]])}),2));
 for(const role of [{score:54},{score:60,status:'false'},{score:60,status:'broken'}])assert(!contested({id:4},ground,withBoard(undefined,{},{2:role}),2));
 assert(!contested({id:4},ground,withBoard(undefined,{people:P.map(p=>p.id===2?{id:2,alive:false,claimed:'seer'}:p)}),2));
});
test('actual village endorsement waits on a public comparable split unless other grounded behavior remains live',()=>{
 const slice=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
 let pub=withBoard(),fresh=false,behaviorOpen=true;
 const ctx={state:{day:2},buildSpeechPublicInformation:()=>pub,buildPublicExecutionEvaluation:()=>({keep:{active:false}}),
   q4PolicyOf:e=>e.flow,hostile:p=>p.hostile,q812ExecutionFlowAllowed:()=>true,q842BlackGroundAllowed:()=>true,
   q867ContestedBlack:contested,q858PublicGrayEvents:e=>e,grayCoreEvents:()=>[],
   grayKnownEventIds:()=>new Set(),q827OpenGrayObservation:()=>behaviorOpen};
 const ok=vm.runInNewContext(slice('function q887BlackAssentAllowed(','function q843PublicRetractionProof(')+';q812EndorsementAllowed',ctx);
 const f={proposalKind:'black',domain:'execution',selection:'person',targets:[3],publicGrounds:ground};
 const can=(command,flow=f,p={id:4})=>ok(p,{command,flow});
 assert.equal(can('agree'),false);
 for(const cmd of ['question','rebut','answer','propose'])assert(can(cmd));
 assert(can('agree',f,{id:4,hostile:true}));
 assert(can('agree',f,{id:1}));
 const both={...f,publicGrounds:[...ground,{type:'publicBehaviorObservation',visibility:'public',snapshot:{kind:'repeatedDeferral',actorId:3}}]};
 assert(can('agree',both));behaviorOpen=false;assert(!can('agree',both));
 pub=withBoard([b,{...w,record:{...w.record,visibility:'private'}}]);assert(can('agree'));
 pub=withBoard([b,w],{},{2:{score:44}});assert(can('agree'));
 pub=withBoard([b,w],{confirmed:new Map([[1,'seer']])});assert(can('agree'));
});

test('village morning speeches hold a disputed black-only recommendation without changing the execution ranking',()=>{
 const f=html.slice(html.indexOf('function buildExecutionSpeechCandidates('),html.indexOf('// 対象・主張・公開根拠の同一性'));
 const black={targetId:3,tier:1,score:63,reason:'黒が出た',certainty:'inferred',evidence:[{type:'credibleSeerBlack',visibility:'public',source:b.source}]};
 const proven={targetId:5,tier:3,score:100,reason:'公開確定',certainty:'confirmedWolf',evidence:[]};
 const map={candidates:[black,proven],keep:{active:false},remainingWolves:{},fox:{possible:true}};
 let pub=withBoard();
 const fn=vm.runInNewContext(f+';buildExecutionSpeechCandidates',{state:{day:2},byId:id=>({name:''+id}),hostile:o=>o.hostile,
   buildPublicExecutionEvaluation:()=>map,buildSpeechPublicInformation:()=>pub,q867ContestedBlack:contested});
 const targets=(opts={})=>[...fn({id:4,...opts}).topics].map(x=>x.targetId);
 assert.deepEqual(targets(),[5]);assert.deepEqual(targets({hostile:true}),[3,5]);
 assert.equal(fn({id:4}).evaluation,map);
 pub=withBoard([b]);assert.deepEqual(targets(),[3,5]);
 pub=withBoard([b,{...w,record:{...w.record,visibility:'private'}}]);assert.deepEqual(targets(),[3,5]);
 pub=withBoard([b,w],{},{2:{score:44}});assert.deepEqual(targets(),[3,5]);
});

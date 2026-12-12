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

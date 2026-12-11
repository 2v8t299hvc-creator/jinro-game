const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const slice=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)+1));
const rule=vm.runInNewContext(slice('function publicExecutionFoxRule(','function renderExecutionKeepWarning(')+';publicExecutionFoxRule');
test('execution confirmation uses only public starting setup, with no target or present role count',()=>{
 const counts={fox:1,get wolf(){throw Error('wolf count consulted');},get remainingFoxes(){throw Error('remaining foxes consulted');}};
 const note=rule(counts);
 assert.equal(note,'妖狐が生存したまま人狼が全滅すると、妖狐の勝利になります。');
 for(const id of [0,4,7,11])assert.equal(rule(counts,{targetId:id,isLastWolf:id===4}),note);
 assert.equal(rule({fox:0}),'');assert.equal(rule(null),'');
 const render=slice('function renderExecutionKeepWarning(', '// The three newest reactions');
 assert.doesNotMatch(render,/buildPublicExecutionEvaluation|targetId|\.players|byId\(/);
});
test('hidden, future, or invalid black reports cannot make a publicly known final wolf',()=>{
 const roleMap=new Map([[1,'seer']]),people=Array.from({length:8},(_,id)=>({id,alive:id<6,claimed:id===1?'seer':null}));
 const make=(targetId,day,visibility,black=true)=>({record:{seerId:1,targetId,day,visibility,black},source:{collection:'seerResults'}});
 const context={people,counts:{wolf:3,fox:1},knownVillageIds:new Set([1]),broken:new Map(),confirmed:roleMap,mediumRows:[]};
 const calc=vm.runInNewContext(slice('function buildPublicExecutionEvaluation(','function buildExecutionSpeechCandidates(')+';buildPublicExecutionEvaluation',{
  state:{day:3},buildSpeechPublicInformation:()=>({context,roles:{roles:{seer:{1:{score:100}}}}}),publiclyKnownRoleFor:(id,m)=>m.get(id),byId:id=>({name:'P'+id})
 });
 for(const row of [make(4,3,'private'),make(4,4,'public'),make(4,3,'public',null),make(4,0,'public'),{...make(4,3,'public'),source:{visibility:'private'}}]){
  context.seerRows=[make(6,2,'public'),make(7,2,'public'),row];const e=calc({id:0});assert.equal(e.remainingWolves.exactOne,false);assert.equal(e.keep.keepId,null);
 }
 context.seerRows=[make(6,2,'public'),make(7,2,'public'),make(4,3,'public')];
 assert.equal(calc({id:0}).keep.keepId,4);
});

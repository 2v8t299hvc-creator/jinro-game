const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const slice=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)+1));
const note=vm.runInNewContext(slice('function publicExecutionKeepWarning(','function renderExecutionKeepWarning(')+';publicExecutionKeepWarning');
test('execution warning distinguishes wolf-keep from a general endgame risk without blocking execution',()=>{
 const make=()=>({remainingWolves:{consistent:true,exactOne:true},fox:{possible:true},keep:{keepId:4,active:true}});
 const safe=make();assert.match(note(4,safe),/最後の人狼.*妖狐の勝利.*別の候補/);
 const urgent=make();urgent.keep.active=false;assert.match(note(4,urgent),/妖狐の勝利/);assert.doesNotMatch(note(4,urgent),/別の候補/);
 for(const variant of [s=>s.remainingWolves.consistent=false,s=>s.remainingWolves.exactOne=false,s=>s.fox.possible=false,s=>s.keep.keepId=7]){const s=make();variant(s);assert.equal(note(4,s),'');}
});
test('hidden, future, or invalid black reports cannot make a publicly known final wolf',()=>{
 const roleMap=new Map([[1,'seer']]),people=Array.from({length:8},(_,id)=>({id,alive:id<6,claimed:id===1?'seer':null}));
 const make=(targetId,day,visibility,black=true)=>({record:{seerId:1,targetId,day,visibility,black},source:{collection:'seerResults'}});
 const context={people,counts:{wolf:3,fox:1},knownVillageIds:new Set([1]),broken:new Map(),confirmed:roleMap,mediumRows:[]};
 const calc=vm.runInNewContext(slice('function buildPublicExecutionEvaluation(','function buildExecutionSpeechCandidates(')+';buildPublicExecutionEvaluation',{
  state:{day:3},buildSpeechPublicInformation:()=>({context,roles:{roles:{seer:{1:{score:100}}}}}),publiclyKnownRoleFor:(id,m)=>m.get(id),byId:id=>({name:'P'+id})
 });
 for(const row of [make(4,3,'private'),make(4,4,'public'),make(4,3,'public',null),make(4,0,'public'),{...make(4,3,'public'),source:{visibility:'private'}}]){
  context.seerRows=[make(6,2,'public'),make(7,2,'public'),row];const e=calc({id:0});assert.equal(e.remainingWolves.exactOne,false);assert.equal(note(4,e),'');
 }
 context.seerRows=[make(6,2,'public'),make(7,2,'public'),make(4,3,'public')];
 assert.match(note(4,calc({id:0})),/妖狐の勝利/);
});

const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const block=html.slice(html.indexOf('function preferredSeerTargets('),html.indexOf('// 襲撃の評価'));
function setup(){
 const mk=(id,claimed=null,alive=true)=>({id,claimed,alive,get role(){throw Error('private role must stay unread')}});
 const people=[mk(1,'seer'),mk(2,'seer',false),mk(3,'seer',false),mk(4),mk(5),mk(6),mk(7,'cat')];
 const row=(seerId,targetId)=>({record:{seerId,targetId,day:2,black:false},source:{visibility:'public'}});
 const context={confirmed:new Map(),broken:new Map([[2,['公開破綻']]]),seerRows:[row(2,4),row(3,5)],people};
 const state={day:3,publicRecords:{seerResults:context.seerRows.map(x=>x.record)}};
 const scope={state,living:()=>people.filter(x=>x.alive),getPublicConfirmations:()=>context.confirmed,isProtectedSeerTarget:p=>context.confirmed.has(p.id),
  roleTrustPublicContext:current=>{assert.equal(current,true);return context;},randomChoice:p=>p.map(x=>x.id)};
 const auto=vm.runInNewContext(block+';autoSeerTarget',scope);
 return {context,people,auto:(p=people[0],a=[])=>[...auto(p,a)]};
}
test('COM night search does not treat publicly broken seer results as covering their one target',()=>{
 const t=setup();
 assert.deepEqual(t.auto(),[4,6]);
 assert.deepEqual(t.auto(undefined,[{target:4}]),[6]);
 t.context.confirmed.set(4,'resonator');assert.deepEqual(t.auto(),[6]);
});
test('an unbroken published result still counts after the reporting seer dies',()=>{
 const t=setup();t.context.broken.clear();assert.deepEqual(t.auto(),[6]);
 t.context.broken.set(3,['公開破綻']);assert.deepEqual(t.auto(),[5,6]);
});
test('ordinary preference for the player or an unclaimed COM remains intact',()=>{
 const t=setup();assert.deepEqual(t.auto({id:1,claimed:'seer',isSelf:true}),[6]);
 assert.deepEqual(t.auto({id:1,claimed:null}),[6]);
});

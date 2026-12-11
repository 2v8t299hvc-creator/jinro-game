const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const slice=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const scope=vm.runInNewContext(slice('function q819SeerSplits(', 'function q819SeerComparisonHTML(')+slice('function q830ScopeSeerQuestion(', 'const q85Candidates=')+';q830ScopeSeerQuestion');
const people=[{id:1,claimed:'seer',alive:true},{id:2,claimed:'seer',alive:true},{id:3,alive:true},{id:4,alive:true}];
const r=(seerId,targetId,black,day=4,visibility='public',source='public')=>({record:{seerId,targetId,black,day,visibility},source:{visibility:source}});
const pub=(seerRows=[],extras={})=>({people,day:4,broken:new Map(),seerRows,...extras});
test('clear and broad questions coexist: only a recent public split between viable living seers changes the scope',()=>{
 const b=r(1,3,true);
 assert.equal(scope(pub([b,r(2,4,false)])),false);
 assert.equal(scope(pub([b,r(2,3,true)])),false);
 assert.equal(scope(pub([b,r(2,3,false)])),true);
 assert.equal(scope(pub([b,r(2,3,false,2)])),true);
 assert.equal(scope(pub([r(1,3,true,1),r(2,3,false,2)])),false);
 assert.equal(scope(pub([b,r(2,3,false,5)])),false);
 assert.equal(scope(pub([b,r(2,3,false,4,'private')])),false);
 assert.equal(scope(pub([b,r(2,3,false,4,'public','private')])),false);
 assert.equal(scope(pub([b,r(2,3,false)],{broken:new Map([[2,[]]])})),false);
 assert.equal(scope(pub([b,r(2,3,false)],{people:people.map(p=>p.id===2||p.id===3?{...p,alive:false}:p)})),false);
});
test('two deaths justify a role question only with a meaningful public comparison',()=>{
 assert.equal(scope(pub(),{deathIds:[0,1]},true),true);
 assert.equal(scope(pub(),{deathIds:[0,1]},false),false);
 assert.equal(scope(pub(),{deathIds:[0]},true),false);
});

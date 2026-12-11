const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),start=html.indexOf('function q832OpeningBlackReply('),end=html.indexOf('// This can quote',start);
const allowed=vm.runInNewContext(html.slice(start,end)+';q832OpeningBlackReply',{});
function scene(){
 const black={seerId:1,targetId:3,day:1,black:true},white={seerId:2,targetId:3,day:1,black:false};
 const e={id:'D1',day:1},facts={targetId:3,proponentId:4,seerId:1,day:1},proof={record:white,source:{collection:'seerResults'}};
 const context={day:1,phase:'day',publicRecords:{seerResults:[black,white]}};
 const pub={context:{people:[{id:1,alive:true,claimed:'seer'},{id:2,alive:true,claimed:'seer'},{id:3,alive:true}]},roles:{roles:{seer:{1:{status:'possible'},2:{status:'possible'}}}}};
 const map=new Map([[e.id,e]]);
 return {black,white,context,e,facts,proof,pub,map,check:()=>allowed(context,e,facts,proof,pub,map)};
}
test('only a first-day public black proposal with a real opposing white gets a new reply',()=>{
 assert(scene().check());
 for(const invalid of [
  s=>s.context.phase='night',s=>s.e.day=2,s=>s.map.clear(),s=>s.white.visibility='private',
  s=>s.white.day=2,s=>s.white.seerId=1,s=>s.white.targetId=4,s=>s.white.black=true,s=>s.black.visibility='private',
  s=>s.black.day=2,s=>s.context.publicRecords.seerResults=[s.black],s=>s.pub.roles.roles.seer[1].status='true',
  s=>s.pub.roles.roles.seer[2].status='broken',s=>s.pub.context.people[1].alive=false,s=>s.pub.context.people[2].alive=false,
 ]){const s=scene();invalid(s);assert.equal(s.check(),false);}
});

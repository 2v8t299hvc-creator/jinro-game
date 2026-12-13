const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),text=html.slice(html.indexOf('function q905PublicGuardSeers('),html.indexOf('function q4ReviewConditions('));
const f={day:2,slots:5,counts:{wolf:3,medium:1,seer:1,fox:1},livingIds:[1,2,3,4,5,6],brokenIds:[],confirmed:[],claims:[{id:2,role:'seer'},{id:3,role:'seer'},{id:4,role:'medium'}]};
const pub={context:{people:f.livingIds.map(id=>({id,alive:true,claimed:f.claims.find(c=>c.id===id)?.role})),mediumRows:[]},people:{people:{}},roles:{roles:{medium:{}}}};
const {guard,policies}=vm.runInNewContext(text+';({guard:q905PublicGuardSeers,policies:q4PolicyCandidates})',{
 buildPublicExecutionEvaluation:()=>({keep:null}),hypothesisBias:()=>0,personalityProfile:()=>null,
 q4PolicyMotive:()=>({bonus:0}),q4PolicyDescriptor:()=>({}),q4ReviewConditions:()=>[],clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),state:{},
 q845OtherGuard:(people,facts,accept=()=>true)=>people.filter(p=>p.claimed==='medium'&&accept(p)).map(p=>({p,kind:'mediumClaim'}))[0]
});
test('guard subjects are invariant to observers’ private role trust and keep legitimate public forks',()=>{
 const get=roles=>policies({id:1},pub,{id:'b',facts:f},{roles,people:{people:{}}},null,{}).filter(c=>c.domain==='guard').map(({action,targets,selection})=>[action,[...targets],selection]);
 const privateSelf={get roles(){throw Error('private role trust accessed')}};
 assert.deepEqual(JSON.parse(JSON.stringify(get(privateSelf))),[['guardSeer',[2,3],'pool'],['guardOther',[4],'person']]);
 assert.deepEqual([...guard({...f,brokenIds:[3]})],[2]);
 assert.deepEqual([...guard({...f,confirmed:[{id:3,role:'seer'}]})],[3]);
 assert.deepEqual([...guard({...f,livingIds:[1,4,5,6]})],[]);
 assert.deepEqual([...guard({...f,confirmed:[{id:2,role:'resonator'}]})],[2,3]);
});

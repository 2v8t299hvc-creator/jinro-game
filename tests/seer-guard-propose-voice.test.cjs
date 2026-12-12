const T=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const code=html.slice(html.indexOf('// Scope is the public proposal'),html.indexOf('const q84PreviousFlow='));
const {subject,voice}=vm.runInNewContext(code+';({subject:q888SeerGuardSubject,voice:q888SeerGuardVoice})');
const ids=['joshua','geode','albert','momiji','kaede','francois','melbon','milk','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','wanunu_iii','naminami'];
const p={id:4,get role(){throw Error('secret');}},f={domain:'guard',action:'guardSeer',selection:'pool',targets:[2,3]},b={livingIds:[2,3,4],brokenIds:[],claims:[{id:2,role:'seer'},{id:3,role:'seer'}]},name=id=>id===2?'ルカ':'ポチ';
T('public claim and proposal scope, without role certainty or leaking names from a pool',()=>{
 const pool=subject(p,f,b,name);
 A.equal(pool.pool,true);A.equal(pool.who,null);
 A.equal(subject(p,{...f,targets:[2]},b,name),null);
 A.equal(subject(p,f,{...b,claims:[...b.claims,{id:4,role:'seer'}]},name),null);
 A.equal(subject(p,f,{...b,claims:[...b.claims,{id:4,role:'seer'}],brokenIds:[4]},name).pool,true);
 const named={...f,targets:[2],selection:'person'};
 A.equal(subject(p,named,b,name).who,'ルカ');
 A.equal(subject({id:2},named,b,name).self,true);
 for(const board of [{...b,livingIds:[3]},{...b,claims:[{id:2,role:'medium'}]},{...b,brokenIds:[2]},null])A.equal(subject(p,named,board,name),null);
 A.equal(subject(p,{...f,selection:'person'},b,name),null);
 A.equal(subject(p,{...f,action:'guardOther'},b,name),null);
 for(const mode of [pool,subject(p,named,b,name)]){
  const lines=ids.map(id=>voice(id,mode));A.equal(new Set(lines).size,19);
  for(const line of lines){
   A.match(line,/明日|あした|次|もう一晩|続き|つづき/);
   A.doesNotMatch(line,/騎士|真確定|LW|最後の狼|必ず|ポチ/);
   A.equal(line.includes('ルカ'),!mode.pool);
  }
 }
});

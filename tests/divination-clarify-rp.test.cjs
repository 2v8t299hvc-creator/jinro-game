const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const start=html.indexOf('function q876ClarifyVoice('),end=html.indexOf('// This is a tactical hold',start);
const {voice,render}=vm.runInNewContext(html.slice(start,end)+';({voice:q876ClarifyVoice,render:q85DivinationText})',
 {state:{phase:'day',day:1,players:[]},q85Allowed:c=>c.valid,q844DivinationText:(_,c)=>c.exact||'',morningName:()=> '候補者',q84Young:()=>false});
test('19 distinct requests for a clarifying divination add no claimed roles, reports or nonexistent evidence',()=>{
 const ids=['kaede','momiji','melbon','milk','wanunu_iii','joshua','geode','albert','francois','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','naminami'];
 const lines=ids.map(characterId=>render({characterId,get role(){throw Error('read hidden role')}},{valid:true,topic:{details:{reason85:'clarifyView'}}}));
 assert.equal(new Set(lines).size,19);
 for(const t of lines){assert.match(t,/候補者.*(占|うらな|判定)/);assert.doesNotMatch(t,/狼|狐|白確|黒確|真確|役職/);}
 assert.match(voice('yamato','候補者'),/拙者/);
});
test('checked white/black quotes and the other actual reasons retain rendering precedence',()=>{
 const p={characterId:'rixis'},c={valid:true,topic:{details:{reason85:'clarifyView'}}};assert.equal(render(p,{...c,exact:'既存の白黒引用'}),'既存の白黒引用');
 assert.equal(render(p,{...c,valid:false}),'');
 for(const [reason,msg] of [['compareResults','割れている'],['checkSuspicion','疑っている'],['lookForFox','狐を狙って']]){
  assert(render(p,{...c,topic:{details:{reason85:reason}}}).includes(msg));
 }
});

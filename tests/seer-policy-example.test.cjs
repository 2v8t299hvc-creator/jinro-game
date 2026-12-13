const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const voice=vm.runInNewContext(html.slice(html.indexOf('function q901CompareSeerVoice('),html.indexOf('const q8PreviousFlow='))+';q901CompareSeerVoice');
const cast=['kaede','momiji','melbon','milk','wanunu_iii','joshua','geode','albert','francois','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','naminami'];
test('19 seer comparison voices ask specific questions, and only execution proposals mention the execution process',()=>{
 for(const domain of ['execution','information']){
  const lines=cast.map(id=>voice(id,domain));assert.equal(new Set(lines).size,19);
  for(const line of lines){
   assert.match(line,/占い|うらない/);assert.doesNotMatch(line,/本物確定|LW|最後の狼|昨日|人狼だ/);
   if(domain==='execution')assert.match(line,/処刑|吊り|つる人|きょうどうする/);
   else assert.doesNotMatch(line,/処刑|吊り|つる人/);
  }
 }
 assert.match(voice('henry','information'),/占われた人/);
 assert.match(voice('albert','information'),/結果と.*理由を分けて/);
 assert.match(voice('max','information'),/何が分かると思ったのか/);
 assert.match(html,/if\(f\.action==='seerCompare'\)return q901CompareSeerVoice\(observer.characterId,f.domain\)/);
});

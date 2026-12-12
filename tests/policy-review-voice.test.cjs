const test=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('index.html','utf8'), from=s.indexOf('function q877PolicyQuestion('), to=s.indexOf('discussionText=',from);
const ask=vm.runInNewContext(s.slice(from,to)+';q877PolicyQuestion');
test('public review questions distinguish guard and execution in 19 voices without assuming a hidden result',()=>{
 const ids=['kaede','momiji','melbon','milk','wanunu_iii','joshua','geode','albert','francois','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','naminami'];
 for(const domain of ['execution','guard','information']){
  const lines=ids.map(k=>ask(k,'提案者',{domain,get targets(){throw Error('not needed')},get role(){throw Error('not public')}}));
  assert.equal(new Set(lines).size,19);
  for(const line of lines){
   assert.match(line,/^提案者、.*[？]/);
   assert.doesNotMatch(line,/狼|狐|黒|白|真確/);
   if(domain==='guard')assert.match(line,/護衛|守る/);
   if(domain==='execution')assert.match(line,/吊り|つる人/);
  }
 }
});

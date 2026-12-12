const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
let from=html.indexOf('const Q880_GRAY_REACTIONS='),to=html.indexOf('function q84BoardText',from);
const reaction=vm.runInNewContext(html.slice(from,to)+';q880GrayReaction');
const ids=['kaede','momiji','melbon','milk','wanunu_iii','joshua','geode','albert','francois','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','naminami'];
test('19 distinct character reactions per public stance, never identifying a role or last wolf',()=>{
 for(const direction of ['affirm','deny','neutral']){
  const replies=ids.map(characterId=>reaction({characterId,get role(){throw Error('private role')},get team(){throw Error('private team')}},direction));
  assert.equal(new Set(replies).size,19);
  for(const line of replies)assert.doesNotMatch(line,/LW|最後の狼|真確定|村確定|狐確定|狼確定|処刑する/);
 }
 assert.match(reaction({characterId:'wanunu_iii'},'deny'),/ぞ/);
 assert.match(reaction({characterId:'cortes'},'affirm'),/立場の判断とは分け/);
 assert.match(reaction({characterId:'henry'},'neutral'),/僕……/);
});
test('the visible dialogue still needs the existing grounded gray observation',()=>{
 assert.match(html,/reason=row&&q84GrayReason\(p,row\);if\(!reason\)return '';/);
 assert.match(html,/return reason\+'。'\+q880GrayReaction\(p,row.interpretation.direction\);/);
});

const test=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('index.html','utf8'), from=s.indexOf('function q878PolicyReviewFact('), to=s.indexOf('discussionText=',from);
const a=vm.runInNewContext(s.slice(from,to)+';({fact:q878PolicyReviewFact,voice:q878PolicyReviewAnswer})');
test('each public review answer names a relevant conditional reason for the actual plan',()=>{
 const cases=[
  [{domain:'execution',action:'gray',proposalKind:'black'},/判定が食い違ったら/],[{domain:'execution',action:'gray'},/発言に筋の通る説明/],
  [{action:'mediumRoll'},/霊媒の新しい結果/],[{action:'catRun'},/道連れの危険/],[{action:'broken'},/食い違いに説明/],
  [{action:'guardSeer'},/護衛候補の占い/],[{action:'guardOther'},/護衛先の優先度/],[{action:'seerCompare'},/占い先を選んだ経緯/]
 ];
 for(const [f,pattern] of cases){
  const flow={...f,get targets(){throw Error('no hidden targets')},get roles(){throw Error('no hidden roles')}};
  const text=a.voice('kaede','質問者',flow);
  assert.match(text,pattern);assert.match(text,/^質問者、……僕なら/);assert(!/LW|最後の狼|真確/.test(text));
 }
 assert.equal(a.voice('max','質問者',{action:'unknown'}),'');
 assert.match(a.voice('milk','質問者',{action:'guardSeer'}),/守ってほしい/);
 assert.notEqual(a.voice('momiji','質問者',{action:'guardOther'}),a.voice('cortes','質問者',{action:'guardOther'}));
});

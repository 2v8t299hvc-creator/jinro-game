const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('index.html','utf8');
const start=s.indexOf('function q906SpokenReportedColor'),end=s.indexOf('const beforeQualityDiscussionText',start);
const fn=vm.runInNewContext(s.slice(start,end)+';q906SpokenReportedColor');
test('tentative spoken colors name the source and target in each of 19 voices',()=>{
const ids='joshua geode albert momiji kaede francois melbon milk max cortes zaemon yamato henry dominic pattino makimura rixis wanunu_iii naminami'.split(' ');
for(const black of [true,false]){
const lines=ids.map(id=>fn(id,'（報告者）','（対象）',black));
assert.equal(new Set(lines).size,19);
lines.forEach(x=>{assert.match(x,/（報告者）.*（対象）/);assert.match(x,black?/黒|くろ/:/白|しろ/);assert.match(x,/なら|したら|信じる|であれば/);assert.doesNotMatch(x,/確定|LW|最後の狼/);});
}
});

const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),i=html.indexOf('function q907OpenSeerQuestion('),source=html.slice(i,html.indexOf('const q85Text=',i));
const voice=vm.runInNewContext(source+';q907OpenSeerQuestion');
test('An open seer question accepts positive or wary opinions without changing the requested role',()=>{
 const ids='joshua geode albert momiji kaede francois melbon milk max cortes zaemon yamato henry dominic pattino makimura rixis wanunu_iii naminami'.split(' ');
 const lines=ids.map(id=>voice(id,'（宛名）'));
 assert.equal(new Set(lines).size,19);
 for(const l of lines){assert.match(l,/（宛名）/);assert.match(l,/占い|うらない/);assert.match(l,/信じ|信用|本物|ほんもの|真に|頼れ/);assert.match(l,/怪し|あやし|引っかか|疑|気になる|うさんくさ/);assert.match(l,/？$/);}
});

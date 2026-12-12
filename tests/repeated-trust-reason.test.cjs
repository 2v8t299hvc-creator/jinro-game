const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const body=html.slice(html.indexOf('function q875StandaloneTrust('),html.indexOf('function q875TrustAllowed('));
const repeat=vm.runInNewContext(body+';q875TrustRepeat');
const p={id:1},c={command:'trust',subjectId:2},text='今日は残したい。コルテスから白が出ている。';
const row={day:3,phase:'day',speakerId:1,subjectId:2,command:'trust',replyTo:null,text};
const by=(r, candidate=c)=>repeat(p,candidate,new Map(r.map((x,i)=>[i,x])),3,text,x=>x.reversed);
test('audible same-speaker same-subject reason gets one stand-alone statement today',()=>{
 assert.equal(by([{...row,text:' '+text+' '}]),true);
 assert.equal(by([{...row,evidence:[{type:'something'}]}]),true);
 for(const change of [{speakerId:3},{subjectId:4},{day:2},{phase:'night'},{replyTo:'D7'},{visibility:'private'},{text:'別の公開理由から残したい。'}]){
   assert.equal(by([{...row,...change}]),false,JSON.stringify(change));
 }
 assert.equal(by([row],{...c,replyTo:'D8'}),false);
 assert.equal(by([]),false);
});
test('an intervening public reversal allows the speaker to return to an earlier view',()=>{
 const reversal={...row,command:'suspect',reversed:true};
 assert.equal(by([row,reversal]),false);
 assert.equal(by([reversal,row]),true);
 assert.equal(by([row,{...reversal,subjectId:4}]),true);
 assert.equal(by([row,{...reversal,visibility:'private'}]),true);
});

const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),source=html.slice(html.indexOf('function q895PublicWhite('),html.indexOf('const quality4DiscussionText'));
const {pick,voice}=vm.runInNewContext(source+';({pick:q895PublicWhite,voice:q895WhiteFoxVoice})');
const ids=['kaede','momiji','melbon','milk','wanunu_iii','joshua','geode','albert','francois','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','naminami'];
function make(){
 const record={seerId:2,targetId:3,day:2,black:false},ref={collection:'seerResults',index:0,snapshot:{...record}};
 const reply={id:'D4',day:2,phase:'day',subjectId:3,evidence:[{visibility:'public',source:ref}]},c={subjectId:3,replyTo:'D4'};
 const context={day:3,players:[{id:2},{id:3,alive:true}],publicRecords:{seerResults:[record]}},q={record,ref,reply,c,context,kills:d=>d>1};
 q.run=()=>pick(q.reply,q.c,q.context,q.kills);return q;
}
test('nineteen voices keep the fox deduction conditional on a real public white result',()=>{
 const x=make();assert.equal(x.run(),x.ref.snapshot);
 const lines=ids.map(id=>voice(id,{seer:'占いCO者',target:'対象者'}));
 assert.equal(new Set(lines).size,19);
 for(const line of lines){assert.match(line,/占いCO者/);assert.match(line,/対象者/);assert.match(line,/なら|場合|真と置く|本物だったら|真でしたら/);assert.match(line,/狐|きつね/);assert.doesNotMatch(line,/確定|LW|最後の狼/);}
});
test('no unavailable, foreign, future, black, dead-target or nonlethal opening result becomes the reason',()=>{
 for(const change of [x=>x.reply.visibility='private',x=>x.reply.phase='night',x=>x.c.replyTo='D5',x=>x.ref.snapshot.visibility='private',x=>x.record.visibility='private',
 x=>x.ref.visibility='private',x=>x.reply.evidence[0].visibility='private',x=>x.ref.index=7,x=>x.ref.collection='mediumResults',
 x=>x.context.players[1].alive=false,x=>x.ref.snapshot.targetId=4,x=>x.reply.day=1,x=>x.kills=()=>false,
 x=>{x.record.black=true;x.ref.snapshot.black=true;}]){
  const x=make();change(x);assert.equal(x.run(),null,String(change));
 }
});

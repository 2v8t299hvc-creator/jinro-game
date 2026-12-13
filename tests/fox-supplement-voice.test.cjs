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

test('only the fox conclusion is conditional, not the observable survival',()=>{
 for(const id of ids){
  const x=voice(id,{seer:'（話し手）',target:'（占い先）'});
  const i=x.search(/[。？！]/);
  assert(i>0);
  assert.match(x.slice(0,i),/（占い先）.*生きて|（占い先）.*ご無事|（占い先）.*ここにいる|（占い先）.*ピンピン/);
  const anchor=x.slice(0,i).includes('（話し手）')?/その占いが本物なら/:/（話し手）.*(?:なら|だったら)/;
  assert.match(x.slice(i+1),anchor);
  assert.doesNotMatch(x.slice(0,i),/なら|狐|きつね/);
 }
});

test('Rixis distinguishes his own public white from another claimant’s report without claiming public certainty',()=>{
 const fromSelf=voice('rixis',{seer:'俺',target:'コルテス',ownReport:true});
 assert.equal(fromSelf,'コルテスには俺が白を出した。そのあとも生きてる。俺から見れば、狐の線はないよ。');
 assert.doesNotMatch(fromSelf,/真確定|村視点|俺の占いが本物なら/);
 assert.equal(voice('rixis',{seer:'ドミニク',target:'ジオード',ownReport:false}),'ジオードは白が出たあとも生きてる。ドミニクの占いが本物なら、狐の線はない。');
 assert.match(html,/if\(white\)\{const status=.*?if\(status!=='true'&&status!=='broken'\)text=q895WhiteFoxVoice\(.*?ownReport:white\.seerId===observer\.id/);
});

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const fn=vm.runInNewContext(html.slice(html.indexOf('function q837PublicSeerSplit('),html.indexOf('function q837SeerProposalText('))+';q837PublicSeerSplit');
const players=[{id:1,claimed:'seer',alive:true},{id:2,claimed:'seer',alive:true},{id:3,claimed:null,alive:true}];
const black={day:2,seerId:1,targetId:3,black:true},white={day:2,seerId:2,targetId:3,black:false};
const flow={day:2,action:'seerCompare',targets:[1,2]};
const run=(rows,extra={},f=flow,broken=[],refs=null)=>fn({day:2,phase:'day',players,publicRecords:{seerResults:rows},...extra},f,broken,refs);
test('requires same-day opposite announced reports about the exact same living person',()=>{
 const a=run([black,white]);assert.equal(a.targetId,3);assert.equal(a.black.i,0);assert.equal(a.white.i,1);
 for(const patch of [{day:1},{day:3},{visibility:'private'},{targetId:99},{black:true},{seerId:1}])assert.equal(run([black,{...white,...patch}]),null);
 for(const ctx of [{phase:'night'},{winner:'fox'},{players:players.map(p=>p.id===3?{...p,alive:false}:p)},{players:players.map(p=>p.id===2?{...p,claimed:null}:p)}])assert.equal(run([black,white],ctx),null);
});
test('excludes broken or inconsistent seers, and never renders a record not bound to the current speech',()=>{
 assert.equal(run([black,white],{},flow,[1]),null);
 assert.equal(run([black,white,{...black,black:false}]),null);
 assert.equal(run([black,white],{},flow,[],new Set([0])),null);
 assert.equal(run([black,white],{},flow,[],new Set([0,1])).targetId,3);
 assert.equal(run([black,white],{},{...flow,action:'gray'}),null);
});
test('four in-character replies agree with the exact published disagreement without resolving the target',()=>{
 const c=qa();
 const lines=['kaede','momiji','melbon','wanunu_iii'].map(name=>c.answer({characterId:name,id:4}));
 assert.equal(new Set(lines).size,4);
 for(const line of lines){assert.match(line,/村人名/);assert.match(line,/占い甲.*(?:黒|くろ).*占い乙.*(?:白|しろ)|(?:黒|くろ).*占い甲.*(?:白|しろ).*占い乙/);assert.doesNotMatch(line,/本物|人狼だ|確定/);}
 assert.match(lines[0],/^…….*まだ早い/);assert.match(lines[1],/聞こうぜ/);assert.match(lines[2],/うかがいましょう/);assert.match(lines[3],/きかせてくれ/);
});
test('all nineteen have a single character-specific reply and a distinct next lead, without declaring either claimant true',()=>{
 const c=qa(),cast=['kaede','momiji','melbon','milk','wanunu_iii','joshua','geode','albert','francois','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','naminami'];
 const reply=id=>c.answer({characterId:id,id:4});
 assert.equal(new Set(cast.map(reply)).size,19);
 for(const id of cast){
  const line=reply(id);
  assert.match(line,/村人名/);assert.match(line,/占い甲.*(?:黒|くろ).*占い乙.*(?:白|しろ)|(?:黒|くろ).*占い甲.*(?:白|しろ).*占い乙/);
  assert.doesNotMatch(line,/^賛成。|本物|人狼だ|確定|まず、その違いを聞きたい/);
 }
 assert.match(reply('henry'),/自身の話/);assert.match(reply('rixis'),/言葉と投票/);assert.match(reply('joshua'),/どの発言/);
 assert.equal(reply('future-character'),'賛成。');
});
test('reply falls back for off-topic, private, self, unbound, broken or stale information',()=>{
 for(const change of [
  x=>x.logs.clear(), x=>x.source.day=1, x=>x.source.speakerId=4, x=>x.source.command='organize',
  x=>x.reply.recipientId=99, x=>x.reply.command='rebut',x=>x.reply.flow.action='gray',
  x=>x.source.evidence[1].visibility='private',x=>x.source.evidence[1].source.index=0,x=>x.source.evidence.pop(),
  x=>x.board.facts.brokenIds=[1],x=>x.board.facts.day=1,x=>x.rule.ok=false,
  x=>x.state.publicRecords.seerResults[1]={...white,visibility:'private'},
  x=>x.state.publicRecords.seerResults[1]={...white,day:3}
 ]){
  const c=qa();change(c);assert.equal(c.answer({characterId:'momiji',id:4}),'賛成。');
 }
 const c=qa();
 assert.equal(c.answer({id:1,characterId:'momiji'}),'賛成。');
 assert.equal(c.answer({id:3,characterId:'momiji'}),'賛成。');
 assert.equal(c.answer({id:4,isSelf:true,characterId:'momiji'}),'賛成。');
});
function qa(){
 const current={day:2,phase:'day',players:[...players,{id:4,alive:true}],
  publicRecords:{seerResults:[{...black},{...white}]}};
 const f=()=>({day:2,domain:'execution',action:'seerCompare',targets:[1,2],boardId:'board'});
 const source={id:'p',day:2,command:'propose',speakerId:7,flow:f(),evidence:[0,1].map((index)=>({type:'reportedResult',visibility:'public',source:{collection:'seerResults',index}}))};
 const reply={command:'agree',replyTo:'p',recipientId:7,flow:f()};
 const board={facts:{day:2,brokenIds:[]}},logs=new Map([['p',source]]),rule={ok:true};
 const part=html.slice(html.indexOf('function q841SeerAgreement('),html.indexOf('const q837PreviousText='));
 const check=vm.runInNewContext(part+';q841SeerAgreement',{
  state:current,q4PolicyOf:e=>e?.flow,readPublicDiscussionLog:()=>({publicReplies:logs}),classifyDiscussionRelation:()=>'support',
  discussionEvidenceValid:()=>rule.ok,q4State:()=>({boards:{board}}),q837PublicSeerSplit:fn,
  q4Name:(_,i)=>({1:'占い甲',2:'占い乙',3:'村人名'}[i])
 });
 return {answer:p=>check(p,reply,'賛成。'),logs,board,source,reply,rule,state:current};
}

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const fn=html.slice(html.indexOf('function q89ExecutionReason('),html.indexOf('const q8PreviousFlow='));
const names={1:'占いA',2:'グレーB',3:'話し手C',4:'別の人D'};
const reason=vm.runInNewContext(fn+';q89ExecutionReason',{byId:id=>names[id]?{id}:null});
const f=(kind,grounds)=>({selection:'person',targets:[2],proposalKind:kind,publicGrounds:grounds});
const report=(over={})=>({type:'reportedResult',visibility:'public',source:{collection:'seerResults',snapshot:{seerId:1,targetId:2,day:3,black:true,...over}}});
const behavior=(kind,visible='public',actorId=2)=>({type:'publicBehaviorObservation',visibility:visible,snapshot:{actorId,kind}});
const speech=(p,flow)=>reason({id:p},flow,id=>names[id]);
test('specific public black result identifies the reporter and is not asserted as role truth',()=>{
 const l=speech(3,f('black',[report()]));assert.match(l,/グレーBを処刑候補/);assert.match(l,/占いAが3日目に黒/);assert.match(l,/真かは別/);
 const own=speech(1,f('black',[report()]));assert.match(own,/自分の3日目の占い結果/);assert.match(own,/本人の説明/);assert.doesNotMatch(own,/占いAが/);
 assert.match(speech(3,f('black',[report({day:null})])),/占いAが黒/);
});
test('gray proposals distinguish changed opinion from deferral',()=>{
 const left=speech(3,f('grayEvidence',[behavior('unexplainedChange')]));assert.match(left,/グレーB.*意見を変えた理由/);
 const right=speech(3,f('grayEvidence',[behavior('repeatedDeferral')]));assert.match(right,/グレーB.*別々の質問への答えを、まだ聞けていない/);
 assert.notEqual(left,right);
});
test('no public matching fact means no named black or gray proposal',()=>{
 for(const ff of [f('black',[]),f('black',[{...report(),visibility:'private'}]),f('black',[report({targetId:4})]),f('black',[report({black:false})]),f('grayEvidence',[behavior('repeatedDeferral','private')]),f('grayEvidence',[behavior('unexplainedChange','public',4)]),f('grayEvidence',[behavior('focusedDefense')]),{selection:'pool',targets:[1,2]}]){
   const msg=speech(3,ff);assert.match(msg,/材料は足りない/);assert.doesNotMatch(msg,/グレーB|占いA|黒を出/);
 }
 assert.match(speech(2,f('black',[report()])),/材料は足りない/);
});
test('production renderer is wired to the helper',()=>{
 assert.match(html,/if\(f\.action==='gray'\)return q89ExecutionReason\(observer,f,n\)/);
 assert.doesNotThrow(()=>{for(const s of html.matchAll(/<script(?=[> ])[\s\S]*?>([\s\S]*?)<\/script>/g))new Function(s[1]);});
});

const counterFn=html.slice(html.indexOf('function q810BlackCounterFacts('),html.indexOf('function q84Plan(p,c)'));
const counterVM=({records={},young=false,seerResults=[],claimants=[]}={})=>vm.runInNewContext(counterFn+';q810BlackCounterText',{
 q84Event:id=>records[id],q4PolicyOf:e=>e?.flow??null,byId:id=>names[id]?{id,claimed:claimants.includes(id)?'seer':null}:null,state:{day:3,publicRecords:{seerResults}},
 q4Name:(p,id)=>id===p.id?'僕':names[id],q84Young:()=>young
});
const counterFixture=()=>{
 const flow={domain:'execution',selection:'person',targets:[2],proposalKind:'black',key:'valid',publicGrounds:[report()]};
 const a={id:'s',command:'propose',speakerId:4,flow};
 const c={variant:'blackQualification',command:'rebut',recipientId:4,replyTo:'s',flow:{...flow}};
 return {a,c};
};
test('black-result rebuttal challenges the proposal, not the black target',()=>{
 const {a,c}=counterFixture(),s=counterVM({records:{s:a}});
 const l=s({id:3},c);assert.match(l,/別の人D、占いAが真と決まったわけじゃない/);
 assert.match(l,/グレーBを処刑するのは早い/);
 assert.doesNotMatch(l,/処刑候補に考えたい/);
 assert.match(s({id:2},c),/僕を処刑するのは早い/);
 assert.match(counterVM({records:{s:a},young:true})({id:3},c),/ほかの話も聞きたい/);
});
test('black rebuttal is suppressed without matching public grounds, or when it challenges the speaker’s own report',()=>{
 const {a,c}=counterFixture(),s=counterVM({records:{s:a}});
 assert.equal(s({id:1},c),'');assert.equal(s({id:4},c),'');assert.equal(s({id:3},{...c,recipientId:1}),'');
 assert.equal(s({id:3},{...c,replyTo:'unknown'}),'');
 assert.equal(s({id:3},{...c,flow:{...c.flow,targets:[1]}}),'');
 const bad={...a,flow:{...a.flow,publicGrounds:[{...report(),visibility:'private'}]}};
 assert.equal(counterVM({records:{s:bad}})({id:3},c),'');
});
test('production plan gates qualifications and render dispatches before generic flow',()=>{
 assert.match(html,/if\(c.variant==='blackQualification'&&!q810BlackCounterFacts\(p,c\)\)return null/);
 const i=html.indexOf("const q84PreviousText=discussionText;");
 const j=html.indexOf("if(c.variant==='blackQualification')return q810BlackCounterText(p,c);",i);
 const k=html.indexOf('if(flow){',i);
 assert(i>=0&&i<j&&j<k);
});

test('inline reply quotes preserve original day and escape names and speech',()=>{
 const start=html.indexOf('function discussionReplyReference('),end=html.indexOf('function discussionLogHTML(',start);
 const fn=vm.runInNewContext(html.slice(start,end)+';discussionReplyReference',{
  byId:id=>id===1?{name:'話者<1>'}:null,
  escapeHtml:x=>String(x).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]))
 });
 const e={id:'D5',replyTo:'D2',speakerId:2,day:3};
 const source={id:'D2',command:'propose',speakerId:1,day:2,text:'候補 <A> & B'};
 const rows=new Map([['D2',source]]);
 const view=fn(e,rows,new Set(['D5']));
 assert.match(view,/data-quote-for="D5" open/);
 assert.match(view,/元の発言を見る.*2日目・話者&lt;1&gt;：候補 &lt;A&gt; &amp; B/);
 assert.doesNotMatch(view,/<A>/);
 assert.match(fn(e,new Map([['D2',{...source,command:'question'}]]),new Set()),/元の質問を見る/);
 assert.equal(fn(e,new Map(),new Set()),'');
 assert.equal(fn(e,rows,new Set()).includes(' open>'),false);
 assert.equal(fn({...e,speakerId:1},rows,new Set()),'');
 assert.equal(fn({...e,day:1},rows,new Set()),'');
 assert.match(html,/row\.cls==='talk'&&\s*\(row\.visibility==null\|\|row\.visibility==='public'\)&&\(event\.visibility==null\|\|event\.visibility==='public'\)/);
});

test('public last-wolf protection stops renewed role-roll plans without hiding debate or changing rival motives',()=>{
 const pure=html.slice(html.indexOf('function q812ExecutionFlowAllowed('),html.indexOf('const q85PolicyCandidates=q4PolicyCandidates;'));
 const end=html.slice(html.indexOf('function q812EndorsementAllowed('),html.indexOf('function q85Purpose(p,c){'));
 let keep={active:true,keepId:2};
 const {allow,endorse}=vm.runInNewContext(pure+end+';({allow:q812ExecutionFlowAllowed,endorse:q812EndorsementAllowed})',{
  q4PolicyOf:c=>c.flow,hostile:p=>p.hostile,buildPublicExecutionEvaluation:()=>({keep})
 });
 for(const action of ['gray','mediumRoll','catRun','seerCompare','broken']){
  const flow={action,domain:'execution',targets:[2,3]};
  assert.equal(allow(flow,keep),false);assert.equal(endorse({}, {flow,command:'propose'}),false);
  assert.equal(endorse({}, {flow,command:'agree'}),false);assert.equal(endorse({}, {flow,command:'rebut'}),true);
  assert.equal(endorse({}, {flow,command:'question'}),true);assert.equal(endorse({hostile:true},{flow,command:'propose'}),true);
  assert.equal(allow({...flow,targets:[1,3]},keep),true);
  assert.equal(allow(flow,{...keep,active:false}),true);
 }
 assert.equal(allow({action:'seerCompare',domain:'information',targets:[2,3]},keep),true);
 keep={active:false,keepId:2};assert.equal(endorse({}, {command:'agree',flow:{domain:'execution',targets:[2]}}),true);
 assert.match(html,/return q812ExecutionFlowAllowed\(c,keep\)&&/);assert.match(html,/if\(!q812EndorsementAllowed\(p,c\)\)return null/);
});

test('automatic knight guards prioritize public proof but preserve ambiguity, valid orders and personal choice',()=>{
 const start=html.indexOf('function q813GuardPool('),end=html.indexOf('function resolveNightDivinations()',start);
 const ps=[{id:1,alive:true,isSelf:false,role:'knight',claimed:null},{id:2,alive:true,role:'wolf',claimed:'seer'},{id:3,alive:true,role:'seer',claimed:null},{id:4,alive:true,role:'medium',claimed:'medium'},{id:5,alive:false,role:'seer',claimed:'seer'}];
 const board={confirmed:new Map(),broken:new Map()};
 const ctx={publiclyKnownRoleFor:(id,m)=>m.get(id),byId:id=>ps.find(p=>p.id===id),buildSpeechPublicInformation:()=>({context:board}),living:()=>ps.filter(p=>p.alive),roleLiving:()=>[ps[0]],randomChoice:a=>a.at(-1),state:{day:3,players:ps}};
 const {pool,pick}=vm.runInNewContext(html.slice(start,end)+';({pool:q813GuardPool,pick:chooseNightGuardTargets})',ctx);
 assert.deepEqual([...pool(1,ps,board)].map(x=>x.id),[2]); // One claim is not secretly exposed as a wolf.
 ps[2].claimed='seer';
 assert.deepEqual([...pool(1,ps,board)].map(x=>x.id),[2,3,4]);
 board.confirmed.set(3,'seer');assert.deepEqual([...pick()],[3]);assert.equal(ps[0].guardHistory.at(-1).target,3);
 ps[0].forcedGuardTarget=4;assert.deepEqual([...pick()],[4]);assert.equal(ps[0].forcedGuardTarget,null);
 ps[0].forcedGuardTarget=1;assert.deepEqual([...pick()],[3]);
 board.broken.set(2,true);board.confirmed.delete(3);board.confirmed.set(4,'medium');assert.deepEqual([...pick()],[4]);
 ps[0].isSelf=true;board.confirmed.set(3,'seer');assert.deepEqual([...pick()],[4]);
});

test('CO advice distinguishes limited disclosure from full requests using only current public claims',()=>{
 const start=html.indexOf('function q814CoGuide('),end=html.indexOf('function openCoMenu()',start);
 const guide=vm.runInNewContext(html.slice(start,end)+';q814CoGuide');
 const dead={alive:false,claimed:'seer'}, pending={alive:true,claimed:null};
 Object.defineProperty(pending,'role',{get(){throw Error('secret role inspected')}});
 Object.defineProperty(pending,'seerResults',{get(){throw Error('private result inspected')}});
 assert.match(guide(1,[dead,pending]),/0人.*黒を持つ.*白も含めて/);
 assert.match(guide(3,[dead,pending]),/0人.*返答なしは黒なしの確定ではありません/);
 assert.match(guide(3,[dead,pending,{alive:true,claimed:'seer',role:'wolf'}]),/生存1人.*結果を比較/);
 assert.match(html,/q814CoGuide\(state\.day,state\.players\.map\(\(\{alive,claimed\}\)/);
 assert.match(html,/function openActionSheet\(title,items,guide=''\)/);
});

test('a seer claimant gives a distinct rebuttal only when their own published white actually conflicts',()=>{
 const {a,c}=counterFixture(),o={id:3,claimed:'seer'};
 Object.defineProperty(o,'role',{get(){throw Error('secret role inspected')}});
 Object.defineProperty(o,'seerResults',{get(){throw Error('hidden results inspected')}});
 const white={seerId:3,targetId:2,black:false,day:2};
 const say=(rows,p=o)=>counterVM({records:{s:a},seerResults:rows})(p,c);
 assert.match(say([white]),/自分は2日目にグレーBへ白.*占いAの黒とは食い違っている/);
 for(const invalid of [{...white,visibility:'private'},{...white,day:9},{...white,targetId:4},{...white,black:true},{...white,seerId:1}]){
  assert.match(say([invalid]),/真と決まったわけじゃない/);
 }
 assert.doesNotMatch(say([white],{id:3,claimed:null}),/自分は2日目/);
 assert.doesNotMatch(say([white,{...white,black:true}]),/自分は2日目/);
 assert.match(html,/c\.weight\*=ownProof\?1\.4:proof\?1\.1:\.7/);
});

test('first-day CO entry uses only day, public seer count and actual living claims',()=>{
 const s=html.slice(html.indexOf('function q817OfferOpeningCo'),html.indexOf('function openCoMenu'));
 const offer=vm.runInNewContext(s+';q817OfferOpeningCo');
 const base={phase:'day',day:1,publicRoleCounts:{seer:1},players:[{alive:true,claimed:null,get role(){throw Error('private');}}]};
 assert(offer(base));assert(!offer({...base,day:2}));assert(!offer({...base,phase:'night'}));
 assert(!offer({...base,winner:'done'}));assert(!offer({...base,selectionMode:'target'}));
 assert(!offer({...base,publicRoleCounts:{seer:0}}));
 assert(!offer({...base,players:[{alive:true,claimed:'seer'}]}));assert(offer({...base,players:[{alive:false,claimed:'seer'}]}));
 assert.match(html,/\$\("#openingCoBtn"\)\.onclick=\(\)=>\{if\(q817OfferOpeningCo\(state\)\)openCoMenu\(\);\}/);
});

test('limited seer request no-response feedback is public, same-day and never assumes no black',()=>{
 const start=html.indexOf('function q814CoGuide('),end=html.indexOf('function openCoMenu()',start);
 const guide=vm.runInNewContext(html.slice(start,end)+';q814CoGuide');
 const noReply={day:1,respondentIds:[]},answered={day:1,respondentIds:[1]};
 assert.match(guide(1,[],[noReply]),/応じた人はいません.*伏せたまま議論.*役職CO → 占い師.*黒判定なしとは限りません/);
 assert.doesNotMatch(guide(2,[],[noReply]),/応じた人はいません/);
 assert.doesNotMatch(guide(1,[],[noReply,answered]),/応じた人はいません/);
 assert.doesNotMatch(guide(1,[{alive:true,claimed:'seer'}],[noReply]),/応じた人はいません/);
 assert.doesNotMatch(guide(1,[],[{day:1}]),/応じた人はいません/);
 assert.match(html,/【黒出し占い師CO】呼びかけに応じた人はいません。黒判定がないと決まったわけではありません。/);
});

test('seer comparison groups public opposite reports by living target and never consults private fields',()=>{
 const start=html.indexOf('function q819SeerSplits('),end=html.indexOf('function renderClaimBoard()',start);
 const [splits,render]=vm.runInNewContext(html.slice(start,end)+';[q819SeerSplits,q819SeerComparisonHTML]',{
  escapeHtml:s=>s.replace(/</g,'&lt;').replace(/>/g,'&gt;')});
 const people=[{id:1,name:'占A',alive:true},{id:2,name:'占B',alive:true},{id:3,name:'対象<丙>',alive:true},{id:4,name:'死亡',alive:false}];
 for(const p of people){Object.defineProperty(p,'role',{get(){throw Error('private role')}});Object.defineProperty(p,'seerResults',{get(){throw Error('private row')}});}
 const seers=people.slice(0,2), b={seerId:1,targetId:3,day:1,black:true}, w={seerId:2,targetId:3,day:2,black:false};
 assert.equal(splits(people,seers,[b,{...w,visibility:'private'}],2).length,0);
 assert.equal(splits(people,seers,[b,{...w,day:3}],2).length,0);
 assert.equal(splits(people,seers,[b,{...w,seerId:1}],2).length,0);
 assert.equal(splits(people,seers,[b,{...w,seerId:3}],2).length,0);
 assert.equal(splits(people,seers,[{...b,targetId:4},{...w,targetId:4}],2).length,0);
 const reports=[b,w,w,{...b,black:'true'}];
 const grouped=splits(people,seers,reports,2);assert.equal(grouped.length,1);assert.equal(grouped[0][1].length,2);
 const out=render({players:people,publicRecords:{seerResults:reports},day:2},seers,true);
 assert.match(out,/seerSplitReview.* open/);assert.match(out,/対象&lt;丙&gt;.*占A 1日目 ● 黒.*占B 2日目 ○ 白/);
 assert.match(out,/どちらが真かは断定しません/);
 assert.match(html,/role==="seer"\?q819SeerComparisonHTML\(state,members,\$\("#seerSplitReview"\)\?\.open\)/);
});

test('three gray candidate slots are for distinct public suspects, not three observations of one',()=>{
 const players=[1,2,3,4,5,6,7,8,9].map(id=>({id,alive:id!==7,claimed:id===8?'seer':null}));
 const row=(actorId,n,known=true)=>({actorId,day:2,visibility:'public',kind:'unexplainedChange',sourceEventIds:[actorId+':'+n+':a',actorId+':'+n+':b'],known,interpretation:{direction:'deny'}});
 const observed=[row(2,1),row(2,2),row(2,3),row(3,4),row(4,5),row(9,6),row(5,7),row(6,8,false),row(7,9),row(8,9)];
 const pub={people:{people:{}},roles:{roles:{seer:{8:{score:60}}}},context:{people:players,confirmed:new Map(),seerRows:[{record:{day:2,black:true,seerId:8,targetId:3},source:{id:'public-report'}}]}};
 const decision={people:{people:{}},roles:pub.roles};
 const start=html.indexOf('function q867ContestedBlack('),end=html.indexOf('const quality4PolicySpeech=',start);
 const candidates=vm.runInNewContext(html.slice(start,end)+';q4PolicyCandidates',{
  q4PolicyCandidates:()=>[{action:'gray',selection:'pool',targets:[2,3,4,9],components:{slack:0,counter:0}}],
  q5Board:()=>({countsKnown:true,counts:{},players,confirmed:[]}),grayObservationRows:()=>observed,grayKnownEventIds:()=>new Set([1,2,3,4,5,6,7,8,9]),
  grayCoreEvents:()=>[],q827OpenGrayObservation:r=>r.known,readPublicDiscussionLog:()=>({publicReplies:new Map(observed.flatMap(r=>r.sourceEventIds.map(id=>[id,{id,day:r.day,phase:'day',speakerId:r.actorId}])))}),
  buildPublicExecutionEvaluation:()=>({keep:{active:true,keepId:5}}),byId:id=>players.find(p=>p.id===id),
  q842FreshBlackFacts:()=>({broken:new Map(),nonWolf:new Set()}),q5View:()=>({contradictions:[]}),hostile:()=>false,clamp:(v,min,max)=>Math.max(min,Math.min(max,v)),
  grayObservationEvidence:r=>({type:'publicBehaviorObservation',visibility:'public',snapshot:r}),
  q4PolicyDescriptor:c=>({targets:c.targets}),q4PolicyMotive:()=>({bonus:0}),state:{day:2,publicRecords:{}}
 });
 const out=candidates(players[0],pub,{},decision,{},{});
 assert.equal(JSON.stringify(out.filter(c=>c.proposalKind==='grayEvidence').map(c=>c.targets[0])),JSON.stringify([9,4,2]));
 assert.equal(JSON.stringify(out.filter(c=>c.proposalKind==='black').map(c=>c.targets[0])),JSON.stringify([3]));
 assert.equal(out.find(c=>c.proposalKind==='grayEvidence'&&c.targets[0]===2).publicGrounds[0].snapshot.sourceEventIds[0],'2:3:a');
 pub.context.seerRows=[]; observed.unshift(...observed.splice(7,3),row(5,1));
 assert.equal(JSON.stringify(candidates(players[0],pub,{},decision,{},{}).filter(c=>c.proposalKind==='grayEvidence').map(c=>c.targets[0])),JSON.stringify([9,4,3]));
});

test('third-party black rebuttal can cite a matching public white but not a hidden or invented result',()=>{
 const {a,c}=counterFixture(),white={seerId:4,targetId:2,day:1,black:false};
 const s=counterVM({records:{s:a},claimants:[4],seerResults:[white]});
 const competing={type:'reportedResult',visibility:'public',source:{collection:'seerResults',snapshot:white}};
 const quote=s({id:3},{...c,evidence:[competing]});
 assert.match(quote,/別の人Dは1日目にグレーBへ白/);
 assert.match(quote,/占いAの黒と食い違う/);assert.doesNotMatch(quote,/グレーBは村人|別の人Dが真/);
 for(const fake of [{...competing,visibility:'private'},{...competing,source:{...competing.source,snapshot:{...white,day:4}}},{...competing,source:{...competing.source,snapshot:{...white,targetId:3}}},{...competing,source:null}]){
   assert.match(s({id:3},{...c,evidence:[fake]}),/処刑するのは早い/);
 }
 const hidden=counterVM({records:{s:a},claimants:[4],seerResults:[{...white,visibility:'private'}]});
 assert.match(hidden({id:3},{...c,evidence:[competing]}),/処刑するのは早い/);
 const own=counterVM({records:{s:a},claimants:[3,4],seerResults:[white,{...white,seerId:3,day:2}]});
 assert.match(own({id:3,claimed:'seer'},{...c,evidence:[competing]}),/自分は2日目/);
});

test('a neutral reversal question requires two visible opinions from the same speaker on the same issue',()=>{
 const fn=html.slice(html.indexOf('function q822ReversalText('),html.indexOf('function q84Plan('));
 const make=(other={})=>({id:'D1',speakerId:3,subjectId:2,day:2,phase:'day',command:'suspect',p:{issue:'wolf',direction:'affirm',role:null},...other});
 const a=make(),b=make({id:'D2',day:3,command:'trust',p:{issue:'wolf',direction:'deny',role:null}});
 const cast=(events,known=['D1','D2'])=>vm.runInNewContext(fn+';q822ReversalText',{
   q4PolicyOf:e=>e.flow,grayCoreEvents:()=>events,grayKnownEventIds:()=>new Set(known),state:{day:3},
   byId:id=>names[id]?{id,alive:true}:null,graySpecificReason:e=>!!e.reason,discussionProposition:e=>e.p,
   morningName:(p,id)=>names[id],q84Young:p=>p.characterId==='milk'
 });
 const p={id:4,characterId:'francois'},q={command:'question',recipientId:3,subjectId:2,replyTo:'D2',informationRequest:{kind:'missingReason',sourceEventId:'D2'}};
 const said=cast([a,b])(p,q);
 assert.match(said,/話し手C、グレーBは2日目は怪しいと言っていたけど、今は怪しくないと。間に何があった/);
 assert.doesNotMatch(said,/狼だ|処刑|黒/);
 assert.match(cast([a,b])({...p,characterId:'melbon'},q),/判断を変えた材料を伺えますか/);
 assert.match(cast([a,b])({...p,characterId:'milk'},q),/おしえて/);
 for(const rows of [[b],[b,a],[{...a,visibility:'private'},b],[{...a,day:1},b],[{...a,day:4},b],[{...a,speakerId:1},b],[{...a,subjectId:1},b],[{...a,p:{...a.p,issue:'fox'}},b],[{...a,p:b.p},b],[a,{...b,reason:true}],[a,{...b,visibility:'private'}]])assert.equal(cast(rows)(p,q),'');
 assert.equal(cast([a,b],['D2'])(p,q),'');
 assert.equal(cast([a,b])(p,{...q,informationRequest:{kind:'statementDetail',sourceEventId:'D2'}}),'');
 const voices=['momiji','kaede','melbon','milk','wanunu_iii'].map(characterId=>cast([a,b])({...p,characterId},q));
 assert.equal(new Set(voices).size,5);
 for(const voice of voices)assert.match(voice,/グレーB.*2日目.*(?:怪しい.*今は怪しくない|あやしい.*今はあやしくない)/);
 const follow={...b,id:'D3',command:'answer',reason:true};
 assert.equal(cast([a,b,follow],['D1','D2','D3'])(p,q),'');
 assert.equal(cast([a,b,{...follow,visibility:'private'}],['D1','D2','D3'])(p,q),said);
 const x={...a,day:3,p:{issue:'execution',direction:'keep',role:null}},y={...b,p:{issue:'execution',direction:'execute',role:null}};
 assert.match(cast([x,y])(p,q),/さっきはまだ吊らないと言っていたけど、今は吊りたい/);
 assert.match(html,/const reversal=q822ReversalText\(p,c\);if\(reversal\)return reversal/);
});

test('pending-question review shows only real unanswered public rows, never private, answered or expired ones',()=>{
 const fn=html.slice(html.indexOf('function openPublicQuestions('),html.indexOf('function renderPublicQuestionReview('));
 const select=vm.runInNewContext(fn+';openPublicQuestions',{});
 const mk=(id,day=3,o={})=>({id,day,speakerId:1,recipientId:2,command:'question',text:'理由は？',...o});
 const seen=[mk('a'),mk('b',2),mk('old',1),mk('future',4),mk('private',3,{visibility:'private'}),mk('answer'),mk('hold'),mk('dead',3,{recipientId:3}),mk('fake',3,{command:'answer'}),mk('wrong'),mk('blank',3,{text:''})];
 const q=seen.map(e=>({eventId:e.id,day:e.day,recipientId:e.id==='wrong'?3:e.recipientId,status:e.id==='answer'?'answered':e.id==='hold'?'held':'open'}));
 q.push({eventId:'not-in-public-log',day:3,recipientId:2,status:'open'},q[0]);
 const ctx={day:3,phase:'day',winner:null,discussion:{questions:q}};
 const pics=new Map(seen.map(e=>[e.id,e])),who=i=>i<=3?{id:i,alive:i!==3}:null;
 assert.equal(JSON.stringify(select(ctx,pics,who).map(e=>e.id)),JSON.stringify(['a','b']));
 assert.equal(select({...ctx,phase:'night'},pics,who).length,0);
 assert.equal(select({...ctx,winner:'村人陣営の勝利'},pics,who).length,0);
 assert.match(html,/renderPublicQuestionReview\(publicReplies\);\n const rows=person/);
});

test('execution review uses public reports and linked named remarks, with no hidden plans or off-day/pool claims',()=>{
 const fn=html.slice(html.indexOf('function publicExecutionReview('),html.indexOf('function renderExecutionPublicReview('));
 const review=vm.runInNewContext(fn+';publicExecutionReview');
 const flow={domain:'execution',day:3,selection:'person',targets:[2]};
 const people=[{id:1,alive:true,claimed:'seer',role:'wolf'},{id:2,alive:true},{id:3,alive:true,role:'seer'},{id:4,alive:false,claimed:'seer'}];
 const evidence=[{seerId:1,targetId:2,day:3,black:true},{seerId:4,targetId:2,day:2,black:false},
  {seerId:1,targetId:2,day:3,black:true},{seerId:3,targetId:2,day:3,black:false},{seerId:1,targetId:2,day:3,black:false,visibility:'private'},
  {seerId:1,targetId:2,day:4,black:false},{seerId:1,targetId:3,day:2,black:false}];
 const e=(id,extra)=>({id,day:3,command:'propose',speakerId:1,text:id,flow,...extra});
 const rows=[e('named'),e('linked',{command:'agree',speakerId:3,replyTo:'named'}),e('private',{visibility:'private'}),e('pool',{flow:{...flow,selection:'pool'}}),
  e('other',{flow:{...flow,targets:[3]}}),e('yesterday',{day:2}),e('rebut',{command:'rebut',speakerId:4,replyTo:'named'}),
  e('not-a-reply',{command:'answer',replyTo:'named'}),e('quoted-private',{command:'agree',replyTo:'private'})];
 const ctx={day:3,phase:'day',players:people,publicRecords:{seerResults:evidence},deliberation:{policies:{secret:flow}}};
 const map=new Map(rows.map(e=>[e.id,e])), result=review(ctx,2,map,e=>e.flow);
 assert.deepEqual(JSON.parse(JSON.stringify(result.reports)),[{seerId:1,day:3,black:true},{seerId:4,day:2,black:false}]);
 assert.equal(JSON.stringify(result.talk.map(e=>e.id)),JSON.stringify(['named','linked','rebut']));
 assert.equal(review(ctx,2,new Map([['linked',map.get('linked')]]),e=>e.flow).talk.length,0);
 assert.equal(review({...ctx,phase:'night'},2,map,e=>e.flow).reports.length,0);
 assert.equal(review(ctx,4,map,e=>e.flow).talk.length,0);
 assert.match(html,/renderExecutionPublicReview\(p.id\)/);
 assert.match(html,/escapeHtml\(e.text\)/);
});

const impass=vm.runInNewContext(html.slice(html.indexOf('function publicDiscussionAtImpass('),html.indexOf('function showStalledDiscussionChoice('))+';publicDiscussionAtImpass');
test('only actual 2nd-day-or-later stalled public discussion shows the optional CO doorway',()=>{
 const context={day:2,phase:'day',players:[{id:1,alive:true,role:'seer',claimed:null},{id:2,alive:true}],
   publicRoleCounts:{seer:1},discussion:{dayState:{2:{runs:1}}}};
 const flow={domain:'execution',selection:'pool',action:'gray'};
 const e=[{id:'p',day:2,command:'propose',flow},{id:'h1',day:2,command:'hold',variant:'positionHold',speakerId:1},{id:'h2',day:2,command:'hold',variant:'positionHold',speakerId:2}];
 const calc=(x=context,es=e)=>impass(x,new Map(es.map(z=>[z.id,z])),x=>x.flow);
 assert(calc());
 assert(calc({...context,players:[{id:1,alive:true,role:'wolf'},{id:2,alive:true}]}),'only published CO matters');
 assert(!calc({...context,day:1}));assert(!calc({...context,phase:'night'}));
 assert(!calc({...context,selectionMode:'execute'}));assert(!calc({...context,discussion:{dayState:{2:{runs:0}}}}));
 assert(!calc({...context,players:[{id:1,alive:true,claimed:'seer'}]}));
 assert(!calc(context,[...e,{id:'s',day:2,command:'suspect',subjectId:1}]));
 assert(!calc(context,[...e,{id:'n',day:2,command:'propose',flow:{...flow,selection:'person'}}]));
 assert(!calc(context,[e[0],e[1],{...e[2],speakerId:1}]));
 assert(!calc(context,[e[0],e[1],{...e[2],day:1}]));
 assert(!calc(context,[e[0],e[1],{...e[2],visibility:'private'}]));
 assert.match(html,/publicDiscussionAtImpass\(state,readPublicDiscussionLog\(\)\.publicReplies,q4PolicyOf\)\)openCoMenu\(\)/);
});

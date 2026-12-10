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
 const right=speech(3,f('grayEvidence',[behavior('repeatedDeferral')]));assert.match(right,/グレーB.*答えを何度か保留/);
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

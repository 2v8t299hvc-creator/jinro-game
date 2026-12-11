const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const src=html.slice(html.indexOf('function reviewExecutionLog()'),html.indexOf('// 狼騙り占い：公開材料'));
function make(overrides={},hidden=false){
 let did=[];
 const state={pendingExecution:2,phase:'day',winner:null,logPersonFilterId:1,...overrides};
 const view={'#confirmSheet':{classList:{contains:()=>hidden}},'#log':{classList:{remove:k=>did.push(k)}},'#logToggleBtn':{},'#logPersonFilter':{focus:()=>did.push('focus'),scrollIntoView:()=>did.push('scroll')}};
 const run=vm.runInNewContext(src+'; reviewExecutionLog',{state,byId:id=>id===2?{id,alive:true}:null,$:key=>view[key],
  cancelExecution:()=>{did.push('cancel');state.pendingExecution=null},q81Persist:key=>did.push(key)});
 return {state,run,did,view};
}
test('execution review cancels rather than votes and opens the related public log filter',()=>{
 const {state,run,did,view}=make();assert.equal(run(),true);
 assert.equal(state.pendingExecution,null);assert.equal(state.logPersonFilterId,2);assert.equal(state.logPersonIncludeAbout,true);
 assert.equal(view['#logToggleBtn'].textContent,'ログをたたむ');assert.deepEqual(did,['cancel','collapsed','focus','scroll','operation']);
});
test('stale selection, night, finished village, or hidden confirmation cannot change the filter',()=>{
 for(const [o,hidden] of [[{pendingExecution:9},false],[{phase:'night'},false],[{winner:'fox'},false],[{},true]]){
  const {state,run,did}=make(o,hidden);assert.equal(run(),false);assert.equal(state.logPersonFilterId,1);assert.deepEqual(did,[]);
 }
});

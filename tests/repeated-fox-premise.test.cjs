const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const doc=fs.readFileSync('index.html','utf8'),block=(a,b)=>doc.slice(doc.indexOf(a),doc.indexOf(b));
const pick=vm.runInNewContext(block('function q895PublicWhite','function q895WhiteFoxVoice')+block('function q897RepeatFoxSupplement','const q85Commit=')+';q897RepeatFoxSupplement');
const setup=()=>{
 const report={seerId:2,targetId:5,day:1,black:false},ctx={day:2,players:[{id:2},{id:5,alive:true}],publicRecords:{seerResults:[report]}};
 const evidence=[{visibility:'public',source:{collection:'seerResults',index:0,snapshot:{...report}}}];
 const source=(id,day)=>({id,day,phase:'day',subjectId:5,evidence});
 const previous={id:'D4',day:1,phase:'day',subjectId:5,speakerId:3,command:'hold',variant:'semanticSupplement',replyTo:'D2'};
 const heard=new Map([['D2',source('D2',1)],['D4',previous],['D9',source('D9',2)]]);
 const cand={command:'hold',variant:'semanticSupplement',subjectId:5,replyTo:'D9'};
 return {ctx,heard,cand,previous,evidence,run:()=>pick(cand,heard,ctx,()=>true)};
};
test('across speakers and overnight, skip the same exact public white-to-fox deduction',()=>{
 const x=setup();assert(x.run());
 x.ctx.day=3;assert(!x.run(),'event more than a day old');
});
test('new public fox dispute or real updated color restores the comparable reply',()=>{
 const x=setup();
 const later={id:'D11',day:2,phase:'day',subjectId:5,proposition:{issue:'fox',direction:'affirm'}};
 x.heard.set('D11',later);assert(!x.run());later.visibility='private';assert(x.run());
 delete later.visibility;delete later.proposition;
 const r={seerId:2,targetId:5,day:2,black:true};
 later.evidence=[{visibility:'public',source:{collection:'seerResults',index:1,snapshot:r}}];
 assert(x.run(),'unverified quote does not suffice');
 x.ctx.publicRecords.seerResults.push(r);assert(!x.run());
});
test('do not drop another sort of response, or rely on hidden conclusions or source reports',()=>{
 for(const m of [x=>x.cand.command='answer',x=>x.previous.visibility='private',x=>x.heard.delete('D2'),x=>x.evidence[0].visibility='private',x=>x.cand.subjectId=7,x=>x.cand.replyTo='D0']){
  const x=setup();m(x);assert(!x.run(),String(m));
 }
});

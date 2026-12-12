const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const alone=html.slice(html.indexOf('function q883GutOnly('),html.indexOf('function q84OpinionText('));
const repeat=html.slice(html.indexOf('function q885UnpromptedGut('),html.indexOf('const q85Commit='));
const run=vm.runInNewContext(alone+repeat+';q885GutRepeat',{q84Evidence:c=>c.evidence||[]});
const p={id:1},gut={type:'subjectiveIntuition'},t={variant:'gutSuspect',targetId:4};
const c={command:'suspect',subjectId:4,evidence:[gut],topic:t};
const row={...c,phase:'day',day:3,speakerId:1,visibility:'public'};
const check=(rows,candidate=c)=>run(p,candidate,new Map(rows.map((x,i)=>[i,x])),3,e=>e.proposition||{});
test('COM frees its turn from the same hunch, even if it was voiced yesterday',()=>{
 assert(check([row]));assert(check([{...row,day:2}]));
 for(const patch of [{day:1},{day:4},{phase:'night'},{speakerId:2},{subjectId:9},{visibility:'private'},{topic:{variant:'basicSuspect'}},{evidence:[{type:'reportedResult'}]}])
   assert(!check([{...row,...patch}]),JSON.stringify(patch));
});
test('an earlier public answer may count, but a current direct answer or new evidence is never blocked',()=>{
 const answer={...row,command:'answer',subjectId:1,topic:null,topicForReason:t,replyTo:'D3',variant:'positionAnswer',
  evidence:[gut,{type:'discussionStatement',eventId:'D3',visibility:'public'}]};
 assert(check([answer]));assert(!check([answer],answer));
 assert(!check([row],{...c,evidence:[gut,{type:'reportedResult'}]}));assert(!check([row],{...c,replyTo:'D4'}));
 assert(!check([{...answer,visibility:'private'}]));
});
test('a later public reversal permits the suspicion again without mixing separate issues',()=>{
 const rev={...row,command:'trust',proposition:{issue:'wolf',direction:'deny'}};
 assert(!check([row,rev]));assert(check([rev,row]));assert(check([row,{...rev,subjectId:3}]));
 assert(check([row,{...rev,proposition:{issue:'fox',direction:'deny'}}]));
 assert(check([row,{...rev,visibility:'private'}]));
});

const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const p={phase:'day',day:2,subjectId:4,issue:'wolf',role:null,direction:'affirm',id:'D1',speakerId:2,command:'suspect',visibility:'public'};
const wrong={...p,id:'D2',visibility:'private',direction:'deny'};
const fallback={people:{4:{wolfView:'nonWolf',conflictingInformation:false,publicEvidence:[]}}};
const model=vm.runInNewContext(html.slice(html.indexOf('function q4OwnStance'),html.indexOf('function q4PublicColor'))+';q4OwnStance',{
 state:{day:2,discussion:{events:[p,wrong]}},discussionProposition:e=>e,
 sameDiscussionIssue:(a,b)=>a.issue===b.issue&&a.subjectId===b.subjectId,
 discussionRef:e=>({eventId:e.id}), hasPrivateSpeechData:e=>Array.isArray(e)&&e.some(x=>x.visibility==='private')
});
const pick=(entries,outlook={people:{}})=>model({id:2},p,null,outlook,new Map(entries.map(e=>[e.id,e])));
test('only a rendered public self-stance can be described as your earlier statement',()=>{
 assert.equal(pick([]),null);
 assert.equal(pick([p,wrong]).sourceId,'D1');
 assert.equal(pick([wrong]),null);
 const v=pick([p,wrong],fallback);
 assert.equal(v.direction,'deny');assert.equal(v.visibility,'private');assert.equal(v.sourceId,null);
});
test('a question, reservation, future statement or nested private basis is not a public self-stance',()=>{
 for(const r of [{...p,command:'question'},{...p,command:'hold'},{...p,day:3},{...p,direction:'unknown'},{...p,evidence:[{visibility:'private'}]}])assert.equal(pick([r]),null);
});

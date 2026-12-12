const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const {split,line}=vm.runInNewContext(html.slice(html.indexOf('function q860MediumSplit('),html.indexOf('const q85Candidates=discussionCandidates;'))+
 ';({split:q860MediumSplit,line:q860MediumQuestionText})',{morningName:(p,id)=>({1:'甲',2:'乙',3:'丙',4:'丁'}[id])});
const people=[{id:1,claimed:'medium',alive:true},{id:2,claimed:'medium',alive:true},{id:3,alive:false},{id:4,alive:true}];
const row=(mediumId,black,extra={},source={})=>{const record={mediumId,black,targetId:3,day:2,...extra};return {record,source:{collection:'mediumResults',snapshot:{...record},...source}}};
const ctx=(mediumRows=[row(1,true),row(2,false)],extra={})=>({people,mediumRows,broken:new Map(),confirmed:new Map(),...extra});
const execution=[{playerId:3,day:1}];
test('today’s same-target white and black produce the exact pair without reading actual roles',()=>{
 const actual=ctx(undefined,{people:people.map(p=>({...p,get role(){throw Error('hidden role read')}}))});
 assert.deepEqual(Array.from(split(actual,execution,2,5),x=>x.record.mediumId),[1,2]);
 assert.deepEqual(Array.from(split(ctx([row(2,false),row(1,true)]),execution,2,5),x=>x.record.black),[true,false]);
 assert.equal(split(actual,execution,2,1),null);
});
test('do not scope on private, stale, unrelated, broken, settled, or inconsistent results',()=>{
 for(const r of [row(2,true),row(1,false),row(2,false,{day:1}),row(2,false,{day:3}),row(2,false,{targetId:4}),
  row(2,false,{visibility:'private'}),row(2,false,{}, {visibility:'private'}),row(2,false,{}, {snapshot:{visibility:'private'}}),row(2,false,{},{snapshot:{mediumId:2,black:true,targetId:3,day:2}})]){
  assert.equal(split(ctx([row(1,true),r]),execution,2,5),null);
 }
 for(const x of [{broken:new Map([[1,[]]])},{confirmed:new Map([[2,'medium']])},{people:people.map(x=>x.id===2?{...x,alive:false}:x)},
 {people:people.map(x=>x.id===4?{...x,claimed:'medium'}:x)}])assert.equal(split(ctx(undefined,x),execution,2,5),null);
 assert.equal(split(ctx(),[{playerId:3,day:1,visibility:'private'}],2,5),null);
 assert.equal(split(ctx(),[{playerId:3,day:0}],2,5),null);
});
test('four different voices name exactly who said what without calling either result true',()=>{
 const c={variant:'positionQuestion',recipientId:4,topicForReason:{details:{requestedRole85:'medium',mediumSplit860:{targetId:3,mediumIds:[1,2]}}}};
 const roles=['kaede','momiji','melbon','wanunu_iii'];
 const lines=roles.map(characterId=>line({characterId,get role(){throw Error('hidden role read')}},c));
 assert.equal(new Set(lines).size,roles.length);
 for(const text of lines){for(const name of '甲乙丙丁')assert(text.includes(name));assert.doesNotMatch(text,/確定|最後の狼/);}
});

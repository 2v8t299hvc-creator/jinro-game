const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)+1));
const people=[1,2,3,4,5].map(id=>({id,alive:true,name:'ひと'+id}));
const fn=vm.runInNewContext(part('function discussionReplyReference(','function discussionLogHTML(')+part('function publicExecutionReview(','function publicExecutionKeepWarning(')+part('function executionProposalReference(','function renderExecutionPublicReview(')+';({publicExecutionReview,executionProposalReference})',{byId:id=>people.find(p=>p.id===id),escapeHtml:s=>s.replaceAll('<','&lt;').replaceAll('>','&gt;')});
const ctx={day:3,phase:'day',players:people};
const original={id:'p',day:3,command:'propose',speakerId:1,text:'処刑の根拠は＜公開理由＞<tag>',flow:{domain:'execution',day:3,selection:'person',targets:[2]}};
const replies=['rebut','agree','defend'].map((command,i)=>({id:'r'+i,day:3,command,speakerId:i+3,replyTo:'p',text:'反応'}));
test('three visible replies keep one expandable copy of the displaced original argument',()=>{
 const pub=new Map([original,...replies].map(x=>[x.id,x]));
 const {talk}=fn.publicExecutionReview(ctx,2,pub,e=>e.flow),shown=new Set(talk.map(e=>e.id));
 assert.deepEqual([...shown],['r0','r1','r2']);
 const [first,...next]=talk.map(e=>fn.executionProposalReference(e,pub,shown));
 assert.match(first,/元の処刑案を見る.*3日目・ひと1：.*&lt;tag&gt;/);assert.deepEqual(next,['','']);
 assert.doesNotMatch(first,/<tag>|\sopen>/);
});
test('already visible, unrelated, off-day or unverified originals are not quoted by the confirmation',()=>{
 for(const row of [original,{...original,visibility:'private'},{...original,day:4},{...original,flow:{...original.flow,targets:[3]}},null]){
  const pub=new Map([row,...replies.slice(0,1)].filter(Boolean).map(x=>[x.id,x]));
  const {talk}=fn.publicExecutionReview(ctx,2,pub,e=>e.flow),shown=new Set(talk.map(e=>e.id));
  assert(talk.every(e=>fn.executionProposalReference(e,pub,shown)===''));
 }
});

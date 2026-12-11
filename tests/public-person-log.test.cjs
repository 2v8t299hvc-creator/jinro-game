const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const source=html.slice(html.indexOf('function publicLogViewSubject('),html.indexOf('renderLog=(forceNewest=false)=>{'));
const select=vm.runInNewContext(source+';publicPersonLogRows',{});
const people=2, legacy=row=>row.speaker;
const own={id:1,speakerId:2,subjectId:4},about={id:2,speakerId:3,subjectId:2},
  addressed={id:3,speakerId:4,recipientId:2,subjectId:5},
  inferredReply={id:4,speakerId:5,replyTo:1,subjectId:4},
  privateReply={id:5,speakerId:6,replyTo:8,subjectId:4},
  textOnly={id:6,speakerId:7},
  hiddenAbout={id:7,speakerId:3,subjectId:2,visibility:'private'},
  hiddenSource={id:8,speakerId:2,visibility:'private'},
  unstaged={id:9,speakerId:3,subjectId:2};
const row=(event,visibility)=>({row:{cls:'talk',visibility,msg:'人物2の話かもしれない'},event});
const old={row:{speaker:2}};
const rows=[row(own),row(about),row(addressed),row(inferredReply),row(privateReply),row(textOnly),row(hiddenAbout),row(hiddenSource),row(unstaged,'private'),old];
const pub=new Map([own,about,addressed,inferredReply,privateReply,textOnly].map(e=>[e.id,e]));
const ids=rows=>[...rows.map(x=>x.event?.id??'old')];
test('subject, explicit recipient and actual public reply are included in order only on opt-in',()=>{
 assert.deepEqual(ids(select(rows,pub,people,false,legacy)),[1,'old']);
 assert.deepEqual(ids(select(rows,pub,people,true,legacy)),[1,2,3,4,'old']);
 assert.deepEqual(ids(select(rows,pub,99,true,legacy)),[]);
});
test('a private or unlisted original cannot bring unrelated replies into the filtered view',()=>{
 assert.deepEqual(ids(select(rows,new Map([[4,inferredReply]]),people,true,legacy)),[1,'old']);
 assert.deepEqual(ids(select([row(about,'internal'),row(hiddenAbout),row(addressed)],pub,people,true,legacy)),[3]);
});

test('a public current-view answer is searchable for the actual third person, not by unverified reason fields',()=>{
 const base={speakerId:4,subjectId:4,recipientId:3,command:'answer',variant:'positionAnswer',viewSubjectId:2,topicForReason:{targetId:2},participants:{viewSubjectId:2}};
 const yes={...base,id:10},internal={...base,id:11},undeclared={...base,id:12,viewSubjectId:undefined},
   mismatched={...base,id:13,topicForReason:{targetId:3}},unlisted={...base,id:14},wrongKind={...base,id:15,variant:'other'};
 const mixed=[row(yes),row(internal,'private'),row(undeclared),row(mismatched),row(unlisted),row(wrongKind)];
 const allPublic=new Map([yes,internal,undeclared,mismatched,wrongKind].map(e=>[e.id,e]));
 assert.deepEqual(ids(select(mixed,allPublic,2,true,legacy)),[10]);
 assert.deepEqual(ids(select(mixed,allPublic,2,false,legacy)),[]);
});

test('a named public execution proposal reaches the subject log together with its direct public discussion',()=>{
 const pro={id:20,speakerId:5,command:'propose',day:2,flow:{domain:'execution',selection:'person',targets:[2],day:2}};
 const against={id:21,speakerId:6,command:'rebut',day:2,replyTo:20};
 const question={id:22,speakerId:7,command:'question',day:3,replyTo:20};
 const wide={...pro,id:23,flow:{...pro.flow,selection:'pool',targets:[2,3]}};
 const wideReaction={...against,id:24,replyTo:23};
 const olderReply={...against,id:25,day:1};
 const unlisted={...pro,id:26},answerToUnknown={...against,id:27,replyTo:26};
 const privatePro={...pro,id:28,visibility:'private'},privateReply={...against,id:29,replyTo:28};
 const malformed={...pro,id:30,flow:{...pro.flow,day:3}};
 const wrongDomain={...pro,id:31,flow:{...pro.flow,domain:'guard'}};
 const nonPublicResponse={...against,id:32},forgedMulti={...pro,id:33,flow:{...pro.flow,targets:[2,3]}};
 const events=[pro,against,question,wide,wideReaction,olderReply,unlisted,answerToUnknown,privatePro,privateReply,malformed,wrongDomain,nonPublicResponse,forgedMulti];
 const published=new Map(events.filter(e=>e!==unlisted&&e!==nonPublicResponse).map(e=>[e.id,e]));
 const rows=events.map(e=>row(e,e===nonPublicResponse?'private':undefined));
 const policyOf=e=>e.flow;
 assert.deepEqual(ids(select(rows,published,2,true,legacy,policyOf)),[20,21,22]);
 assert.deepEqual(ids(select(rows,published,2,false,legacy,policyOf)),[]);
 assert.deepEqual(ids(select(rows,published,3,true,legacy,policyOf)),[]);
});

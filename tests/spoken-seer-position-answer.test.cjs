const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const h=fs.readFileSync('index.html','utf8'),f=h.slice(h.indexOf('function q912SeerAnswerVoice'),h.indexOf('const q85Text=discussionText;'));
const voice=vm.runInNewContext(f+';q912SeerAnswerVoice'),name=(_p,id)=>id===9?'マキムラ':'ミルク';
function fixture(){
 const p={id:4,characterId:'wanunu_iii',get role(){throw Error('private');}};
 const topic={variant:'roleFalse',targetId:5,details:{role:'seer'}},c={command:'answer',variant:'positionAnswer',replyTo:'E1',recipientId:9,topicForReason:topic};
 const q={id:'E1',command:'question',variant:'positionQuestion',speakerId:9,recipientId:4,visibility:'public',topicForReason:{details:{requestedRole85:'seer'}}};
 return {p,topic,c,q};
}
test('a seer position answer anchors to the public claim group, not being a seer oneself',()=>{
 const x=fixture(),old='マキムラ、占い師なら、ミルクが偽物だと思う。ミルクの昨日の話を聞いたぞ。';
 const out=voice(x.p,x.c,old,x.q,name);
 assert.equal(out,'マキムラ、うらないって言った人の中なら、ぼくはミルクがにせものだと思うぞ。ミルクの昨日の話を聞いたぞ。');
 x.p.characterId='cortes';assert.equal(voice(x.p,x.c,'マキムラ、占い師でしたら、ミルクが偽物だと思います。',x.q,name),'マキムラ、占いを名乗った方の中では、ミルクが偽物だと思います。');
 x.topic.variant='roleTruth';x.p.characterId='wanunu_iii';assert.equal(voice(x.p,x.c,'マキムラ、占い師なら、ミルクが本物だと思う。',x.q,name),'マキムラ、うらないって言った人の中なら、ぼくはミルクがほんものだと思うぞ。');
});
test('do not reword private or mismatched prompts, non-seer or differently phrased answers',()=>{
 const line='マキムラ、占い師なら、ミルクが偽物だと思う。';
 for(const mod of [x=>x.q.visibility='private',x=>x.q.speakerId=7,x=>x.q.recipientId=7,x=>x.q.id='E2',x=>x.q.command='answer',x=>x.c.command='hold',x=>x.q.topicForReason.details.requestedRole85='medium',x=>x.topic.details.role='medium',x=>x.topic.variant='basicSuspect']){
  const x=fixture();mod(x);assert.equal(voice(x.p,x.c,line,x.q,name),line);
 }
 const x=fixture(),other='マキムラ、ミルクにもう少し話を聞きたいぞ。';assert.equal(voice(x.p,x.c,other,x.q,name),other);
});

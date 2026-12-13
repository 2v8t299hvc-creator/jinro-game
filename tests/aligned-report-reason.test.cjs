const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),code=html.slice(html.indexOf('function q898MatchingReasonReport('),html.indexOf('function formatMorningConsideration('));
const reason=vm.runInNewContext(code+';morningReason',{copyPublicSpeechEvidence:rows=>rows.filter(e=>e.visibility==='public'),morningName:(_p,id)=>'人'+id,q6OwnPublishedResult:()=>null,CONVERSATION_FIRST_PERSON:{milk:'ぼく'}});
const report=(role,from,to,delta=1)=>({type:'reportedResult',visibility:'public',delta,source:{collection:role+'Results',snapshot:{[role+'Id']:from,targetId:to,black:false}}});
const p={id:1,characterId:'milk'},t=(e,role)=>({targetId:5,variant:'basicTrust',details:{role,evidence:e}});
test('do not cite another target as the direct reason even if it is the strongest, or an own report',()=>{
 assert.equal(reason(p,t([report('seer',1,6),report('medium',5,6)])),null);
 assert.match(reason(p,t([report('seer',2,6,9),report('seer',3,5)])),/人3が人5に白/);
});
test('keep and disambiguate the actual same-target evidence, do not quote hidden reports',()=>{
 assert.match(reason(p,t([report('seer',1,5)])),/ぼくが報告した占い結果では、人5に白/);
 assert.match(reason(p,t([report('medium',3,5)])),/人3が人5に白/);
 assert.equal(reason(p,t([{...report('seer',1,5),visibility:'private'}])),null);
});
test('role credibility is not a direct opinion about the person receiving a result',()=>{
 assert.match(reason(p,t([report('seer',5,6)],'seer')),/人5から白/);
});

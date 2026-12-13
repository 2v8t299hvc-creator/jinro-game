const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const code=html.slice(html.indexOf('function q894OpinionReport('),html.indexOf('function q84Reason('));
const {pick,voice}=vm.runInNewContext(code+';({pick:q894OpinionReport,voice:q894OpinionReportVoice})');
const ids=['kaede','momiji','melbon','milk','wanunu_iii','joshua','geode','albert','francois','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','naminami'];
function scene(black){
 const r={seerId:2,targetId:3,day:2,black},context={day:2,phase:'day',players:[{id:1},{id:2},{id:3}],publicRecords:{seerResults:[r]}},p={id:1};
 const e={type:'hypothesisResult',visibility:'public',source:{collection:'seerResults',index:0,snapshot:{...r}}};
 const c={command:black?'suspect':'trust',subjectId:3,topic:{variant:black?'basicSuspect':'basicTrust',targetId:3,details:{}},evidence:[{type:'subjectiveIntuition',visibility:'public'},e],prop:{issue:'wolf',direction:black?'affirm':'deny'}};
 return {r,c,e,p,context,read:()=>pick(p,c,context,c=>c.prop)};
}
test('reported basis beats gut boilerplate when legitimately cited, and has 19 separate voices',()=>{
 for(const black of [true,false]){
  const s=scene(black);assert.equal(s.read().black,black);
  const lines=ids.map(id=>voice(id,{seer:'占いCO者',target:'判定された人',black}));
  assert.equal(new Set(lines).size,19);
  for(const line of lines){assert.match(line,/占いCO者が判定された人に/);assert.match(line,black?/黒|くろ/:/白|しろ/);assert.doesNotMatch(line,/真確定|村確定|LW|最後の狼/);}
 }
});
test('never borrows an unverifiable, unaligned, private, future, own or superseding certainty',()=>{
 for(const mutate of [s=>s.e.visibility='private',s=>s.e.source.snapshot.visibility='private',s=>s.r.visibility='private',s=>s.e.source.index=1,
   s=>s.e.source.collection='mediumResults',s=>s.p.id=2,s=>s.context.day=1,s=>s.context.phase='night',s=>s.c.prop.direction='deny',s=>s.c.prop.issue='fox',
   s=>s.c.topic.targetId=4,s=>s.c.command='question',s=>s.c.topic.details.certainty='confirmed',
   s=>s.c.evidence.push({type:'publicConfirmedVillage'}),s=>s.c.evidence.push({type:'publicBehaviorObservation'})]){
  const s=scene(true);mutate(s);assert.equal(s.read(),null,String(mutate));
 }
});
test('Geode states why the color matters without trusting the claimant or treating a result as certain',()=>{
 const name={seer:'ヤマト',target:'あなた'};
 assert.equal(voice('geode',{...name,black:false}),'ヤマトがあなたに出した白も、ちゃんと見ておきたいねえ');
 assert.equal(voice('geode',{...name,black:true}),'ヤマトがあなたに出した黒は、ちょいと引っかかるねえ');
});

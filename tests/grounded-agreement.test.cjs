const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),body=html.slice(html.indexOf('function q899SharedReport'),html.indexOf('const q837PreviousText'));
const {report,voice}=vm.runInNewContext(body+';({report:q899SharedReport,voice:q899AgreementVoice})');
function fixture(){
 const white={day:1,order:3,targetId:3,seerId:5,black:false};
 const cited=()=>({type:'hypothesisResult',visibility:'public',source:{index:0,collection:'seerResults',snapshot:{...white}}});
 const prop={issue:'wolf',direction:'deny',subjectId:3};
 const c={command:'agree',subjectId:3,replyTo:'D1',recipientId:2,prop:{...prop},evidence:[cited()]};
 const ref={id:'D1',phase:'day',day:1,subjectId:3,command:'trust',speakerId:2,prop:{...prop},evidence:[cited()]};
 const context={phase:'day',day:2,players:[{id:3,alive:true},{id:5,claimed:'seer'}],publicRecords:{seerResults:[white]}},p={id:1};
 return {white,c,ref,context,p,run:()=>report(p,c,ref,context,e=>e.prop)};
}
test('A specific verified public result is shared by both lines, even across one night',()=>{
 const z=fixture();assert.equal(z.run(),z.white);z.context.day=3;assert.equal(z.run(),null);
});
test('Do not attach private, new, contested, mismatched or overheard evidence to an agreement',()=>{
 for(const edit of [
  z=>z.ref.visibility='private',z=>z.c.evidence[0].visibility='private',z=>z.c.evidence[0].source.visibility='private',z=>z.ref.evidence[0].source.snapshot.visibility='private',
  z=>z.white.visibility='private',z=>z.ref.evidence=[],z=>z.c.evidence=[],z=>z.c.evidence[0].source.snapshot.targetId=6,z=>z.context.players[1].claimed=null,
  z=>z.context.publicRecords.seerResults.push({targetId:3,day:2,black:true}),z=>z.ref.day=0,z=>z.ref.speakerId=6,z=>z.p.id=5,z=>z.p.id=3,
  z=>z.ref.command='agree',z=>z.c.prop.issue='execution',z=>z.c.prop.direction='affirm',z=>z.context.players[0].alive=false
 ]){const z=fixture();edit(z);assert.equal(z.run(),null,String(edit));}
});
test('All 19 characters use distinct language and report the evidence without declaring a faction',()=>{
 const ids=['kaede','momiji','melbon','milk','wanunu_iii','joshua','geode','albert','francois','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','naminami'];
 const lines=ids.map(id=>voice(id,'（対象）','（占いCO者）'));
 assert.equal(new Set(lines).size,19);
 lines.forEach(line=>{assert.match(line,/（対象）/);assert.match(line,/（占いCO者）/);assert.match(line,/白|しろ/);assert.doesNotMatch(line,/確定|LW|最後の狼/);});
});
test('Francois sounds like his character and treats a white report as evidence rather than a verdict',()=>{
 const z=fixture();assert.equal(z.run(),z.white);
 assert.equal(voice('francois','ジオード','ナミナミ'),'ナミナミがジオードに出した白は、私も材料の一つにしておきますよ。');
});

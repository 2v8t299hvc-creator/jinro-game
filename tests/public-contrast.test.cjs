const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const code=html.slice(html.indexOf('function q870PublicContrast'),html.indexOf('function q870Contrast(p,c'));
const {detect,voice}=vm.runInNewContext(code+';({detect:q870PublicContrast,voice:q870ContrastVoice})');
const f=black=>({type:'reportedResult',visibility:'public',source:{collection:'seerResults',index:0,snapshot:{targetId:4,seerId:5,day:2,black}}});
const make=(id,speakerId,direction,extra={})=>({id,speakerId,direction,subjectId:4,day:2,phase:'day',command:direction==='affirm'?'suspect':'trust',evidence:[],...extra});
function scene(){
 const p={id:1},context={day:2,players:Array.from({length:7},(_,i)=>({id:i+1,alive:true}))};
 const a=make('D1',2,'affirm',{evidence:[f(true)]}),b=make('D2',3,'deny');
 const blocked=new Set(),broken=new Set(),rows=new Map([[a.id,a],[b.id,b]]),known=new Set(rows.keys());
 const read=()=>detect(p,context,rows,known,e=>!e.some(x=>x.source?.index===99),
  x=>({subjectId:x.subjectId,direction:x.direction,issue:x.issue||'wolf'}),blocked,broken);
 return {a,b,rows,known,context,blocked,broken,read};
}
test('current opposite statements cite an exact, aligned public report, in all 19 distinct voices',()=>{
 const {read}=scene(),q=read();assert.deepEqual([...q.refs],['D1','D2']);assert.equal(q.subjectId,4);
 assert.equal(q.report.source.snapshot.black,true);
 const ids=['kaede','momiji','melbon','milk','wanunu_iii','joshua','geode','albert','francois','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','naminami'];
 const lines=ids.map(characterId=>voice({characterId},{subject:'対象',up:'疑う人',down:'否定する人',seer:'占いCO',black:true}));
 assert.equal(new Set(lines).size,19);
 for(const line of lines){for(const name of ['対象','疑う人','否定する人','占いCO'])assert(line.includes(name),line);assert.doesNotMatch(line,/LW|最後の狼|真確定|村確定/);}
});
test('no fabricated, private, stale, discredited, already settled, or misunderstood debate can produce the line',()=>{
 for(const alter of [s=>s.rows.delete('D2'),s=>s.known.delete('D1'),s=>s.b.visibility='private',s=>s.a.evidence[0].source.snapshot.visibility='private',
  s=>s.a.evidence[0].source.index=99,s=>s.a.evidence[0].source.snapshot.day=3,s=>s.a.evidence[0].source.snapshot.black=false,
  s=>s.a.evidence[0].source.snapshot.targetId=6,s=>s.a.evidence=[],s=>s.b.day=1,s=>s.b.issue='fox',s=>s.b.speakerId=2,s=>s.b.speakerId=4,
  s=>s.context.players[2].alive=false,s=>s.blocked.add(4),s=>s.broken.add(5),
  s=>s.rows.set('D3',make('D3',3,'affirm')),s=>s.rows.set('D3',make('D3',1,null,{command:'organize',variant:'publicContrast870'}))]){
  const s=scene();alter(s);assert.equal(s.read(),null,String(alter));
 }
 const keep=scene();keep.rows.set('D3',make('D3',3,'affirm',{visibility:'private'}));assert(keep.read());
});

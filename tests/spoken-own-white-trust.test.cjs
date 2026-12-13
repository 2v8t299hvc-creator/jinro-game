const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const h=fs.readFileSync('index.html','utf8'),fn=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b));
const voice=vm.runInNewContext(fn('function q899ReasonRecord','function q899OwnReasonVoice')+fn('function q911OwnWhiteTrust','// Compare only what the same COM')+';q911OwnWhiteTrust',{q84Evidence:c=>c.evidence});
function fixture(id='naminami'){
 const row={seerId:2,targetId:4,black:false,day:1,order:2},p={id:2,characterId:id,get role(){throw Error('secret');}};
 const ev={type:'seerWhite',visibility:'public',source:{collection:'seerResults',index:0,snapshot:{...row}}};
 const c={command:'trust',subjectId:4,evidence:[ev]},ctx={phase:'day',day:2,players:[{id:2,claimed:'seer'}],publicRecords:{seerResults:[row]}};
 const who=id==='naminami'?'ジオードさん':'ジオード',self=id==='naminami'?'私':'俺';
 const arg={r:`${self}の占い結果では、${who}に白が出ている`};
 return {row,ev,c,ctx,arg,read:()=>voice(p,c,arg.r,ctx,()=>who)};
}
test('standalone white-report keeps public basis and character register together',()=>{
 const a=fixture();assert.equal(a.read(),'ワタシ、ジオードさんには白を出しましたし、もう少しお話を聞いてみたいです。今日は残しませんか？');
 const b=fixture('dominic');b.arg.r='俺が報告した占い結果では、ジオードに白が出ている';
 assert.equal(b.read(),'俺はジオードに白を出してる。今日吊るのは早いぜ。もう少し話を聞こうじゃねえか。');
});
test('never paraphrase another reason, identity, color or an unpublished report',()=>{
 for(const modify of [
  x=>x.arg.r='公開情報で村人陣営と確定している',x=>x.c.replyTo='E1',x=>x.c.command='answer',
  x=>x.ev.visibility='private',x=>x.ev.source.visibility='private',x=>x.ev.source.snapshot.visibility='private',
  x=>x.row.visibility='private',x=>x.ctx.publicRecords.seerResults=[],x=>x.row.order=5,x=>x.c.subjectId=7,
  x=>{x.row.seerId=x.ev.source.snapshot.seerId=3;},x=>{x.row.black=x.ev.source.snapshot.black=true;},
  x=>{x.row.day=x.ev.source.snapshot.day=3;},x=>x.ctx.players[0].claimed=null
 ]){const x=fixture();modify(x);assert.equal(x.read(),null);}
});

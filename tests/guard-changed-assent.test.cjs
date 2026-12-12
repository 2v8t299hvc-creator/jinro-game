const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const h=fs.readFileSync('index.html','utf8'), slice=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a)));
const code=slice('function q889FullGuardPool','function q889ChangedGuardPool')+slice('function q890GuardAssentChanged','function q884AssentVoice');
const {changed,voice}=vm.runInNewContext(code+';({changed:q890GuardAssentChanged,voice:q890GuardAssentVoice})',{q4PolicyOf:e=>e.flowPolicy});
const f=(boardId,targets,day=1)=>({day,domain:'guard',action:'guardSeer',selection:'pool',role:'seer',boardId,targets});
const board=ids=>({facts:{day:1,claims:ids.map(id=>({id,role:'seer'})),livingIds:[1,2,3,4],brokenIds:[],get privateRoles(){throw Error('secret accessed')}}});
const p={id:4,get role(){throw Error('secret role')}},s={id:'D1',day:1,phase:'day',command:'propose',speakerId:2,flowPolicy:f('ab',[1,2])};
const c={command:'agree',replyTo:'D1',recipientId:2,evidence:[{type:'discussionStatement',visibility:'public',eventId:'D1'},{type:'publicPolicyBoard',visibility:'public',boardId:'abc'}]};
const boards={ab:board([1,2]),abc:board([1,2,3])},next=f('abc',[1,2,3]);
test('an agreement can mention a changed public pool without assuming anything about the roles',()=>{
 assert(changed(p,c,next,s,1,boards));assert(changed(p,c,f('abc',[3,2,1]),s,1,boards));
 for(const e of [null,{...s,day:2},{...s,visibility:'private'},{...s,phase:'night'},{...s,speakerId:p.id}])assert(!changed(p,c,next,e,1,boards));
 for(const x of [f('abc',[1,2]),{...next,selection:'person'},{...next,action:'guardOther'},{...next,day:2}])assert(!changed(p,c,x,s,1,boards));
 assert(!changed(p,{...c,evidence:c.evidence.slice(0,1)},next,s,1,boards));
 assert(!changed(p,c,f('abc',[2,1]),s,1,{...boards,abc:board([1,2])}));
});
test('19 voices separate agreeing in principle from choosing among the current public claims',()=>{
 const ids=['joshua','geode','albert','momiji','kaede','francois','melbon','milk','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','wanunu_iii','naminami'];
 const lines=ids.map(voice);assert.equal(new Set(lines).size,19);
 for(const line of lines){assert.match(line,/変わ|違|ちが|新しい/);assert.match(line,/賛成|同意|思う|いい|乗る|よくない/);assert.doesNotMatch(line,/最後の狼|LW|騎士|真確定/);}
});

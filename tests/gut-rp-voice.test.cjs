const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const body=html.slice(html.indexOf('function q883GutVoice('),html.indexOf('function q84OpinionText('));
const {voice,only}=vm.runInNewContext(body+';({voice:q883GutVoice,only:q883GutOnly})',{q84Evidence:c=>c.evidence||[]});
const ids=['kaede','momiji','melbon','milk','wanunu_iii','joshua','geode','albert','francois','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','naminami'];
test('each COM voices a provisional suspicion without inventing evidence, allegiance or an execution plan',()=>{
 const lines=ids.map(id=>voice(id,'ドミニク'));assert.equal(new Set(lines).size,19);
 for(const l of lines){assert.match(l,/ドミニク/);assert.match(l,/(?:勘|かん|印象|気が|なんとなく)/);assert.doesNotMatch(l,/最後の狼|LW|狼確定|処刑|判定|昨日|発言した|占いCO/);}
 assert.match(voice('yamato','P'),/拙者/);assert.match(voice('naminami','P'),/ワタシ/);
});
test('only intuition and a link back to the current-view question enter this voice',()=>{
 const gut={type:'subjectiveIntuition'},t={variant:'gutSuspect'},c={command:'suspect',evidence:[gut]},a={command:'answer',variant:'positionAnswer',replyTo:31,evidence:[gut,{type:'discussionStatement',eventId:31}]};
 assert(only({},c,t));assert(only({},a,t));assert(!only({},c,{variant:'basicSuspect'}));assert(!only({},a,{variant:'roleFalse'}));
 assert(!only({}, {...a,replyTo:29},t));assert(!only({}, {...a,variant:'flowAnswer'},t));
 for(const type of ['reportedResult','publicBreakdown','hypothesisResult','publicBehaviorObservation','discussionStatement'])
   assert(!only({}, {...c,evidence:[gut,{type,eventId:31}]},t));
 assert(!only({}, {...a,evidence:a.evidence.slice(1)},t));
 assert.match(html,/if\(q883GutOnly\(p,c,t\)\)return q883GutVoice\(p.characterId,n\)/);
 assert.match(html,/if\(text\)return c.variant==='positionAnswer'\?morningName\(p,c.recipientId\)\+'、'\+text:text/);
});

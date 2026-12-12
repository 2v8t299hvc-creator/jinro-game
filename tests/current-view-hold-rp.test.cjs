const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const voice=vm.runInNewContext(html.slice(html.indexOf('function q881OpenHold('),html.indexOf('const q837PreviousText'))+';q881OpenHold');
const ids=['kaede','momiji','melbon','milk','wanunu_iii','joshua','geode','albert','francois','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','naminami'];
const question={id:'d5',speakerId:1,recipientId:5,subjectId:5,command:'question',variant:'positionQuestion',phase:'day'};
const reply={command:'hold',variant:'positionHold',replyTo:'d5',subjectId:5,recipientId:1};
test('nineteen voices address the asker and answer current attention without assigning a target',()=>{
 const lines=ids.map(characterId=>voice({id:5,characterId},reply,question,()=> '質問者'));
 assert.equal(new Set(lines).size,19);
 for(const line of lines){assert.match(line,/^質問者、/);assert.doesNotMatch(line,/最後の狼|LW|白確|黒確|占い師|霊媒師/);}
});
test('ordinary reason, role-specific, hidden and mismatched questions retain existing replies',()=>{
 for(const q of [null,{...question,id:'d7'},{...question,recipientId:7},{...question,subjectId:7},{...question,speakerId:7},
 {...question,visibility:'private'},{...question,phase:'night'},{...question,variant:'reasonQuestion'},
 {...question,topicForReason:{details:{requestedRole85:'seer'}}},{...question,topic:{details:{requestedRole85:'medium'}}}]){
  assert.equal(voice({id:5,characterId:'kaede'},reply,q,()=>{throw Error('not public or out of scope');}),'');
 }
});

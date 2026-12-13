const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const body=html.slice(html.indexOf('function q874TrustVoice('),html.indexOf('const q85Text=discussionText;'));
test('19 independent voices request a hearing, never certify the subject',()=>{
 const voice=vm.runInNewContext(body+';q874TrustVoice');
 const ids=['kaede','momiji','melbon','milk','wanunu_iii','joshua','geode','albert','francois','max','cortes','zaemon','yamato','henry','dominic','pattino','makimura','rixis','naminami'];
 const lines=ids.map(i=>voice(i,'パティーノ'));assert.equal(new Set(lines).size,19);
 for(const line of lines){assert.match(line,/パティーノ/);assert.match(line,/聞|伺|発言|きく|何を言う/);assert.doesNotMatch(line,/白確定|狼確定|真確定|LW|最後の狼|仲間|村確定/);}
 assert.match(voice('kaede','P'),/^……/);assert.match(voice('yamato','P'),/拙者/);assert.match(voice('dominic','P'),/じゃねえか/);
});
test('only standalone trust is voiced here and the public reason remains appended',()=>{
 assert.match(html,/if\(c.command==='trust'&&!c.replyTo\)\{\s+const name=morningName\(p,c.subjectId\),reason=q84Reason\(p,c\);\s+return q914ConfirmedKeep\(p,c,reason,morningName\)\?\?q911OwnWhiteTrust\(p,c,reason,state,morningName\)\?\?\(q874TrustVoice\(p.characterId,name\)\+\(reason\?/);
});

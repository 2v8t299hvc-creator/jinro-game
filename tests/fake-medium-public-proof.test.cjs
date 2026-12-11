const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('index.html','utf8');
const start=src.indexOf('function q853CurrentPublicResult'),end=src.indexOf('// プレイヤーも他の参加者',start);
function scenario(){
 const target={id:4,claimed:null,get role(){throw Error('secret target role')}};
 const medium={id:1,fakeMediumResults:[]};
 const people=[medium,{id:2,claimed:'seer'},{id:3,claimed:'seer'},target];
 const board={day:2,players:people,seerResults:[],mediumResults:[]},confirmations=new Map(),broken=new Map();
 let calls=0;
 const ctx={state:{publicRoleCounts:{wolf:3}},buildPublicInfo:()=>board,buildPrivateInfo:()=>({selfRole:'madman',knownWolfAllies:[]}),
  getPublicConfirmations:()=>confirmations,getPublicBreakdowns:()=>broken,publiclyKnownRoleFor:(id,c)=>c.get(id)??null,
  publicSeerCredibility:()=>({score:2}),temporaryPlayerResultColor:()=>null,Math:{random:()=>{calls++;return 0},max:Math.max}};
 const decide=vm.runInNewContext(src.slice(start,end)+';chooseFakeMediumDecision',ctx);
 return {target,medium,board,confirmations,broken,get calls(){return calls},decision:()=>decide(medium,target)};
}
test('a publicly proven nonwolf without a CO gets white, not use of the hidden role',()=>{
 const s=scenario();s.confirmations.set(4,'cat');
 assert.equal(s.decision().black,false);assert.equal(s.decision().plan,'publicConstraint');assert.equal(s.calls,0);
 const unproved=scenario();unproved.target.claimed='cat';
 assert.equal(unproved.decision().plan,'independent');assert.equal(unproved.decision().black,true);
});
test('only actual public seer proof has force; future and hidden reports are unavailable',()=>{
 const s=scenario();s.board.seerResults=[{seerId:2,targetId:4,day:1,black:false}];s.confirmations.set(2,'knight');
 assert.notEqual(s.decision().plan,'publicConstraint');
 s.confirmations.set(2,'seer');assert.equal(s.decision().plan,'publicConstraint');assert.equal(s.decision().black,false);
 s.broken.set(2,['contradictory']);assert.equal(s.decision().plan,'independent');s.broken.clear();
 s.board.seerResults[0].visibility='private';assert.equal(s.decision().plan,'independent');
 s.board.seerResults[0].visibility='public';s.board.seerResults[0].day=3;assert.equal(s.decision().plan,'independent');
});
test('existing reports and the public wolf-count cap remain intact',()=>{
 const s=scenario();s.confirmations.set(4,'cat');s.board.mediumResults=[{mediumId:1,targetId:4,day:1,black:true}];
 assert.equal(s.decision().plan,'keepOwnResult');assert.equal(s.decision().black,true);
 const n=scenario();n.medium.fakeMediumResults=[5,6,7].map(target=>({target,black:true}));
 assert.equal(n.decision().black,false);assert.equal(n.calls,0);
});

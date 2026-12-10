// Pure progression and fractional-keeper rules. No DOM, storage, network or animation work.
(function(root){
 const target=3,cooldown=5*60*1000;
 function normalize(s){
  if(s.writtenRevision!==2){
   s.writtenRevision=2;s.writtenStreak=0;s.cleanWritten=0;s.writtenSerial=s.writtenSerial||0;
   if(!s.mastered&&s.stage==='write'){
    if(s.explicitOk){s.legacyWrittenRecord=s.writtenRecord;s.writtenSerial++;s.problem=null;s.values={};s.mathValues={};s.symbolicOk=false;s.explicitOk=false;s.checks={};s.message='Your earlier work is saved. Build a run of three first-try written problems.'}
    else if(s.symbolicOk||s.history?.some(entry=>entry.field)||Object.values(s.values||{}).some(Boolean))s.writtenMissed=true; // Earlier partial work can be corrected, never assumed first-try.
   }
  }
  if(['quick','extra'].includes(s.stage)&&s.locked){s.choiceMissed=true;s.locked=false}s.writtenRecords||=[];s.discoveryCredits||={};return s;
 }
 function balance(t){return Math.max(0,Math.round((Number.isFinite(Number(t.tokens))?Number(t.tokens):0)*4)/4)}
 function reward(t,kind,amount,now,section){t.reward={kind,amount,at:Math.max(now,(t.reward?.at||0)+1),section}}
 function earn(t,amount,now,section){const before=balance(t);t.tokens=before+amount;const added=t.tokens-before;if(added>0){t.keepersEarned=(t.keepersEarned||0)+added;reward(t,'earned',added,now,section)}return added}
 function miss(s,t,kind,now,section){
  const key=kind==='write'?'writtenMissed':'choiceMissed';if(s[key])return !!s.missProtected;s[key]=true;s.missProtected=false;
  const run=kind==='write'?'writtenStreak':'streak';if(kind==='write')s.cleanWritten=0;
  if((s[run]||0)>0&&balance(t)>=1){s.missProtected=true;t.tokens=balance(t)-1;t.keepersUsed=(t.keepersUsed||0)+1;reward(t,'protected',1,now,section);return true}
  s[run]=0;if(t.streak>0)(t.runs||=[]).push(t.streak);t.streak=0;return false;
 }
 function completePair(s,t,record,now,section){
  if(s.pairResolved)return false;s.pairResolved=true;s.explicitOk=true;
  const firstTry=!s.writtenMissed;s.writtenRecords.push({...record,firstTry,at:now,serial:s.writtenSerial||0});s.writtenRecord=record;
  if(firstTry){s.writtenStreak=(s.writtenStreak||0)+1;s.cleanWritten=(s.cleanWritten||0)+1;if(s.cleanWritten%2===0)earn(t,.5,now,section)}
  s.masteryQualified=(s.writtenStreak||0)>=target&&firstTry;return firstTry;
 }
 function clearItem(s){s.problem=null;s.choice=undefined;s.choiceMissed=false;s.writtenMissed=false;s.missProtected=false;s.pairResolved=false;s.symbolicOk=false;s.explicitOk=false;s.correct=false;s.locked=false;s.values={};s.mathValues={};s.keypad={field:'',start:0,end:0};s.checks={};s.checkOutcome='';s.message='';s.ok=false}
 function nextWritten(s){s.writtenSerial=(s.writtenSerial||0)+1;clearItem(s)}
 function skip(s,t){const paid=Math.min(.25,balance(t));t.tokens=balance(t)-paid;t.keepersSpentOnNew=(t.keepersSpentOnNew||0)+paid;s.writtenRecords||=[];if(s.stage==='write')s.writtenRecords.push({given:s.problem?.f||'',skipped:true,firstTry:false,serial:s.writtenSerial||0});s.replacements=(s.replacements||0)+1;return paid}
 function canMaster(s){return !!s.masteryQualified&&s.pairResolved&&!s.writtenMissed&&(s.writtenStreak||0)>=target}
 root.TransformationStudioRules={target,cooldown,normalize,balance,earn,miss,completePair,clearItem,nextWritten,skip,canMaster};
})(typeof window==='undefined'?globalThis:window);

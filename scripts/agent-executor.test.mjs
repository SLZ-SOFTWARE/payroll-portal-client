import test from 'node:test';
import assert from 'node:assert/strict';
import {createTokenLedger} from './agent-router.mjs';
import {executeTask} from './agent-executor.mjs';
function setup(run) {
 const ledger=createTokenLedger(100);
 return {ledger, id:'task-1', policy:{limits:{max_round_minutes:45,parallel_tasks:2,max_attempts_per_tier:2,max_round_tokens:100}}, task:{risk:'routine'}, state:{elapsedMinutes:0,activeTasks:0,attempts:0,secretDetected:false}, agents:[{id:'local',authorized:true,available:true,validated:true,telemetry:true,estimatedCostUsd:0,quality:1,estimatedTokens:60}], executors:new Map([['local',{zeroCost:true,enforcesTotalTokenLimit:true,run}]])};
}
test('reserves before dispatch and settles actual usage',async()=>{
 const args=setup(async ({maxTotalTokens})=>{assert.equal(maxTotalTokens,60);assert.equal(args.ledger.snapshot().reservedTokens,60);return {totalTokens:40,result:'ok'};});
 assert.deepEqual(await executeTask(args),{status:'completed',result:'ok'});
 assert.equal(args.ledger.snapshot().usedTokens,40);
});
test('unknown telemetry blocks subsequent dispatch',async()=>{
 const args=setup(async()=>{throw new Error('unavailable');});
 assert.equal((await executeTask(args)).status,'blocked');
 assert.equal(args.ledger.snapshot().blocked,true);
});
test('rejects executor without token enforcement',async()=>{
 const args=setup(async()=>{assert.fail('unexpected dispatch');});
 args.executors.get('local').enforcesTotalTokenLimit=false;
 assert.equal((await executeTask(args)).status,'blocked');
});
test('overrun blocks ledger',async()=>{
 const args=setup(async()=>({totalTokens:61}));
 assert.equal((await executeTask(args)).status,'blocked');
 assert.equal(args.ledger.snapshot().blocked,true);
});

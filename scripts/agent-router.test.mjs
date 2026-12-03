import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {selectAgent, createTokenLedger} from './agent-router.mjs';
const policy=JSON.parse(readFileSync(new URL('../docs/agent-routing-policy.json',import.meta.url)));
const state={elapsedMinutes:0,activeTasks:0,attempts:0,secretDetected:false,usedTokens:0,reservedTokens:0};
const agent={id:'local',authorized:true,available:true,validated:true,telemetry:true,estimatedCostUsd:0,quality:3,estimatedTokens:100};
test('routes validated free agent',()=>assert.equal(selectAgent(policy,{risk:'implementation'},[agent],state),'local'));
test('rejects unknown cost and paid agents',()=>{for(const cost of [undefined,0.01]) assert.equal(selectAgent(policy,{risk:'routine'},[{...agent,estimatedCostUsd:cost}],state),null)});
test('fails closed at limits or secret detection',()=>{for(const patch of [{activeTasks:2},{attempts:2},{elapsedMinutes:45},{secretDetected:true}]) assert.equal(selectAgent(policy,{risk:'routine'},[agent],{...state,...patch}),null)});
test('high risk requires stronger agent',()=>assert.equal(selectAgent(policy,{risk:'high_risk'},[{...agent,quality:2}],state),null));
test('rejects unknown or exhausted cumulative budget',()=>{for(const patch of [{usedTokens:undefined},{reservedTokens:-1},{usedTokens:32000},{usedTokens:31901},{usedTokens:31000,reservedTokens:950}]) assert.equal(selectAgent(policy,{risk:'routine'},[agent],{...state,...patch}),null)});
test('accepts exact remaining budget',()=>assert.equal(selectAgent(policy,{risk:'routine'},[agent],{...state,usedTokens:31000,reservedTokens:900}),'local'));

test('ledger prevents overlapping reservations exceeding budget',()=>{
  const ledger=createTokenLedger(100);
  assert.equal(ledger.reserve('a',60),true);
  assert.equal(ledger.reserve('b',50),false);
  assert.equal(ledger.reserve('a',10),false);
  ledger.settle('a',40);
  assert.equal(ledger.reserve('b',60),true);
  assert.deepEqual(ledger.snapshot(),{usedTokens:40,reservedTokens:60,blocked:false});
});
test('ledger blocks dispatch on overrun or missing telemetry',()=>{
  for(const actual of [11,undefined]){
    const ledger=createTokenLedger(100);
    ledger.reserve('a',10);
    if(actual===undefined) assert.throws(()=>ledger.settle('a',actual));
    else ledger.settle('a',actual);
    assert.equal(ledger.reserve('b',1),false);
    assert.equal(ledger.snapshot().blocked,true);
  }
});

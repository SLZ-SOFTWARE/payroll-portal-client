import { selectAgent } from './agent-router.mjs';

// Provider adapters must enforce the total token ceiling before dispatch.
// No implicit fallback, credentials, logging, or paid provider selection.
export async function executeTask({policy, task, agents, state, ledger, executors, id}) {
  const snapshot = ledger.snapshot();
  if (snapshot.blocked) return {status:'blocked'};
  const agentId = selectAgent(policy, task, agents, {...state, ...snapshot});
  const agent = agents.find(a => a.id === agentId);
  const executor = executors.get(agentId);
  if (!agent || !executor || executor.enforcesTotalTokenLimit !== true ||
      executor.zeroCost !== true || typeof executor.run !== 'function') return {status:'blocked'};
  if (!ledger.reserve(id, agent.estimatedTokens)) return {status:'blocked'};
  try {
    const response = await executor.run({task, maxTotalTokens:agent.estimatedTokens});
    ledger.settle(id, response?.totalTokens);
    return ledger.snapshot().blocked ? {status:'blocked'} : {status:'completed', result:response.result};
  } catch {
    // Unknown usage must not release the reservation or permit further calls.
    try { ledger.settle(id, NaN); } catch {}
    return {status:'blocked'};
  }
}

// Pure routing decision; no provider calls or credentials.
export function selectAgent(policy, task, agents, state) {
  const limits = policy.limits;
  if (!Number.isFinite(state.elapsedMinutes) || state.elapsedMinutes >= limits.max_round_minutes ||
      !Number.isInteger(state.activeTasks) || state.activeTasks < 0 || state.activeTasks >= limits.parallel_tasks ||
      !Number.isInteger(state.attempts) || state.attempts < 0 || state.attempts >= limits.max_attempts_per_tier ||
      state.secretDetected !== false) return null;
  if (!['routine','implementation','high_risk'].includes(task.risk)) return null;
  const budget = limits.max_round_tokens;
  const used = state.usedTokens;
  const reserved = state.reservedTokens;
  if (![budget, used, reserved].every(Number.isSafeInteger) ||
      budget <= 0 || used < 0 || reserved < 0 || used > budget ||
      reserved > budget - used) return null;
  const remaining = budget - used - reserved;
  const eligible = agents.filter(a => a.authorized === true && a.available === true &&
    a.validated === true && a.telemetry === true && a.estimatedCostUsd === 0 &&
    Number.isFinite(a.quality) && Number.isSafeInteger(a.estimatedTokens) && a.estimatedTokens > 0 && a.estimatedTokens <= remaining &&
    a.quality >= ({routine:1,implementation:2,high_risk:3}[task.risk]));
  eligible.sort((a,b) => task.risk === 'high_risk'
    ? b.quality-a.quality || a.estimatedTokens-b.estimatedTokens
    : a.estimatedTokens-b.estimatedTokens || b.quality-a.quality);
  return eligible[0]?.id ?? null;
}

// Single-process ledger. Reserve synchronously before dispatch; never share across workers.
export function createTokenLedger(budget) {
  if (!Number.isSafeInteger(budget) || budget <= 0) throw new RangeError('Invalid budget');
  let used = 0, reserved = 0, blocked = false;
  const pending = new Map();
  return {
    snapshot: () => ({usedTokens: used, reservedTokens: reserved, blocked}),
    reserve(id, tokens) {
      if (blocked || typeof id !== 'string' || !id || pending.has(id) ||
          !Number.isSafeInteger(tokens) || tokens <= 0 || tokens > budget - used - reserved) return false;
      pending.set(id, tokens);
      reserved += tokens;
      return true;
    },
    settle(id, actual) {
      if (!pending.has(id)) throw new Error('Unknown reservation');
      if (!Number.isSafeInteger(actual) || actual < 0 || actual > Number.MAX_SAFE_INTEGER - used) {
        blocked = true;
        throw new RangeError('Invalid usage telemetry');
      }
      const allocation = pending.get(id);
      pending.delete(id);
      reserved -= allocation;
      used += actual;
      if (actual > allocation || used > budget - reserved) blocked = true;
    }
  };
}

// Pure routing decision; no provider calls or credentials.
export function selectAgent(policy, task, agents, state) {
  const limits = policy.limits;
  if (!Number.isFinite(state.elapsedMinutes) || state.elapsedMinutes >= limits.max_round_minutes ||
      !Number.isInteger(state.activeTasks) || state.activeTasks < 0 || state.activeTasks >= limits.parallel_tasks ||
      !Number.isInteger(state.attempts) || state.attempts < 0 || state.attempts >= limits.max_attempts_per_tier ||
      state.secretDetected !== false) return null;
  if (!['routine','implementation','high_risk'].includes(task.risk)) return null;
  const eligible = agents.filter(a => a.authorized === true && a.available === true &&
    a.validated === true && a.telemetry === true && a.estimatedCostUsd === 0 &&
    Number.isFinite(a.quality) && Number.isFinite(a.estimatedTokens) && a.estimatedTokens >= 0 &&
    a.quality >= ({routine:1,implementation:2,high_risk:3}[task.risk]));
  eligible.sort((a,b) => task.risk === 'high_risk'
    ? b.quality-a.quality || a.estimatedTokens-b.estimatedTokens
    : a.estimatedTokens-b.estimatedTokens || b.quality-a.quality);
  return eligible[0]?.id ?? null;
}

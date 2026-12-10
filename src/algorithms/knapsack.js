/**
 * 0/1 Knapsack Algorithm — Dynamic Programming
 * Hospital Emergency Resource Allocation System
 *
 * Recurrence Relation:
 *   DP[i][w] = DP[i-1][w]                              if weight[i] > w
 *   DP[i][w] = max(DP[i-1][w], value[i] + DP[i-1][w-weight[i]])  otherwise
 */

/**
 * Runs the full 0/1 Knapsack DP and records every step for animation.
 * @param {Array} patients - Array of { id, name, weight, value, ... }
 * @param {number} capacity - Total available resource capacity
 * @returns {{ dp, maxBenefit, selected, steps }}
 */
export function knapsack(patients, capacity) {
  const n = patients.length;

  // Build (n+1) x (capacity+1) DP table initialized to 0
  const dp = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));

  const steps = []; // Records each cell computation for animation

  for (let i = 1; i <= n; i++) {
    const patient = patients[i - 1];
    const { weight, value } = patient;

    for (let w = 0; w <= capacity; w++) {
      const exclude = dp[i - 1][w];

      if (weight <= w) {
        const include = value + dp[i - 1][w - weight];
        const decision = include > exclude ? 'include' : 'exclude';
        dp[i][w] = Math.max(exclude, include);

        steps.push({
          i,
          w,
          patientIndex: i - 1,
          patient,
          excludeValue: exclude,
          includeValue: include,
          decision,
          cellValue: dp[i][w],
          dpSnapshot: dp.map(row => [...row]), // full snapshot for replay
        });
      } else {
        dp[i][w] = exclude;
        steps.push({
          i,
          w,
          patientIndex: i - 1,
          patient,
          excludeValue: exclude,
          includeValue: null,
          decision: 'exclude', // can't include — too heavy
          cellValue: dp[i][w],
          dpSnapshot: dp.map(row => [...row]),
        });
      }
    }
  }

  // Traceback to find selected patients
  const selected = [];
  let w = capacity;
  for (let i = n; i > 0; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      selected.push({ ...patients[i - 1], selectedAt: i });
      w -= patients[i - 1].weight;
    }
  }

  const totalWeightUsed = selected.reduce((sum, p) => sum + p.weight, 0);
  const rejected = patients.filter(p => !selected.find(s => s.id === p.id));

  return {
    dp,
    maxBenefit: dp[n][capacity],
    selected,
    rejected,
    totalWeightUsed,
    unusedCapacity: capacity - totalWeightUsed,
    utilizationPercent: capacity > 0 ? Math.round((totalWeightUsed / capacity) * 100) : 0,
    steps,
    n,
    capacity,
  };
}

/**
 * Returns a minimal step-by-step explanation array for display.
 */
export function getAlgorithmSteps(patients, capacity) {
  const result = knapsack(patients, capacity);
  return result;
}

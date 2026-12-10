/**
 * Greedy Algorithm for Patient Allocation
 * Selects patients sorted by priority-to-resource ratio (value/weight)
 */
export function greedyKnapsack(patients, capacity) {
  // Sort by value/weight ratio descending
  const sorted = [...patients]
    .map(p => ({ ...p, ratio: p.value / p.weight }))
    .sort((a, b) => b.ratio - a.ratio);

  const selected = [];
  let remainingCapacity = capacity;

  for (const patient of sorted) {
    if (patient.weight <= remainingCapacity) {
      selected.push(patient);
      remainingCapacity -= patient.weight;
    }
  }

  const totalWeightUsed = selected.reduce((sum, p) => sum + p.weight, 0);
  const totalBenefit = selected.reduce((sum, p) => sum + p.value, 0);
  const rejected = patients.filter(p => !selected.find(s => s.id === p.id));

  return {
    selected,
    rejected,
    maxBenefit: totalBenefit,
    totalWeightUsed,
    unusedCapacity: capacity - totalWeightUsed,
    utilizationPercent: capacity > 0 ? Math.round((totalWeightUsed / capacity) * 100) : 0,
  };
}

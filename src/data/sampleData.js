const CONDITIONS = [
  'Acute Respiratory Failure', 'Severe Sepsis', 'Multiple Trauma',
  'Cardiac Arrest', 'Stroke', 'Renal Failure', 'Liver Failure',
  'Severe Burns', 'Pneumonia', 'Diabetic Ketoacidosis',
  'Pulmonary Embolism', 'Meningitis', 'Spinal Cord Injury',
  'Anaphylaxis', 'Heart Failure', 'Pancreatitis', 'GI Bleed',
  'Head Trauma', 'Septic Shock', 'ARDS',
];

const FIRST_NAMES = [
  'Aarav', 'Priya', 'Rahul', 'Sneha', 'Vikram', 'Ananya',
  'Rohan', 'Deepa', 'Arjun', 'Kavya', 'Suresh', 'Meera',
  'Kiran', 'Nisha', 'Ravi', 'Sunita', 'Aditya', 'Pooja',
  'Manish', 'Divya', 'Rajesh', 'Lakshmi', 'Sanjay', 'Geeta',
];

const LAST_NAMES = [
  'Sharma', 'Patel', 'Singh', 'Kumar', 'Verma', 'Gupta',
  'Rao', 'Joshi', 'Nair', 'Reddy', 'Iyer', 'Chatterjee',
  'Das', 'Mishra', 'Pillai', 'Menon', 'Shah', 'Mehta',
];

const SEVERITY_LEVELS = ['Critical', 'High', 'Medium', 'Low'];

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function generateSamplePatients(count = 12) {
  const usedIds = new Set();
  const patients = [];

  for (let i = 0; i < count; i++) {
    let id;
    do { id = `P${rand(100, 999)}`; } while (usedIds.has(id));
    usedIds.add(id);

    const severity = pick(SEVERITY_LEVELS);
    const weight = severity === 'Critical' ? rand(8, 15)
                 : severity === 'High'     ? rand(5, 10)
                 : severity === 'Medium'   ? rand(3, 7)
                 :                          rand(1, 4);

    const value = severity === 'Critical' ? rand(70, 100)
                : severity === 'High'     ? rand(50, 75)
                : severity === 'Medium'   ? rand(25, 55)
                :                          rand(10, 30);

    patients.push({
      id,
      name: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
      age: rand(18, 85),
      condition: pick(CONDITIONS),
      severity,
      weight,   // resource units required
      value,    // priority score
    });
  }

  return patients;
}

export const SAMPLE_SCENARIO_DESCRIPTION =
  'This scenario simulates a hospital during a mass casualty event with limited ICU and ventilator resources.';

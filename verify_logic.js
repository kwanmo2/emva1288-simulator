import { calculateSNR, calculateDynamicRange, calculatePhotons } from './src/utils/emva1288.js';

console.log('Running Verification...');

// Test Case 1: Ideal SNR (Shot Noise Limited)
// If QE=1, Noise=0, Saturation=Infinity
// SNR = 20 log10(sqrt(Photons))
const photons = 10000;
const snrIdeal = calculateSNR(photons, 1, 0, Infinity);
const expectedIdeal = 20 * Math.log10(Math.sqrt(photons)); // 20 * log10(100) = 40 dB
console.log(`Test 1 (Ideal SNR): Expected ${expectedIdeal.toFixed(2)}, Got ${snrIdeal.toFixed(2)} -> ${Math.abs(snrIdeal - expectedIdeal) < 0.01 ? 'PASS' : 'FAIL'}`);

// Test Case 2: Saturation
// If Photons * QE > Saturation, Signal = Saturation
const sat = 1000;
const snrSat = calculateSNR(2000, 1, 0, sat);
// Signal = 1000. Noise = sqrt(1000). SNR = 1000/sqrt(1000) = sqrt(1000)
const expectedSat = 20 * Math.log10(Math.sqrt(sat));
console.log(`Test 2 (Saturation): Expected ${expectedSat.toFixed(2)}, Got ${snrSat.toFixed(2)} -> ${Math.abs(snrSat - expectedSat) < 0.01 ? 'PASS' : 'FAIL'}`);

// Test Case 3: Dynamic Range
// DR = 20 log10(Sat / DarkNoise)
const darkNoise = 2;
const dr = calculateDynamicRange(sat, darkNoise);
const expectedDr = 20 * Math.log10(sat / darkNoise); // 20 * log10(500) approx 54 dB
console.log(`Test 3 (Dynamic Range): Expected ${expectedDr.toFixed(2)}, Got ${dr.toFixed(2)} -> ${Math.abs(dr - expectedDr) < 0.01 ? 'PASS' : 'FAIL'}`);

console.log('Verification Complete.');

/**
 * EMVA1288 Image Sensor Simulation Logic
 */

// Constants
const h = 6.62607015e-34; // Planck constant (J*s)
const c = 2.99792458e8;   // Speed of light (m/s)

/**
 * Calculates the number of photons hitting a pixel.
 * @param {number} irradiance - Light power density (W/m^2)
 * @param {number} wavelength - Light wavelength (m)
 * @param {number} pixelArea - Area of a pixel (m^2)
 * @param {number} exposureTime - Integration time (s)
 * @returns {number} Number of photons
 */
export function calculatePhotons(irradiance, wavelength, pixelArea, exposureTime) {
  const photonEnergy = (h * c) / wavelength;
  const powerPerPixel = irradiance * pixelArea;
  const energyPerPixel = powerPerPixel * exposureTime;
  return energyPerPixel / photonEnergy;
}

/**
 * Calculates the Signal-to-Noise Ratio (SNR) in dB.
 * @param {number} photons - Number of incident photons
 * @param {number} qe - Quantum Efficiency (0-1)
 * @param {number} readNoise - Read Noise (electrons)
 * @param {number} darkCurrent - Dark Current (electrons/sec/pixel)
 * @param {number} exposureTime - Exposure Time (microseconds)
 * @param {number} saturation - Saturation Capacity (electrons)
 * @returns {number} SNR in dB
 */
export function calculateSNR(photons, qe, readNoise, darkCurrent, exposureTime, saturation) {
  const signal = Math.min(photons * qe, saturation);

  // Noise Sources
  const shotNoiseSquared = signal; // Poisson variance = mean

  // Dark Noise = Read Noise + Dark Current Shot Noise
  // Dark Signal = darkCurrent * exposureTime (s)
  const exposureTimeSec = exposureTime / 1e6;
  const darkSignal = darkCurrent * exposureTimeSec;
  const darkShotNoiseSquared = darkSignal; // Poisson variance

  const readNoiseSquared = readNoise * readNoise;

  const totalNoise = Math.sqrt(shotNoiseSquared + darkShotNoiseSquared + readNoiseSquared);

  if (signal === 0) return 0;

  const snr = signal / totalNoise;
  return 20 * Math.log10(snr);
}

/**
 * Calculates Dynamic Range (DR) in dB.
 * @param {number} saturation - Saturation Capacity (electrons)
 * @param {number} readNoise - Read Noise (electrons)
 * @param {number} darkCurrent - Dark Current (electrons/sec/pixel)
 * @param {number} exposureTime - Exposure Time (microseconds)
 * @returns {number} Dynamic Range in dB
 */
export function calculateDynamicRange(saturation, readNoise, darkCurrent, exposureTime) {
  const exposureTimeSec = exposureTime / 1e6;
  const darkSignal = darkCurrent * exposureTimeSec;
  const darkShotNoiseSquared = darkSignal;
  const readNoiseSquared = readNoise * readNoise;

  const totalDarkNoise = Math.sqrt(readNoiseSquared + darkShotNoiseSquared);

  if (totalDarkNoise === 0) return Infinity;
  return 20 * Math.log10(saturation / totalDarkNoise);
}

/**
 * Generates Gaussian noise.
 * @param {number} mean 
 * @param {number} stdDev 
 * @returns {number}
 */
function gaussianRandom(mean, stdDev) {
  const u = 1 - Math.random();
  const v = Math.random();
  const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return z * stdDev + mean;
}

/**
 * Generates Poisson noise.
 */
function poissonRandom(lambda) {
  if (lambda > 20) {
    return Math.max(0, gaussianRandom(lambda, Math.sqrt(lambda)));
  }
  let L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  return k - 1;
}

/**
 * Simulates a pixel value given input parameters.
 * @param {number} inputPhotons - Incident photons
 * @param {number} qe - Quantum Efficiency (0-1)
 * @param {number} gain - System Gain (DN/e-)
 * @param {number} readNoise - Read Noise (electrons)
 * @param {number} darkCurrent - Dark Current (electrons/sec/pixel)
 * @param {number} exposureTime - Exposure Time (microseconds)
 * @param {number} saturation - Saturation Capacity (electrons)
 * @param {number} bitDepth - ADC Bit Depth (e.g., 8, 10, 12)
 * @returns {number} Digital Number (DN)
 */
export function simulatePixel(inputPhotons, qe, gain, readNoise, darkCurrent, exposureTime, saturation, bitDepth) {
  // 1. Conversion to electrons (Signal Shot Noise)
  const expectedSignalElectrons = inputPhotons * qe;
  let electrons = poissonRandom(expectedSignalElectrons);

  // 2. Dark Current (Dark Signal + Dark Shot Noise)
  const exposureTimeSec = exposureTime / 1e6;
  const expectedDarkElectrons = darkCurrent * exposureTimeSec;
  const darkElectrons = poissonRandom(expectedDarkElectrons);

  electrons += darkElectrons;

  // 3. Read Noise (Gaussian)
  electrons += gaussianRandom(0, readNoise);

  // 4. Saturation
  electrons = Math.min(electrons, saturation);
  electrons = Math.max(0, electrons);

  // 5. Conversion to DN (Gain)
  let dn = electrons * gain;

  // 6. Quantization
  const maxDN = Math.pow(2, bitDepth) - 1;
  dn = Math.min(dn, maxDN);
  dn = Math.round(dn);

  return dn;
}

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
 * @param {number} sigma_d - Temporal Dark Noise (electrons)
 * @param {number} saturation - Saturation Capacity (electrons)
 * @returns {number} SNR in dB
 */
export function calculateSNR(photons, qe, sigma_d, saturation) {
  const signal = Math.min(photons * qe, saturation);
  const shotNoiseSquared = signal; // Poisson variance = mean
  const darkNoiseSquared = sigma_d * sigma_d;
  const totalNoise = Math.sqrt(shotNoiseSquared + darkNoiseSquared);

  if (signal === 0) return 0;
  
  const snr = signal / totalNoise;
  return 20 * Math.log10(snr);
}

/**
 * Calculates Dynamic Range (DR) in dB.
 * @param {number} saturation - Saturation Capacity (electrons)
 * @param {number} sigma_d - Temporal Dark Noise (electrons)
 * @returns {number} Dynamic Range in dB
 */
export function calculateDynamicRange(saturation, sigma_d) {
  if (sigma_d === 0) return Infinity;
  return 20 * Math.log10(saturation / sigma_d);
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
  const z = Math.sqrt( -2.0 * Math.log( u ) ) * Math.cos( 2.0 * Math.PI * v );
  return z * stdDev + mean;
}

/**
 * Generates Poisson noise (approximation for large N).
 * For small N, we should use a proper Poisson generator, but for image simulation
 * where pixel values are usually > 10, Gaussian approximation is often used.
 * However, we'll implement a simple Knuth method for small lambda if needed,
 * but for performance on canvas, Gaussian approximation is standard for signal > 20.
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
 * @param {number} sigma_d - Temporal Dark Noise (electrons)
 * @param {number} saturation - Saturation Capacity (electrons)
 * @param {number} bitDepth - ADC Bit Depth (e.g., 8, 10, 12)
 * @returns {number} Digital Number (DN)
 */
export function simulatePixel(inputPhotons, qe, gain, sigma_d, saturation, bitDepth) {
    // 1. Conversion to electrons (Shot Noise)
    const expectedElectrons = inputPhotons * qe;
    let electrons = poissonRandom(expectedElectrons);

    // 2. Add Dark Noise (Read Noise + Dark Current Noise combined in sigma_d for simplicity)
    electrons += gaussianRandom(0, sigma_d);

    // 3. Saturation
    electrons = Math.min(electrons, saturation);
    electrons = Math.max(0, electrons);

    // 4. Conversion to DN (Gain)
    let dn = electrons * gain;

    // 5. Quantization
    const maxDN = Math.pow(2, bitDepth) - 1;
    dn = Math.min(dn, maxDN);
    dn = Math.round(dn);

    return dn;
}

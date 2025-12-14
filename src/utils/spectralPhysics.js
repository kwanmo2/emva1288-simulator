/**
 * Physics for spectral integration.
 */

/**
 * Calculates the Effective Quantum Efficiency by integrating QE and Light spectra.
 * Effective QE = Integral(Light(lambda) * QE(lambda)) / Integral(Light(lambda))
 * @param {Array<{x: number, y: number}>} qeCurve - QE Spectrum (y: 0-1 or %)
 * @param {Array<{x: number, y: number}>} lightCurve - Light Spectrum (y: arbitrary units)
 * @returns {number} Effective QE (0-1)
 */
export function calculateEffectiveQE(qeCurve, lightCurve) {
    if (!qeCurve || qeCurve.length === 0) return 0.5; // Default if missing
    if (!lightCurve || lightCurve.length === 0) return 0.5;

    // Normalize QE to 0-1 if it seems to be in % (max > 1.0)
    const maxQe = Math.max(...qeCurve.map(p => p.y));
    const qeScale = maxQe > 1.0 ? 0.01 : 1.0;

    // Find overlapping range
    const startX = Math.max(qeCurve[0].x, lightCurve[0].x);
    const endX = Math.min(qeCurve[qeCurve.length - 1].x, lightCurve[lightCurve.length - 1].x);

    if (startX >= endX) return 0; // No overlap

    let totalPhotons = 0;
    let detectedPhotons = 0;

    // Step through the range (assuming 10nm steps matching interpolation)
    // We search simply or use a Map for O(1) lookups if dense
    // Since arrays are small (~60 points), O(N) is fine.

    // Create lookups for easier math
    const qeMap = new Map(qeCurve.map(p => [p.x, p.y * qeScale]));
    const lightMap = new Map(lightCurve.map(p => [p.x, p.y]));

    // Get all unique X points in range to integrate
    // Ideally we re-interpolate both to common grid before calling this function
    // For now, let's assume they are on the common grid (e.g. 10nm steps)

    for (let x = startX; x <= endX; x += 10) {
        const qe = qeMap.get(x) || 0;
        const light = lightMap.get(x) || 0;

        detectedPhotons += light * qe;
        totalPhotons += light;
    }

    if (totalPhotons === 0) return 0;
    return detectedPhotons / totalPhotons;
}

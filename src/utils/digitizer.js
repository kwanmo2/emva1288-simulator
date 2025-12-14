/**
 * Utilities for extracting data from chart images.
 */

/**
 * Maps a pixel coordinate (x or y) to a graph value using 2 calibration points.
 * @param {number} pixel - Current pixel coordinate
 * @param {number} p1 - Pixel coordinate of calibration point 1
 * @param {number} v1 - Value of calibration point 1
 * @param {number} p2 - Pixel coordinate of calibration point 2
 * @param {number} v2 - Value of calibration point 2
 * @returns {number} Mapped value
 */
export function mapPixelToValue(pixel, p1, v1, p2, v2) {
    if (p1 === p2) return v1;
    const slope = (v2 - v1) / (p2 - p1);
    return v1 + slope * (pixel - p1);
}

/**
 * Interpolates a set of points into a dense spectrum array (linear interpolation).
 * @param {Array<{x: number, y: number}>} points - Sorted extracted points
 * @param {number} startX - Start wavelength (e.g. 400)
 * @param {number} endX - End wavelength (e.g. 1000)
 * @param {number} step - Step size (e.g. 10)
 * @returns {Array<{x: number, y: number}>} Interpolated series
 */
export function interpolateCurve(points, startX = 400, endX = 1000, step = 10) {
    if (!points || points.length < 2) return [];

    // Ensure sorted by X
    const sorted = [...points].sort((a, b) => a.x - b.x);

    const result = [];

    for (let x = startX; x <= endX; x += step) {
        // Find surrounding points
        let pBelow = sorted[0];
        let pAbove = sorted[sorted.length - 1];

        // Extrapolation: Clamp to ends
        if (x <= sorted[0].x) {
            result.push({ x, y: sorted[0].y });
            continue;
        }
        if (x >= sorted[sorted.length - 1].x) {
            result.push({ x, y: sorted[sorted.length - 1].y });
            continue;
        }

        for (let i = 0; i < sorted.length - 1; i++) {
            if (x >= sorted[i].x && x <= sorted[i + 1].x) {
                pBelow = sorted[i];
                pAbove = sorted[i + 1];
                break;
            }
        }

        const t = (x - pBelow.x) / (pAbove.x - pBelow.x);
        const y = pBelow.y + t * (pAbove.y - pBelow.y);
        result.push({ x, y });
    }

    return result;
}

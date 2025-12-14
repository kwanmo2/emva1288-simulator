/**
 * Generates test patterns on a canvas context.
 */

/**
 * Draws a Line Pair pattern (Sine/Square waves).
 * @param {CanvasRenderingContext2D} ctx 
 * @param {number} width 
 * @param {number} height 
 * @param {number} periodPixels - Width of one black+white cycle in pixels
 * @param {string} type - 'sine' or 'square'
 * @param {number} angle - Rotation angle in radians
 */
export function drawLinePairs(ctx, width, height, periodPixels, type = 'square', angle = 0) {
    ctx.clearRect(0, 0, width, height);

    // Create offscreen canvas for rotation
    const offCanvas = document.createElement('canvas');
    // Make it large enough to cover rotation
    const diag = Math.sqrt(width * width + height * height);
    offCanvas.width = diag;
    offCanvas.height = diag;
    const offCtx = offCanvas.getContext('2d');

    offCtx.fillStyle = '#000';
    offCtx.fillRect(0, 0, diag, diag);

    const numCycles = Math.ceil(diag / periodPixels);

    for (let i = 0; i < numCycles; i++) {
        const x = i * periodPixels;
        if (type === 'square') {
            offCtx.fillStyle = '#fff';
            offCtx.fillRect(x, 0, periodPixels / 2, diag);
        } else {
            // Sine wave approximation via gradient
            const gradient = offCtx.createLinearGradient(x, 0, x + periodPixels, 0);
            for (let j = 0; j <= 20; j++) {
                const pos = j / 20;
                const val = 0.5 + 0.5 * Math.sin(pos * 2 * Math.PI);
                const color = Math.floor(val * 255);
                gradient.addColorStop(pos, `rgb(${color},${color},${color})`);
            }
            offCtx.fillStyle = gradient;
            offCtx.fillRect(x, 0, periodPixels, diag);
        }
    }

    // Draw rotated on main canvas
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate(angle);
    ctx.drawImage(offCanvas, -diag / 2, -diag / 2);
    ctx.restore();
}

/**
 * Draws a simplified USAF 1951 Resolution Chart pattern.
 * @param {CanvasRenderingContext2D} ctx 
 * @param {number} width 
 * @param {number} height 
 * @param {number} scale - Global scaling factor
 */
export function drawUSAF1951(ctx, width, height, scale = 1.0) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#000';

    const elements = [1, 2, 3, 4, 5, 6];
    const groups = [-2, -1, 0, 1, 2, 3];

    const drawThreeBars = (x, y, w, h, vertical) => {
        if (vertical) {
            ctx.fillRect(x, y, w, h);
            ctx.fillRect(x + 2 * w, y, w, h);
            ctx.fillRect(x + 4 * w, y, w, h);
        } else {
            ctx.fillRect(x, y, h, w);
            ctx.fillRect(x, y + 2 * w, h, w);
            ctx.fillRect(x, y + 4 * w, h, w);
        }
    };

    let currentX = 50 * scale;
    let currentY = 50 * scale;

    // Simplified rendering of groups
    groups.forEach(group => {
        const baseSize = 20 * Math.pow(0.5, group) * scale;

        ctx.font = `${Math.max(10, baseSize)}px Arial`;
        ctx.fillText(`Group ${group}`, currentX, currentY - 5);

        elements.forEach((el, idx) => {
            const elScale = Math.pow(2, (el - 1) / 6);
            const size = baseSize / elScale;
            // Bar width = size / 5 for 5-bar equivalent space? 
            // Standard: Bar width = Space width. 3 Bars. Total width = 5 * barWidth.
            // Frequency = 1 line pair / (2 * barWidth).
            const barWidth = size / 2.5; // Approx

            drawThreeBars(currentX, currentY + idx * (size * 3), barWidth, size * 2.5, false); // Horizontal
            drawThreeBars(currentX + size * 3, currentY + idx * (size * 3), barWidth, size * 2.5, true); // Vertical
        });

        currentX += 80 * Math.pow(0.8, group) * scale;
    });
}

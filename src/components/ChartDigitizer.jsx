import React, { useRef, useState, useEffect } from 'react';
import { mapPixelToValue, interpolateCurve } from '../utils/digitizer';

/**
 * Component for digitizing chart images.
 * Steps:
 * 1. Upload Image
 * 2. Set X-Axis Range (Click 2 points, enter values)
 * 3. Set Y-Axis Range (Click 2 points, enter values)
 * 4. Sample Curve (Click points)
 * 5. Finish (Return data)
 */
const ChartDigitizer = ({ title, onComplete, onCancel }) => {
    const canvasRef = useRef(null);
    const [imageSrc, setImageSrc] = useState(null);
    const [step, setStep] = useState('upload'); // upload, calX, calY, sample

    // Calibration State -- [point1, point2]
    const [calXPoints, setCalXPoints] = useState([]);
    const [calYPoints, setCalYPoints] = useState([]);

    // User input values for calibration
    const [calXValues, setCalXValues] = useState([400, 1000]); // Default nm
    const [calYValues, setCalYValues] = useState([0, 1]);       // Default val

    const [curvePoints, setCurvePoints] = useState([]);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (evt) => {
                setImageSrc(evt.target.result);
                setStep('calX');
                setCalXPoints([]);
                setCalYPoints([]);
                setCurvePoints([]);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCanvasClick = (e) => {
        if (!imageSrc) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (step === 'calX') {
            if (calXPoints.length < 2) {
                setCalXPoints([...calXPoints, { x, y }]);
            }
        } else if (step === 'calY') {
            if (calYPoints.length < 2) {
                setCalYPoints([...calYPoints, { x, y }]);
            }
        } else if (step === 'sample') {
            setCurvePoints([...curvePoints, { x, y }]);
        }
    };

    // Render Canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !imageSrc) return;
        const ctx = canvas.getContext('2d');

        const img = new Image();
        img.onload = () => {
            // Check aspect ratio to fit
            // Just assume default canvas size for now or resize
            // Resize canvas to match image (clamped to max width)
            const maxWidth = 600;
            const sf = Math.min(1, maxWidth / img.width);
            canvas.width = img.width * sf;
            canvas.height = img.height * sf;

            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            // Draw Points
            const drawPoint = (p, color, label) => {
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, 4, 0, 2 * Math.PI);
                ctx.fill();
                if (label) {
                    ctx.fillStyle = 'white';
                    ctx.strokeStyle = 'black';
                    ctx.lineWidth = 2;
                    ctx.strokeText(label, p.x + 8, p.y);
                    ctx.fillText(label, p.x + 8, p.y);
                }
            };

            calXPoints.forEach((p, i) => drawPoint(p, 'red', `X${i + 1}`));
            calYPoints.forEach((p, i) => drawPoint(p, 'blue', `Y${i + 1}`));
            curvePoints.forEach(p => drawPoint(p, 'lime', null));

            // Connect curve points
            if (curvePoints.length > 1) {
                ctx.strokeStyle = 'lime';
                ctx.lineWidth = 2;
                ctx.beginPath();
                const sorted = [...curvePoints].sort((a, b) => a.x - b.x);
                ctx.moveTo(sorted[0].x, sorted[0].y);
                for (let i = 1; i < sorted.length; i++) ctx.lineTo(sorted[i].x, sorted[i].y);
                ctx.stroke();
            }

            // Crosshair
            ctx.strokeStyle = 'rgba(255,255,255,0.5)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(mousePos.x, 0);
            ctx.lineTo(mousePos.x, canvas.height);
            ctx.moveTo(0, mousePos.y);
            ctx.lineTo(canvas.width, mousePos.y);
            ctx.stroke();
        };
        img.src = imageSrc;
    }, [imageSrc, calXPoints, calYPoints, curvePoints, mousePos]);

    const handleFinish = () => {
        if (calXPoints.length < 2 || calYPoints.length < 2 || curvePoints.length < 2) return;

        // Process data
        const extracted = curvePoints.map(p => {
            const valX = mapPixelToValue(p.x, calXPoints[0].x, parseFloat(calXValues[0]), calXPoints[1].x, parseFloat(calXValues[1]));
            const valY = mapPixelToValue(p.y, calYPoints[0].y, parseFloat(calYValues[0]), calYPoints[1].y, parseFloat(calYValues[1]));
            return { x: valX, y: valY };
        });

        // Interpolate to dense grid
        const interpolated = interpolateCurve(extracted, parseFloat(calXValues[0]), parseFloat(calXValues[1]), 10);

        onComplete(interpolated);
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.8)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div className="glass-panel" style={{ padding: '2rem', maxWidth: '800px', maxHeight: '90vh', overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
                <h2 style={{ marginTop: 0 }}>{title || 'Chart Digitizer'}</h2>

                <div style={{ marginBottom: '1rem' }}>
                    {step === 'upload' && <p>Upload an image of the chart.</p>}
                    {step === 'calX' && <p>Click 2 points on the X-axis (e.g. min and max wavelength).</p>}
                    {step === 'calY' && <p>Click 2 points on the Y-axis (e.g. 0 and 1).</p>}
                    {step === 'sample' && <p>Click points along the curve line. More points = smoother.</p>}
                </div>

                {step === 'upload' && (
                    <input type="file" accept="image/*" onChange={handleImageUpload} />
                )}

                {imageSrc && (
                    <canvas
                        ref={canvasRef}
                        style={{ cursor: 'crosshair', border: '1px solid #555', maxWidth: '100%' }}
                        onClick={handleCanvasClick}
                        onMouseMove={(e) => {
                            const rect = canvasRef.current.getBoundingClientRect();
                            setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
                        }}
                    />
                )}

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                    {step === 'calX' && (
                        <>
                            <input type="number" placeholder="Value X1" value={calXValues[0]} onChange={e => setCalXValues([e.target.value, calXValues[1]])} style={{ width: '80px' }} />
                            <input type="number" placeholder="Value X2" value={calXValues[1]} onChange={e => setCalXValues([calXValues[0], e.target.value])} style={{ width: '80px' }} />
                            <button onClick={() => setStep('calY')} disabled={calXPoints.length < 2}>Next: Calibrate Y</button>
                        </>
                    )}
                    {step === 'calY' && (
                        <>
                            <input type="number" placeholder="Value Y1" value={calYValues[0]} onChange={e => setCalYValues([e.target.value, calYValues[1]])} style={{ width: '80px' }} />
                            <input type="number" placeholder="Value Y2" value={calYValues[1]} onChange={e => setCalYValues([calYValues[0], e.target.value])} style={{ width: '80px' }} />
                            <button onClick={() => setStep('sample')} disabled={calYPoints.length < 2}>Next: Sample Curve</button>
                        </>
                    )}
                    {step === 'sample' && (
                        <>
                            <button onClick={() => setCurvePoints([])}>Clear Points</button>
                            <button className="primary" onClick={handleFinish} disabled={curvePoints.length < 2}>Finish & Import</button>
                        </>
                    )}
                    <button onClick={onCancel} style={{ marginLeft: 'auto', background: 'transparent' }}>Cancel</button>
                </div>
            </div>
        </div>
    );
};

export default ChartDigitizer;

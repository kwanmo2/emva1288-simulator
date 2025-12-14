import React, { useRef, useEffect, useState } from 'react';
import { simulatePixel } from '../utils/emva1288';
import Histogram from './Histogram';

const SimulationView = ({ parameters }) => {
    const canvasRef = useRef(null);
    const sourceCanvasRef = useRef(null); // Stores the "true" scene (Full Res)
    const simulatedCanvasRef = useRef(null); // Stores the simulated scene (Full Res)

    const [imageSrc, setImageSrc] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [simulationMode, setSimulationMode] = useState('image'); // 'image' | 'uniform'
    const [uniformIntensity, setUniformIntensity] = useState(50); // % of max range
    const [histogramData, setHistogramData] = useState([]);

    // Viewport State
    const [scale, setScale] = useState(1);
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

    // Initialize offscreen canvases
    useEffect(() => {
        if (!sourceCanvasRef.current) {
            sourceCanvasRef.current = document.createElement('canvas');
            sourceCanvasRef.current.width = 600;
            sourceCanvasRef.current.height = 400;
        }
        if (!simulatedCanvasRef.current) {
            simulatedCanvasRef.current = document.createElement('canvas');
            simulatedCanvasRef.current.width = 600;
            simulatedCanvasRef.current.height = 400;
        }
    }, []);

    // Update Source Canvas based on Mode/Input
    useEffect(() => {
        const srcCanvas = sourceCanvasRef.current;
        if (!srcCanvas) return;
        const ctx = srcCanvas.getContext('2d');
        const width = srcCanvas.width;
        const height = srcCanvas.height;

        // Ensure simulated canvas matches source dimensions
        if (simulatedCanvasRef.current) {
            simulatedCanvasRef.current.width = width;
            simulatedCanvasRef.current.height = height;
        }

        if (simulationMode === 'uniform') {
            const val = Math.floor((uniformIntensity / 100) * 255);
            ctx.fillStyle = `rgb(${val}, ${val}, ${val})`;
            ctx.fillRect(0, 0, width, height);
        } else {
            if (imageSrc) {
                const img = new Image();
                img.onload = () => {
                    ctx.drawImage(img, 0, 0, width, height);
                };
                img.src = imageSrc;
            } else {
                const gradient = ctx.createLinearGradient(0, 0, width, height);
                gradient.addColorStop(0, '#101010');
                gradient.addColorStop(0.5, '#808080');
                gradient.addColorStop(1, '#ffffff');
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, width, height);

                ctx.fillStyle = '#ff0000';
                ctx.fillRect(50, 50, 100, 100);
                ctx.fillStyle = '#00ff00';
                ctx.beginPath();
                ctx.arc(300, 100, 50, 0, 2 * Math.PI);
                ctx.fill();
                ctx.fillStyle = '#0000ff';
                ctx.font = '30px Arial';
                ctx.fillText('EMVA1288', 150, 250);
            }
        }
    }, [simulationMode, uniformIntensity, imageSrc]);

    // Run Simulation (Full Resolution)
    useEffect(() => {
        if (!sourceCanvasRef.current || !simulatedCanvasRef.current) return;

        const srcCanvas = sourceCanvasRef.current;
        const simCanvas = simulatedCanvasRef.current;
        const sCtx = srcCanvas.getContext('2d');
        const dCtx = simCanvas.getContext('2d');

        const processImage = () => {
            setProcessing(true);
            const width = srcCanvas.width;
            const height = srcCanvas.height;

            const sourceData = sCtx.getImageData(0, 0, width, height);
            const destData = dCtx.createImageData(width, height);

            const { qe, gain, darkNoise, saturation, bitDepth, exposureTime, sensorType } = parameters;

            const bins = new Array(256).fill(0);

            for (let i = 0; i < sourceData.data.length; i += 4) {
                let r = sourceData.data[i] / 255;
                let g = sourceData.data[i + 1] / 255;
                let b = sourceData.data[i + 2] / 255;

                if (sensorType === 'Mono') {
                    // Convert to luminance
                    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

                    const inputPhotons = lum * exposureTime;
                    const simulatedDN = simulatePixel(inputPhotons, qe, gain, darkNoise, saturation, bitDepth);

                    const maxDN = Math.pow(2, bitDepth) - 1;
                    let displayVal = (simulatedDN / maxDN) * 255;
                    displayVal = Math.max(0, Math.min(255, displayVal));

                    destData.data[i] = displayVal;
                    destData.data[i + 1] = displayVal;
                    destData.data[i + 2] = displayVal;

                    const binIndex = Math.floor(displayVal);
                    bins[binIndex]++;
                } else {
                    // Color
                    const channels = [r, g, b];
                    for (let c = 0; c < 3; c++) {
                        const inputPhotons = channels[c] * exposureTime;
                        const simulatedDN = simulatePixel(inputPhotons, qe, gain, darkNoise, saturation, bitDepth);

                        const maxDN = Math.pow(2, bitDepth) - 1;
                        let displayVal = (simulatedDN / maxDN) * 255;
                        displayVal = Math.max(0, Math.min(255, displayVal));

                        destData.data[i + c] = displayVal;

                        if (c === 1) { // Histogram from Green
                            const binIndex = Math.floor(displayVal);
                            bins[binIndex]++;
                        }
                    }
                }
                destData.data[i + 3] = 255;
            }

            dCtx.putImageData(destData, 0, 0);

            const histData = bins.map((count, i) => ({ bin: i, count }));
            setHistogramData(histData);

            setProcessing(false);
        };

        const timeoutId = setTimeout(processImage, 50);
        return () => clearTimeout(timeoutId);

    }, [parameters, simulationMode, uniformIntensity, imageSrc]);

    // Render Viewport (Zoom/Pan)
    useEffect(() => {
        const canvas = canvasRef.current;
        const simCanvas = simulatedCanvasRef.current;
        if (!canvas || !simCanvas) return;

        const ctx = canvas.getContext('2d');

        // Clear
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw with transform
        ctx.save();
        ctx.imageSmoothingEnabled = false; // Pixelated for zoom
        ctx.translate(offset.x, offset.y);
        ctx.scale(scale, scale);
        ctx.drawImage(simCanvas, 0, 0);
        ctx.restore();

    }, [scale, offset, processing, parameters, simulationMode, uniformIntensity]);

    // Attach non-passive wheel listener to prevent scrolling
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const onWheel = (e) => {
            e.preventDefault();
        };

        canvas.addEventListener('wheel', onWheel, { passive: false });

        return () => {
            canvas.removeEventListener('wheel', onWheel);
        };
    }, []);

    // Event Handlers
    const handleWheel = (e) => {
        e.preventDefault();
        const zoomSensitivity = 0.001;
        const delta = -e.deltaY * zoomSensitivity;
        const newScale = Math.min(Math.max(0.1, scale + delta * scale), 50); // Max zoom 50x

        const rect = canvasRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const worldX = (mouseX - offset.x) / scale;
        const worldY = (mouseY - offset.y) / scale;

        const newOffset = {
            x: mouseX - worldX * newScale,
            y: mouseY - worldY * newScale
        };

        setScale(newScale);
        setOffset(newOffset);
    };

    const handleMouseDown = (e) => {
        setIsDragging(true);
        setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
    };

    const handleMouseMove = (e) => {
        if (isDragging) {
            setOffset({
                x: e.clientX - dragStart.x,
                y: e.clientY - dragStart.y
            });
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    const srcCanvas = sourceCanvasRef.current;
                    const maxDim = 2048;
                    let w = img.width;
                    let h = img.height;
                    if (w > maxDim || h > maxDim) {
                        const s = Math.min(maxDim / w, maxDim / h);
                        w *= s;
                        h *= s;
                    }
                    srcCanvas.width = w;
                    srcCanvas.height = h;

                    setScale(1);
                    setOffset({ x: 0, y: 0 });

                    setImageSrc(event.target.result);
                    setSimulationMode('image');
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="glass-panel" style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ margin: 0, color: 'var(--color-accent-primary)' }}>Simulation View</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {processing && <span style={{ color: 'var(--color-warning)' }}>Simulating...</span>}

                    <div style={{ display: 'flex', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)', padding: '2px' }}>
                        <button
                            onClick={() => setSimulationMode('image')}
                            style={{
                                padding: '0.25rem 0.75rem',
                                fontSize: '0.875rem',
                                backgroundColor: simulationMode === 'image' ? 'var(--color-bg-tertiary)' : 'transparent',
                                color: simulationMode === 'image' ? 'white' : 'var(--color-text-muted)',
                                boxShadow: 'none'
                            }}
                        >
                            Image
                        </button>
                        <button
                            onClick={() => setSimulationMode('uniform')}
                            style={{
                                padding: '0.25rem 0.75rem',
                                fontSize: '0.875rem',
                                backgroundColor: simulationMode === 'uniform' ? 'var(--color-bg-tertiary)' : 'transparent',
                                color: simulationMode === 'uniform' ? 'white' : 'var(--color-text-muted)',
                                boxShadow: 'none'
                            }}
                        >
                            Uniform
                        </button>
                    </div>
                </div>
            </div>

            {simulationMode === 'uniform' && (
                <div style={{ width: '100%', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <label style={{ whiteSpace: 'nowrap' }}>Mean Intensity ({uniformIntensity}%)</label>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={uniformIntensity}
                        onChange={(e) => setUniformIntensity(parseInt(e.target.value))}
                        style={{ flex: 1 }}
                    />
                </div>
            )}

            {simulationMode === 'image' && (
                <div style={{ width: '100%', marginBottom: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
                    <label className="button-label" style={{
                        cursor: 'pointer',
                        backgroundColor: 'var(--color-bg-tertiary)',
                        padding: '0.5rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.875rem'
                    }}>
                        Upload Image
                        <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                    </label>
                </div>
            )}

            <div style={{
                border: '1px solid var(--color-bg-tertiary)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-md)',
                position: 'relative',
                width: '100%',
                height: '600px', // Increased height
                cursor: isDragging ? 'grabbing' : 'grab'
            }}>
                <canvas
                    ref={canvasRef}
                    width={800} // Increased resolution
                    height={600}
                    style={{ display: 'block', width: '100%', height: '100%' }}
                    onWheel={handleWheel}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                />
                <div style={{ position: 'absolute', bottom: '10px', right: '10px', background: 'rgba(0,0,0,0.5)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>
                    Zoom: {Math.round(scale * 100)}%
                </div>
            </div>

            <Histogram data={histogramData} bitDepth={parameters.bitDepth} />

            <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
                <p>Scroll to Zoom, Drag to Pan. Visualizing noise and saturation effects.</p>
            </div>
        </div>
    );
};

export default SimulationView;

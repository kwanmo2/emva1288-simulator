import React, { useState } from 'react';
import ChartDigitizer from './ChartDigitizer';

const ParameterInput = ({ parameters, onChange, onImportSpectrum }) => {
    const [showDigitizer, setShowDigitizer] = useState(null); // 'qe' or 'light'

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        onChange(name, type === 'number' ? parseFloat(value) : value);
    };

    const handleDigitizerComplete = (data) => {
        onImportSpectrum(showDigitizer, data);
        setShowDigitizer(null);
    };

    return (
        <div className="glass-panel" style={{ width: '300px', padding: '1.5rem', overflowY: 'auto' }}>
            <h2 style={{ marginTop: 0, marginBottom: '1.5rem', color: 'var(--color-accent-primary)' }}>Parameters</h2>

            {showDigitizer && (
                <ChartDigitizer
                    title={showDigitizer === 'qe' ? "Digitize QE Curve" : "Digitize Light Spectrum"}
                    onComplete={handleDigitizerComplete}
                    onCancel={() => setShowDigitizer(null)}
                />
            )}

            <h3 style={{ marginBottom: '1rem', color: 'var(--color-text-secondary)' }}>Sensor</h3>

            <div className="input-group">
                <label htmlFor="sensorType">Sensor Type</label>
                <select
                    id="sensorType"
                    name="sensorType"
                    value={parameters.sensorType}
                    onChange={handleChange}
                    style={{
                        background: 'var(--color-bg-primary)',
                        border: '1px solid var(--color-bg-tertiary)',
                        color: 'var(--color-text-primary)',
                        padding: '0.5rem 0.75rem',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '1rem',
                        width: '100%'
                    }}
                >
                    <option value="Mono">Monochrome</option>
                    <option value="Color">Color (Bayer)</option>
                </select>
            </div>

            <div className="input-group">
                <label>Quantum Efficiency (QE)</label>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <input
                        type="number"
                        id="qe"
                        name="qe"
                        min="0"
                        max="1"
                        step="0.01"
                        value={parameters.qe}
                        onChange={handleChange}
                        disabled={parameters.useSpectralQE}
                        style={{ flex: 1, minWidth: '60px' }}
                    />
                    <button
                        onClick={() => setShowDigitizer('qe')}
                        style={{
                            fontSize: '0.75rem',
                            padding: '0.25rem 0.5rem',
                            background: parameters.useSpectralQE ? 'var(--color-accent-primary)' : 'var(--color-bg-tertiary)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        {parameters.useSpectralQE ? 'Spectral' : 'Digitize'}
                    </button>
                    {parameters.useSpectralQE && (
                        <button
                            onClick={() => onImportSpectrum('qe', null)} // Clear/Reset
                            style={{
                                fontSize: '0.75rem', padding: '0.25rem 0.5rem', background: '#d32f2f', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'
                            }}
                        >
                            X
                        </button>
                    )}
                </div>
            </div>

            <div className="input-group">
                <label htmlFor="pixelSize">Pixel Size (µm)</label>
                <input
                    type="number"
                    id="pixelSize"
                    name="pixelSize"
                    min="0.1"
                    step="0.1"
                    value={parameters.pixelSize}
                    onChange={handleChange}
                />
            </div>

            <div className="input-group">
                <label htmlFor="readNoise">Read Noise (e-)</label>
                <input
                    type="number"
                    id="readNoise"
                    name="readNoise"
                    min="0"
                    step="0.1"
                    value={parameters.readNoise}
                    onChange={handleChange}
                />
            </div>

            <div className="input-group">
                <label htmlFor="darkCurrent">Dark Current (e-/s/pix)</label>
                <input
                    type="number"
                    id="darkCurrent"
                    name="darkCurrent"
                    min="0"
                    step="0.1"
                    value={parameters.darkCurrent}
                    onChange={handleChange}
                />
            </div>

            <div className="input-group">
                <label htmlFor="saturation">Saturation Capacity (e-)</label>
                <input
                    type="number"
                    id="saturation"
                    name="saturation"
                    min="0"
                    step="100"
                    value={parameters.saturation}
                    onChange={handleChange}
                />
            </div>

            <div className="input-group">
                <label htmlFor="bitDepth">Bit Depth</label>
                <select
                    id="bitDepth"
                    name="bitDepth"
                    value={parameters.bitDepth}
                    onChange={handleChange}
                    style={{
                        background: 'var(--color-bg-primary)',
                        border: '1px solid var(--color-bg-tertiary)',
                        color: 'var(--color-text-primary)',
                        padding: '0.5rem 0.75rem',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '1rem'
                    }}
                >
                    <option value="8">8-bit</option>
                    <option value="10">10-bit</option>
                    <option value="12">12-bit</option>
                    <option value="14">14-bit</option>
                    <option value="16">16-bit</option>
                </select>
            </div>

            <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem', color: 'var(--color-text-secondary)' }}>Optical & Scene</h3>

            <div className="input-group">
                <label>Light Spectrum</label>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', fontSize: '0.875rem', color: parameters.useSpectralLight ? 'white' : 'gray' }}>
                        {parameters.useSpectralLight ? 'Custom Spectrum' : 'Uniform White'}
                    </div>
                    <button
                        onClick={() => setShowDigitizer('light')}
                        style={{
                            fontSize: '0.75rem',
                            padding: '0.25rem 0.5rem',
                            background: parameters.useSpectralLight ? 'var(--color-accent-primary)' : 'var(--color-bg-tertiary)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        {parameters.useSpectralLight ? 'Edit' : 'Digitize'}
                    </button>
                    {parameters.useSpectralLight && (
                        <button
                            onClick={() => onImportSpectrum('light', null)} // Clear/Reset
                            style={{
                                fontSize: '0.75rem', padding: '0.25rem 0.5rem', background: '#d32f2f', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'
                            }}
                        >
                            X
                        </button>
                    )}
                </div>
            </div>

            <div className="input-group">
                <label htmlFor="lensBlur">Lens Blur (Radius px)</label>
                <input
                    type="number"
                    id="lensBlur"
                    name="lensBlur"
                    min="0"
                    step="0.1"
                    value={parameters.lensBlur || 0}
                    onChange={handleChange}
                />
            </div>

            <div className="input-group">
                <label htmlFor="exposureTime">Exposure Time (µs)</label>
                <input
                    type="number"
                    id="exposureTime"
                    name="exposureTime"
                    min="1"
                    step="1"
                    value={parameters.exposureTime}
                    onChange={handleChange}
                />
            </div>

            <div className="input-group">
                <label htmlFor="gain">System Gain (DN/e-)</label>
                <input
                    type="number"
                    id="gain"
                    name="gain"
                    min="0.01"
                    step="0.01"
                    value={parameters.gain}
                    onChange={handleChange}
                />
            </div>
        </div>
    );
};

export default ParameterInput;

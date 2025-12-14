import React from 'react';

const ParameterInput = ({ parameters, onChange }) => {
    const handleChange = (e) => {
        const { name, value } = e.target;
        onChange(name, parseFloat(value));
    };

    return (
        <div className="glass-panel" style={{ padding: '1.5rem', minWidth: '300px' }}>
            <h2 style={{ marginTop: 0, marginBottom: '1.5rem', color: 'var(--color-accent-primary)' }}>Sensor Parameters</h2>

            <div className="input-group">
                <label htmlFor="sensorType">Sensor Type</label>
                <select
                    id="sensorType"
                    name="sensorType"
                    value={parameters.sensorType}
                    onChange={(e) => onChange('sensorType', e.target.value)}
                    style={{
                        background: 'var(--color-bg-primary)',
                        border: '1px solid var(--color-bg-tertiary)',
                        color: 'var(--color-text-primary)',
                        padding: '0.5rem 0.75rem',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '1rem'
                    }}
                >
                    <option value="Mono">Mono</option>
                    <option value="Color">Color</option>
                </select>
            </div>

            <div className="input-group">
                <label htmlFor="qe">Quantum Efficiency (QE) [0-1]</label>
                <input
                    type="number"
                    id="qe"
                    name="qe"
                    min="0"
                    max="1"
                    step="0.01"
                    value={parameters.qe}
                    onChange={handleChange}
                />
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
                <label htmlFor="darkNoise">Temporal Dark Noise (e-)</label>
                <input
                    type="number"
                    id="darkNoise"
                    name="darkNoise"
                    min="0"
                    step="0.1"
                    value={parameters.darkNoise}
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

            <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem', color: 'var(--color-text-secondary)' }}>Scene Settings</h3>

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

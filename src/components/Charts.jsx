import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { calculateSNR, calculateDynamicRange } from '../utils/emva1288';

const Charts = ({ parameters }) => {
    const data = useMemo(() => {
        const { qe, readNoise, darkCurrent, saturation, exposureTime } = parameters;
        const points = [];

        // Generate points from 1 photon to slightly above saturation/QE (to show clipping)
        // Logarithmic scale for X axis usually
        const maxInput = (saturation / qe) * 1.5;
        const minInput = 1;

        // Generate 50 points logarithmically spaced
        for (let i = 0; i <= 50; i++) {
            const photons = minInput * Math.pow(maxInput / minInput, i / 50);
            const snr = calculateSNR(photons, qe, readNoise, darkCurrent, exposureTime, saturation);

            // Ideal SNR (Shot noise only, QE=1) -> SNR = 20 log10(sqrt(photons)) = 10 log10(photons)
            const idealSnr = 10 * Math.log10(photons);

            points.push({
                photons: Number(photons.toPrecision(3)),
                snr: Number(snr.toFixed(2)),
                idealSnr: Number(idealSnr.toFixed(2))
            });
        }
        return points;
    }, [parameters]);

    const dr = calculateDynamicRange(parameters.saturation, parameters.readNoise, parameters.darkCurrent, parameters.exposureTime);
    const absoluteSensitivity = (parameters.readNoise) / parameters.qe; // Approx simplified

    return (
        <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <h2 style={{ margin: 0, color: 'var(--color-accent-primary)' }}>Performance Curves</h2>
                <div style={{ textAlign: 'right', fontSize: '0.875rem' }}>
                    <div style={{ color: 'var(--color-text-secondary)' }}>Dynamic Range: <span style={{ color: 'var(--color-text-primary)', fontWeight: 'bold' }}>{dr.toFixed(1)} dB</span></div>
                    <div style={{ color: 'var(--color-text-secondary)' }}>Abs. Sensitivity: <span style={{ color: 'var(--color-text-primary)', fontWeight: 'bold' }}>{absoluteSensitivity.toFixed(2)} photons</span></div>
                </div>
            </div>

            <div style={{ height: '300px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                        data={data}
                        margin={{ top: 5, right: 30, left: 20, bottom: 25 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-bg-tertiary)" />
                        <XAxis
                            dataKey="photons"
                            type="number"
                            scale="log"
                            domain={['auto', 'auto']}
                            tickFormatter={(value) => value.toExponential(1)}
                            label={{ value: 'Input Photons (log)', position: 'bottom', offset: 0, fill: 'var(--color-text-secondary)' }}
                            stroke="var(--color-text-secondary)"
                        />
                        <YAxis
                            label={{ value: 'SNR (dB)', angle: -90, position: 'insideLeft', fill: 'var(--color-text-secondary)' }}
                            stroke="var(--color-text-secondary)"
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)' }}
                            itemStyle={{ color: 'var(--color-text-primary)' }}
                            labelStyle={{ color: 'var(--color-text-muted)' }}
                        />
                        <Legend />
                        <Line type="monotone" dataKey="snr" stroke="var(--color-accent-primary)" name="System SNR" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="idealSnr" stroke="var(--color-text-muted)" name="Ideal Shot Noise" strokeDasharray="5 5" dot={false} />

                        {/* Saturation Line */}
                        <ReferenceLine x={parameters.saturation / parameters.qe} stroke="var(--color-danger)" label={{ value: 'Saturation', fill: 'var(--color-danger)', position: 'insideTopRight' }} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default Charts;

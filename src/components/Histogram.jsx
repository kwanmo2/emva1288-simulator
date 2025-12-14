import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const Histogram = ({ data, bitDepth }) => {
    return (
        <div style={{ width: '100%', height: '200px', marginTop: '1rem' }}>
            <h3 style={{ fontSize: '1rem', color: 'var(--color-text-secondary)', marginBottom: '0.5rem' }}>Pixel Distribution</h3>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                    <XAxis
                        dataKey="bin"
                        tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }}
                        interval={Math.floor(data.length / 10)}
                    />
                    <YAxis hide />
                    <Tooltip
                        cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }}
                        contentStyle={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-bg-tertiary)', color: 'var(--color-text-primary)' }}
                    />
                    <Bar dataKey="count" fill="var(--color-accent-primary)" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default Histogram;

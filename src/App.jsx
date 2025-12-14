import React, { useState } from 'react';
import ParameterInput from './components/ParameterInput';
import SimulationView from './components/SimulationView';
import Charts from './components/Charts';

function App() {
  const [parameters, setParameters] = useState({
    qe: 0.7,            // 70%
    sensorType: 'Mono', // Default to Mono
    pixelSize: 3.45,    // 3.45 um (e.g. IMX250)
    darkNoise: 2.5,     // 2.5 e-
    saturation: 10000,  // 10k e-
    bitDepth: 12,       // 12-bit
    exposureTime: 10000,   // 10000 µs = 10 ms
    gain: 1.0           // 1.0 DN/e-
  });

  const handleParameterChange = (name, value) => {
    setParameters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div style={{
      padding: '2rem',
      maxWidth: '1200px',
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '2rem'
    }}>
      <header style={{ textAlign: 'center', marginBottom: '1rem' }}>
        <h1 style={{
          fontSize: '2.5rem',
          background: 'linear-gradient(to right, var(--color-accent-primary), var(--color-success))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          margin: 0
        }}>
          EMVA1288 Simulator
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>
          Interactive Image Sensor Performance Simulation
        </p>
      </header>

      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 300px' }}>
          <ParameterInput parameters={parameters} onChange={handleParameterChange} />
        </div>

        <div style={{ flex: '2 1 500px', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <SimulationView parameters={parameters} />
          <Charts parameters={parameters} />
        </div>
      </div>
    </div>
  );
}

export default App;

import React, { useState, useEffect } from 'react';
import ParameterInput from './components/ParameterInput';
import SimulationView from './components/SimulationView';
import Charts from './components/Charts';
import { calculateEffectiveQE } from './utils/spectralPhysics';

function App() {
  const [parameters, setParameters] = useState({
    qe: 0.7,            // 70%
    sensorType: 'Mono', // Default to Mono
    pixelSize: 3.45,    // 3.45 um (e.g. IMX250)
    readNoise: 2.5,     // 2.5 e- (Read Noise)
    darkCurrent: 1.0,   // 1.0 e-/s/pix (Dark Current)
    saturation: 10000,  // 10k e-
    bitDepth: 12,       // 12-bit
    exposureTime: 10000,   // 10000 µs = 10 ms
    gain: 1.0,           // 1.0 DN/e-
    lensBlur: 0.0,       // Default 0 blur
    useSpectralQE: false,
    useSpectralLight: false
  });

  const [qeCurve, setQeCurve] = useState([]);
  const [lightCurve, setLightCurve] = useState([]);

  const handleParameterChange = (name, value) => {
    setParameters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImportSpectrum = (type, data) => {
    if (type === 'qe') {
      if (!data) {
        setQeCurve([]);
        handleParameterChange('useSpectralQE', false);
      } else {
        setQeCurve(data);
        handleParameterChange('useSpectralQE', true);
      }
    } else {
      if (!data) {
        setLightCurve([]);
        handleParameterChange('useSpectralLight', false);
      } else {
        setLightCurve(data);
        handleParameterChange('useSpectralLight', true);
      }
    }
  };

  // Calculate Effective QE when spectra change
  useEffect(() => {
    if (parameters.useSpectralQE || parameters.useSpectralLight) {
      // Define default curves if not provided but mode is active (e.g. mixing one spectral with one flat)
      // If useSpectralQE is true, we use qeCurve. If false, we use flat QE (but we want to update it?)
      // Actually, if useSpectralQE is FALSE, user sets 'qe' manually.
      // If useSpectralLight is TRUE, we must integrate: EffQE = Int(QE * Light) / Int(Light).
      // If useSpectralQE is FALSE, QE(lambda) = parameters.qe (constant).

      let curveQ = [];
      if (parameters.useSpectralQE && qeCurve.length > 0) {
        curveQ = qeCurve;
      } else {
        // Flat QE = parameters.qe. However, we define it over a range to match light.
        // But if we are updating parameters.qe, we need a "base" QE?
        // If useSpectralQE is false, we just use the current value as constant.
        curveQ = [{ x: 300, y: parameters.qe }, { x: 1100, y: parameters.qe }];
      }

      let curveL = [];
      if (parameters.useSpectralLight && lightCurve.length > 0) {
        curveL = lightCurve;
      } else {
        // Flat Light
        curveL = [{ x: 300, y: 1 }, { x: 1100, y: 1 }];
      }

      // Only calculate if we have valid curves
      if (curveQ.length > 0 && curveL.length > 0) {
        // If we are NOT using spectral QE, but ARE using spectral Light:
        // The effective QE is just 'qe' (scalar) * spectral_factor?
        // No, standard definition: QE is probability. 
        // If QE is constant, Effective QE = QE.
        // Int(C * L) / Int(L) = C * Int(L) / Int(L) = C.
        // So if QE is flat, Effective QE doesn't change regardless of Light Spectrum.

        // ONLY if QE is Spectral does Light Spectrum matter for the scalar Effective QE.

        if (parameters.useSpectralQE) {
          const newQe = calculateEffectiveQE(curveQ, curveL);
          if (Math.abs(newQe - parameters.qe) > 0.0001) {
            handleParameterChange('qe', newQe);
          }
        }
      }
    }
  }, [qeCurve, lightCurve, parameters.useSpectralQE, parameters.useSpectralLight]); // Removed parameters.qe to avoid loop with flat QE logic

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
          <ParameterInput
            parameters={parameters}
            onChange={handleParameterChange}
            onImportSpectrum={handleImportSpectrum}
          />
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

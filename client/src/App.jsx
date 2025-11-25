import React, { useState } from 'react';
import AudioRecorder from './components/AudioRecorder';
import ResultDisplay from './components/ResultDisplay';
import './index.css';

function App() {
  const [result, setResult] = useState(null);

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Voice Sentiment Analysis</h1>
        <p>Record your voice or upload an audio file to analyze sentiment.</p>
      </header>

      <main>
        <AudioRecorder onAnalysisComplete={setResult} />
        <ResultDisplay result={result} />
      </main>
    </div>
  );
}

export default App;

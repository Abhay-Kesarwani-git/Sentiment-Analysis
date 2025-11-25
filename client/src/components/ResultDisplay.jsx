import React from 'react';
import { Smile, Meh, Frown } from 'lucide-react';

const ResultDisplay = ({ result }) => {
  if (!result) return null;

  const { transcript, sentiment } = result;
  
  // Determine sentiment color and icon
  const getSentimentUI = (score) => {
    if (score >= 0.25) return { color: 'text-green-500', icon: <Smile size={48} />, label: 'Positive' };
    if (score <= -0.25) return { color: 'text-red-500', icon: <Frown size={48} />, label: 'Negative' };
    return { color: 'text-gray-500', icon: <Meh size={48} />, label: 'Neutral' };
  };

  const { color, icon, label } = sentiment ? getSentimentUI(sentiment.score) : {};

  return (
    <div className="result-container">
      <div className="card">
        <h3>Transcript</h3>
        <p className="transcript-text">"{transcript}"</p>
      </div>

      {sentiment && (
        <div className="card sentiment-card">
          <h3>Sentiment Analysis</h3>
          <div className={`sentiment-result ${color}`}>
            {icon}
            <span className="sentiment-label">{label}</span>
          </div>
          <div className="sentiment-details">
            <p>Score: <strong>{sentiment.score.toFixed(2)}</strong></p>
            <p>Magnitude: <strong>{sentiment.magnitude.toFixed(2)}</strong></p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultDisplay;

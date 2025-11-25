const speech = require('@google-cloud/speech');
const language = require('@google-cloud/language');

// Initialize clients
const speechClient = new speech.SpeechClient();
const languageClient = new language.LanguageServiceClient();

/**
 * Transcribes audio buffer to text.
 * @param {Buffer} audioBuffer - The audio file buffer.
 * @returns {Promise<string>} - The transcribed text.
 */
/**
 * Transcribes audio buffer to text.
 * @param {Buffer} audioBuffer - The audio file buffer.
 * @param {string} mimetype - The mime type of the audio file.
 * @returns {Promise<string>} - The transcribed text.
 */
async function transcribeAudio(audioBuffer, mimetype) {
  const audio = {
    content: audioBuffer.toString('base64'),
  };
  
  let config = {
    languageCode: 'en-US',
  };

  // Determine encoding based on mimetype
  if (mimetype.includes('webm')) {
    config.encoding = 'WEBM_OPUS';
    config.sampleRateHertz = 48000;
  } else if (mimetype.includes('wav')) {
    // WAV files usually have a header, so encoding is optional or LINEAR16
    // We let GCP detect it or default to LINEAR16
    config.encoding = 'LINEAR16';
    // sampleRateHertz is optional for WAV
  } else if (mimetype.includes('mp3') || mimetype.includes('mpeg')) {
    config.encoding = 'MP3';
    config.sampleRateHertz = 16000; // Recommended default for MP3 if unknown
  } else if (mimetype.includes('ogg')) {
    config.encoding = 'OGG_OPUS';
    config.sampleRateHertz = 48000;
  } else {
     // Fallback or try to let GCP detect
     console.warn(`Warning: Unknown mimetype ${mimetype}, defaulting to LINEAR16`);
     config.encoding = 'LINEAR16';
  }

  const request = {
    audio: audio,
    config: config,
  };

  try {
    const [response] = await speechClient.recognize(request);
    
    if (!response.results || response.results.length === 0) {
        return '';
    }

    const transcription = response.results
      .map(result => result.alternatives[0].transcript)
      .join('\n');
    return transcription;
  } catch (error) {
    console.error('ERROR: Speech-to-Text failed:', error);
    throw new Error(`Failed to transcribe audio (${mimetype}). GCP Error: ${error.message}`);
  }
}

/**
 * Analyzes sentiment of a text.
 * @param {string} text - The text to analyze.
 * @returns {Promise<Object>} - Sentiment score and magnitude.
 */
async function analyzeSentiment(text) {
  const document = {
    content: text,
    type: 'PLAIN_TEXT',
  };

  try {
    const [result] = await languageClient.analyzeSentiment({document: document});
    const sentiment = result.documentSentiment;
    
    return {
      score: sentiment.score,
      magnitude: sentiment.magnitude,
      label: getSentimentLabel(sentiment.score)
    };
  } catch (error) {
    console.error('ERROR: Sentiment Analysis failed:', error);
    throw new Error('Failed to analyze sentiment.');
  }
}

function getSentimentLabel(score) {
  if (score >= 0.25) return 'Positive';
  if (score <= -0.25) return 'Negative';
  return 'Neutral';
}

module.exports = {
  transcribeAudio,
  analyzeSentiment
};

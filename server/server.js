const express = require('express');
const cors = require('cors');
const multer = require('multer');
const dotenv = require('dotenv');
const { transcribeAudio, analyzeSentiment } = require('./services/gcpService');

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Check for credentials
const fs = require('fs');
const path = require('path');
const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || './service-account-key.json';
const absoluteKeyPath = path.resolve(keyPath);

if (!fs.existsSync(absoluteKeyPath)) {
  console.error('CRITICAL ERROR: Google Cloud Service Account Key not found!');
  console.error(`Expected file at: ${absoluteKeyPath}`);
  console.error('Please download your service account key from GCP, rename it to "service-account-key.json", and place it in the "server" directory.');
  // We won't exit process here to allow the server to start, but API calls will fail
} else {
    console.log(`Found credentials at: ${absoluteKeyPath}`);
}

// Multer setup for memory storage (we process audio in memory)
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Routes
app.post('/api/analyze', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    console.log('Received audio file:', req.file.originalname, req.file.mimetype, req.file.size);

    // 1. Transcribe
    const transcript = await transcribeAudio(req.file.buffer, req.file.mimetype);
    console.log('Transcript:', transcript);

    if (!transcript) {
        return res.json({ transcript: '', sentiment: null, message: 'No speech detected.' });
    }

    // 2. Analyze Sentiment
    const sentiment = await analyzeSentiment(transcript);
    console.log('Sentiment:', sentiment);

    // 3. Return Result
    res.json({
      transcript,
      sentiment
    });

  } catch (error) {
    console.error('Processing error:', error);
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
});

app.get('/', (req, res) => {
  res.send('Voice Sentiment Analysis API is running.');
});

// Start Server
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

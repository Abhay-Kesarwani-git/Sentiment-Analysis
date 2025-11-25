# Voice Sentiment Analysis Web App

A web application that records or uploads audio, transcribes it using Google Cloud Speech-to-Text, and analyzes the sentiment using Google Cloud Natural Language API.

## Prerequisites

1.  **Node.js** (v14 or higher)
2.  **Google Cloud Platform (GCP) Account** with Billing enabled.

## Setup Instructions

### 1. Google Cloud Setup

1.  **Create a Project**: Go to the [Google Cloud Console](https://console.cloud.google.com/) and create a new project.
2.  **Enable APIs**:
    *   Enable **Cloud Speech-to-Text API**.
    *   Enable **Cloud Natural Language API**.
3.  **Create Service Account**:
    *   Go to **IAM & Admin** > **Service Accounts**.
    *   Create a new service account.
    *   Grant it the roles: **Cloud Speech Client** and **Cloud Natural Language API User**.
    *   Create a JSON key for this service account and download it.
4.  **Save Key**: Rename the downloaded file to `service-account-key.json` and place it in the `server/` directory.

### 2. Backend Setup

1.  Navigate to the `server` directory:
    ```bash
    cd server
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure Environment:
    *   The code expects `service-account-key.json` in the `server/` root.
    *   (Optional) Create a `.env` file if you want to change the port (default 3001).

4.  Start the server:
    ```bash
    npm start
    # or
    node server.js
    ```
    The server will run on `http://localhost:3001`.

### 3. Frontend Setup

1.  Navigate to the `client` directory:
    ```bash
    cd client
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
4.  Open your browser at `http://localhost:5173`.

## Usage

1.  **Record**: Click "Start Recording" to record your voice. Click "Stop" to finish.
2.  **Upload**: Click "Upload Audio" to select a `.wav`, `.mp3`, or `.webm` file.
3.  **Analyze**: The app will automatically send the audio to the backend.
4.  **Result**: The transcript and sentiment (Positive/Negative/Neutral) will be displayed.

## Troubleshooting

*   **"No speech detected"**: Try speaking clearly or checking your microphone input level.
*   **"Authentication failed"**: Ensure `service-account-key.json` is in the `server/` folder and has the correct permissions.
*   **CORS errors**: Ensure the backend is running on port 3001 and the frontend is calling the correct URL.

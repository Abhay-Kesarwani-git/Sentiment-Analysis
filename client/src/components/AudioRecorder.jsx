import React, { useState, useRef } from 'react';
import { Mic, Square, Upload, Loader2 } from 'lucide-react';
import axios from 'axios';

const AudioRecorder = ({ onAnalysisComplete }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        await handleUpload(blob, 'recording.webm');
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      await handleUpload(file, file.name);
    }
  };

  const handleUpload = async (audioBlob, filename) => {
    setIsLoading(true);
    const formData = new FormData();
    formData.append('audio', audioBlob, filename);

    try {
      const response = await axios.post('http://localhost:3001/api/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      onAnalysisComplete(response.data);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Analysis failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="recorder-container">
      <div className="controls">
        {!isRecording ? (
          <button className="btn btn-primary" onClick={startRecording} disabled={isLoading}>
            <Mic size={20} />
            Start Recording
          </button>
        ) : (
          <button className="btn btn-danger" onClick={stopRecording}>
            <Square size={20} />
            Stop Recording
          </button>
        )}

        <div className="divider">OR</div>

        <label className={`btn btn-secondary ${isLoading ? 'disabled' : ''}`}>
          <Upload size={20} />
          Upload Audio
          <input 
            type="file" 
            accept="audio/*" 
            onChange={handleFileUpload} 
            disabled={isLoading || isRecording} 
            hidden 
          />
        </label>
      </div>

      {isLoading && (
        <div className="loading">
          <Loader2 className="spin" size={24} />
          <span>Processing audio...</span>
        </div>
      )}
    </div>
  );
};

export default AudioRecorder;

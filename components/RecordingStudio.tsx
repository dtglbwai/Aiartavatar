


import React, { useState, useRef, useEffect, useCallback } from 'react';
import { blobToBase64 } from '../utils/fileUtils';

interface RecordingStudioProps {
  onGetFeedback: (audioBase64: string) => void;
}

const RecordingStudio: React.FC<RecordingStudioProps> = ({ onGetFeedback }) => {
  const [backingTrackUrl, setBackingTrackUrl] = useState<string | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [feedbackRequested, setFeedbackRequested] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const backingTrackRef = useRef<HTMLAudioElement>(null);
  const recordingRef = useRef<HTMLAudioElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setBackingTrackUrl(URL.createObjectURL(file));
      setRecordedBlob(null); // Reset recording if new track is uploaded
    }
  };
  
  const cleanupStream = useCallback(() => {
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
  }, []);

  const startRecording = async () => {
    try {
      cleanupStream(); // Ensure no old streams are running
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = event => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecordedBlob(audioBlob);
        cleanupStream();
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      backingTrackRef.current?.play();
    } catch (err) {
      console.error("Error starting recording:", err);
      alert("Could not start recording. Please ensure microphone permissions are granted.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      backingTrackRef.current?.pause();
      if (backingTrackRef.current) {
          backingTrackRef.current.currentTime = 0;
      }
    }
  };
  
  useEffect(() => {
    // Cleanup function to stop mic access when component unmounts
    return () => {
        cleanupStream();
    };
  }, [cleanupStream]);


  const handleGetFeedback = async () => {
    if (recordedBlob) {
      setFeedbackRequested(true);
      const base64Audio = await blobToBase64(recordedBlob);
      onGetFeedback(base64Audio);
    }
  };

  return (
     <div className="flex-1 flex flex-col items-center justify-center p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
      <div className="w-full max-w-2xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50 space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">AI Vocal Studio</h1>
          <p className="text-md text-gray-400 mt-2">Upload a backing track, record your vocals, and get AI-powered feedback.</p>
        </div>

        {/* Step 1: Upload */}
        <div className="p-4 bg-gray-800 rounded-lg">
          <label htmlFor="backing-track-upload" className="block text-sm font-medium text-gray-300 mb-2">1. Upload Backing Track (Instrumental/Karaoke)</label>
          <input id="backing-track-upload" type="file" accept="audio/mpeg,audio/wav,audio/ogg,audio/flac" onChange={handleFileChange} className="text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"/>
          {backingTrackUrl && <audio ref={backingTrackRef} src={backingTrackUrl} controls className="w-full mt-4" />}
        </div>
        
        {/* Step 2: Record */}
        {backingTrackUrl && (
          <div className="p-4 bg-gray-800 rounded-lg text-center">
            <h3 className="text-sm font-medium text-gray-300 mb-4">2. Record Your Vocals</h3>
            <button 
                onClick={isRecording ? stopRecording : startRecording}
                className={`px-6 py-3 rounded-full font-semibold text-white transition-colors flex items-center justify-center gap-2 mx-auto ${isRecording ? 'bg-red-600 hover:bg-red-700 animate-pulse' : 'bg-green-600 hover:bg-green-700'}`}
            >
                {isRecording ? (
                    <>
                        <span className="w-3 h-3 bg-white rounded-full"></span>
                        Stop Recording
                    </>
                ) : (
                    <>
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" /></svg>
                        Start Recording
                    </>
                )}
            </button>
          </div>
        )}

        {/* Step 3: Review & Submit */}
        {recordedBlob && (
          <div className="p-4 bg-gray-800 rounded-lg">
             <h3 className="text-sm font-medium text-gray-300 mb-2">3. Review & Get Feedback</h3>
             <p className="text-xs text-gray-400 mb-4">Listen to your performance. When ready, click "Get AI Vocal Coach Feedback".</p>
             <audio ref={recordingRef} src={URL.createObjectURL(recordedBlob)} controls className="w-full" />
             <div className="mt-4 text-center">
                <button
                    onClick={handleGetFeedback}
                    disabled={feedbackRequested}
                    className="w-full px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
                >
                    {feedbackRequested ? 'Redirecting to Chat...' : 'Get AI Vocal Coach Feedback'}
                </button>
             </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default RecordingStudio;
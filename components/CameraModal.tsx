import React, { useState, useRef, useEffect, useCallback } from 'react';

interface CameraModalProps {
  onCapture: (imageBase64: string) => void;
  onClose: () => void;
}

const CameraModal: React.FC<CameraModalProps> = ({ onCapture, onClose }) => {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [capabilities, setCapabilities] = useState<MediaTrackCapabilities | null>(null);
  const [settings, setSettings] = useState<any>({});
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoTrackRef = useRef<MediaStreamTrack | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      videoTrackRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    setCapturedImage(null);
    setError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        streamRef.current = stream;
        const videoTrack = stream.getVideoTracks()[0];
        videoTrackRef.current = videoTrack;

        if (typeof videoTrack.getCapabilities === 'function') {
            const caps = videoTrack.getCapabilities();
            setCapabilities(caps);
            setSettings(videoTrack.getSettings());
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } else {
        setError('Camera access is not supported by your browser.');
      }
    } catch (err) {
      console.error("Error accessing camera: ", err);
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError') {
          setError('Camera permission denied. To use this feature, please enable camera access in your browser settings for this site.');
        } else if (err.name === 'NotFoundError') {
          setError('No camera found. Please ensure a camera is connected and enabled.');
        } else {
          setError('Could not access camera. It might be in use by another application.');
        }
      } else {
        setError('An unknown error occurred while trying to access the camera.');
      }
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);
  
  const handleSettingChange = (setting: string, value: any) => {
    if (videoTrackRef.current && typeof videoTrackRef.current.applyConstraints === 'function') {
      videoTrackRef.current.applyConstraints({ [setting]: value })
        .then(() => setSettings((prev: any) => ({ ...prev, [setting]: value })))
        .catch(e => console.error(`Error applying constraint for ${setting}:`, e));
    }
  };


  const handleCaptureClick = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
      }
    }
  };
  
  const handleRetake = () => setCapturedImage(null);
  const handleUsePicture = () => { if (capturedImage) onCapture(capturedImage); };
  
  const renderControls = () => (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-white p-2 bg-black/30 rounded-b-lg">
      {capabilities?.focusDistance && (
        <div className="flex flex-col">
          <label>Focus: {settings.focusDistance?.toFixed(0)}</label>
          <input type="range" min={capabilities.focusDistance.min} max={capabilities.focusDistance.max} step={capabilities.focusDistance.step} value={settings.focusDistance || 0} onChange={e => handleSettingChange('focusDistance', e.target.value)} />
        </div>
      )}
      {capabilities?.exposureTime && (
        <div className="flex flex-col">
          <label>Exposure: {settings.exposureTime?.toFixed(0)}</label>
          <input type="range" min={capabilities.exposureTime.min} max={capabilities.exposureTime.max} step={capabilities.exposureTime.step} value={settings.exposureTime || 0} onChange={e => handleSettingChange('exposureTime', e.target.value)} />
        </div>
      )}
      {capabilities?.whiteBalanceMode && (
        <div className="flex flex-col">
          <label>White Balance</label>
          <select value={settings.whiteBalanceMode} onChange={e => handleSettingChange('whiteBalanceMode', e.target.value)} className="bg-gray-700 rounded text-xs p-1">
            {capabilities.whiteBalanceMode.map((mode: string) => <option key={mode} value={mode}>{mode}</option>)}
          </select>
        </div>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg p-4 max-w-2xl w-full relative">
        <h2 className="text-lg font-bold mb-4 text-center">Camera Capture</h2>
        <div className="relative bg-black rounded-lg overflow-hidden">
          {error ? (
            <div className="flex items-center justify-center h-full text-red-400 p-4 aspect-video">{error}</div>
          ) : (
            <>
              <video 
                ref={videoRef} 
                className={`w-full h-auto aspect-video object-contain transition-opacity duration-300 ${capturedImage ? 'opacity-0' : 'opacity-100'}`} 
                playsInline 
              />
              {capturedImage && (
                <img 
                    src={capturedImage} 
                    alt="Captured preview" 
                    className="absolute inset-0 w-full h-full object-contain" 
                />
              )}
            </>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>
        {capabilities && Object.keys(capabilities).length > 0 && !capturedImage && renderControls()}
        <div className="flex justify-center items-center mt-4 space-x-4">
          {capturedImage ? (
            <>
              <button onClick={handleRetake} className="px-4 py-2 rounded-lg bg-gray-600 hover:bg-gray-700 transition-colors">Retake</button>
              <button onClick={handleUsePicture} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors">Use Picture</button>
            </>
          ) : (
            <button onClick={handleCaptureClick} disabled={!!error} className="w-16 h-16 rounded-full bg-white border-4 border-gray-400 hover:border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed" aria-label="Capture photo"></button>
          )}
        </div>
        <button onClick={onClose} className="absolute top-2 right-2 p-2 rounded-full bg-gray-900 bg-opacity-50 hover:bg-gray-700" aria-label="Close camera">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
      </div>
    </div>
  );
};

export default CameraModal;
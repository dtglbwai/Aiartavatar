import React, { useState, useRef } from 'react';
import { FileUp, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

const FormatConverterStudio: React.FC = () => {
  const [isConverting, setIsConverting] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [conversionStatus, setConversionStatus] = useState<'idle' | 'converting' | 'success' | 'error'>('idle');
  const [conversionMode, setConversionMode] = useState<'transcode' | 'lossless'>('transcode');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setSelectedFile(event.target.files[0]);
      setConversionStatus('idle');
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      setSelectedFile(event.dataTransfer.files[0]);
      setConversionStatus('idle');
    }
  };

  const handleConvert = () => {
    if (!selectedFile) return;
    
    setConversionStatus('converting');
    setIsConverting(true);
    
    // Simulate conversion process
    setTimeout(() => {
        setIsConverting(false);
        setConversionStatus('success');
    }, conversionMode === 'lossless' ? 1000 : 3000);
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-semibold mb-2">Video Transcoder</h1>
      <p className="mb-8 text-gray-500">Industry-standard video conversion and compression.</p>
      
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
        {/* Drag & Drop Area */}
        <div 
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-gray-400 transition-colors"
        >
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
          <FileUp className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-sm text-gray-600">
            {selectedFile ? selectedFile.name : 'Click to select or drag & drop video files'}
          </p>
        </div>
        
        <div className="grid grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Conversion Mode</label>
                <select 
                    value={conversionMode} 
                    onChange={(e) => setConversionMode(e.target.value as 'transcode' | 'lossless')}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900"
                >
                    <option value="transcode">Pro-Grade Transcode</option>
                    <option value="lossless">Lossless Fast</option>
                </select>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">From</label>
                <select className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                    <option>Auto-detect</option>
                    <option>ProRes 4444</option>
                    <option>MKV</option>
                    <option>AVI</option>
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">To</label>
                <select className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                    <option>H.265 (MP4)</option>
                    <option>H.264 (MP4)</option>
                    <option>WebM</option>
                    <option>DCP</option>
                </select>
            </div>
        </div>
        
        <button 
            onClick={handleConvert} 
            disabled={!selectedFile || conversionStatus === 'converting'}
            className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white px-4 py-3 rounded-lg font-medium hover:bg-gray-800 disabled:bg-gray-400 transition-colors"
        >
            {conversionStatus === 'converting' ? (
                <>
                    <Loader2 className="animate-spin h-5 w-5" />
                    {conversionMode === 'lossless' ? 'Fast Processing...' : 'Transcoding...'}
                </>
            ) : conversionMode === 'lossless' ? 'Process Lossless' : 'Transcode Video'}
        </button>

        {conversionStatus === 'success' && (
            <div className="p-4 bg-green-50 text-green-700 rounded-lg flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" />
                Conversion completed successfully ({conversionMode === 'lossless' ? 'Fast Mode' : 'Pro Mode'}).
            </div>
        )}
      </div>
    </div>
  );
};
export default FormatConverterStudio;

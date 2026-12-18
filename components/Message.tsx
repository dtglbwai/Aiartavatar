import React from 'react';
import { ChatMessage, ChatRole, AdPlatform, AvailableVoices } from '../types';
import { geminiService } from '../services/geminiService';
import { OUTPUT_AUDIO_SAMPLE_RATE, AUDIO_CHANNELS } from '../constants';
import { safeExternalUrl } from '../utils/clientSecurity';

interface MessageProps {
  message: ChatMessage;
  onExtendVideo: (message: ChatMessage) => void;
}

const CodeBlock: React.FC<{ content: string }> = ({ content }) => {
  const [copied, setCopied] = React.useState(false);

  // Extracts language and code from the markdown block
  const match = content.match(/```(\w*)\n([\s\S]*?)```/);
  const language = match?.[1] || 'bash';
  const code = match?.[2] || '';

  const handleCopy = () => {
    if (code) {
      navigator.clipboard.writeText(code).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  return (
    <div className="code-block bg-gray-800 rounded-lg my-2 overflow-hidden">
      <div className="code-header flex justify-between items-center px-4 py-1 bg-gray-900 text-xs text-gray-400">
        <span>{language}</span>
        <button onClick={handleCopy} className="flex items-center space-x-1 hover:text-white transition-colors">
          {copied ? (
            <>
              <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              <span>Copied!</span>
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto custom-scrollbar"><code className={`language-${language}`}>{code}</code></pre>
    </div>
  );
};

const AdCreativePreview: React.FC<{ message: ChatMessage }> = ({ message }) => {
  if (!message.adCreative) return null;
  const { copy, visualUrl, logoUrl, cta, platform } = message.adCreative;

  const getAspectRatioClass = () => {
    switch (platform) {
      case AdPlatform.INSTAGRAM_STORY:
      case AdPlatform.TIKTOK_VIDEO:
        return 'aspect-[9/16]';
      case AdPlatform.FACEBOOK_FEED:
      default:
        return 'aspect-square';
    }
  };
  
  const platformName = platform.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden my-2 border border-gray-700">
       <div className="px-3 py-2 bg-gray-900">
        <p className="text-xs text-gray-400 font-semibold">Ad Creative Preview ({platformName})</p>
      </div>
      <div className={`relative w-full bg-black ${getAspectRatioClass()}`}>
        <img src={visualUrl} alt="Ad creative visual" className="w-full h-full object-cover" />
        {logoUrl && (
            <img src={logoUrl} alt="Brand Logo" className="absolute top-2 right-2 w-1/5 max-w-[60px] h-auto bg-black/20 p-1 rounded-md" />
        )}
      </div>
      <div className="p-3">
        <h3 className="font-bold text-base text-white">{copy.headline}</h3>
        <p className="text-sm text-gray-300 mt-1 mb-3">{copy.primaryText}</p>
        <button className="w-full py-2 px-4 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-700 transition-colors">
            {cta || 'Learn More'}
        </button>
      </div>
    </div>
  );
};


const Message: React.FC<MessageProps> = ({ message, onExtendVideo }) => {
  const isUser = message.role === ChatRole.USER;
  const isModel = message.role === ChatRole.MODEL || message.role === ChatRole.ASSISTANT;

  const audioRef = React.useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [audioLoading, setAudioLoading] = React.useState(false);

  // Play audio when `message.audioBlob` changes or component mounts if already present
  React.useEffect(() => {
    if (message.audioBlob instanceof Uint8Array && audioRef.current) {
      const playAudio = async () => {
        setAudioLoading(true);
        try {
          // Decode the raw PCM audio data
          const audioContext = geminiService.getOutputAudioContext();
          const decoded = await geminiService.decodeAudioData(
            message.audioBlob, // Use the Uint8Array directly
            audioContext,
            OUTPUT_AUDIO_SAMPLE_RATE,
            AUDIO_CHANNELS
          );

          // Convert AudioBuffer to WAV format
          const wavBlob = await createWavBlob(decoded.buffer);

          if (audioRef.current) {
            audioRef.current.src = URL.createObjectURL(wavBlob);
            audioRef.current.oncanplaythrough = () => {
              setAudioLoading(false);
            };
            audioRef.current.onerror = (e) => {
              console.error("Audio playback error:", e);
              setAudioLoading(false);
            };
          }
        } catch (error) {
          console.error("Error decoding or playing audio:", error);
          setAudioLoading(false);
        }
      };
      playAudio();
    }
  }, [message.audioBlob]);

  const toggleAudioPlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleReadAloud = async () => {
    if (!message.text || audioLoading) return;

    setAudioLoading(true);
    try {
      const audioBytes = await geminiService.generateSpeech(message.text, AvailableVoices.Kore);
      if (audioRef.current) {
        const audioContext = geminiService.getOutputAudioContext();
        const decoded = await geminiService.decodeAudioData(
          audioBytes,
          audioContext,
          OUTPUT_AUDIO_SAMPLE_RATE,
          AUDIO_CHANNELS
        );
        const wavBlob = await createWavBlob(decoded.buffer);
        audioRef.current.src = URL.createObjectURL(wavBlob);
        audioRef.current.oncanplaythrough = () => {
          setAudioLoading(false);
          audioRef.current?.play();
          setIsPlaying(true);
        };
      }
    } catch (error) {
      console.error("Error generating speech:", error);
      setAudioLoading(false);
    }
  };


  const createWavBlob = async (audioBuffer: AudioBuffer): Promise<Blob> => {
    const numChannels = audioBuffer.numberOfChannels;
    const sampleRate = audioBuffer.sampleRate;
    const format = 1; // PCM
    const bitDepth = 16; // 16-bit PCM

    const interleaved = new Int16Array(audioBuffer.length * numChannels);
    let offset = 0;
    for (let i = 0; i < audioBuffer.length; i++) {
      for (let channel = 0; channel < numChannels; channel++) {
        const sample = Math.max(-1, Math.min(1, audioBuffer.getChannelData(channel)[i]));
        interleaved[offset++] = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
      }
    }

    const wavHeaderSize = 44;
    const dataSize = interleaved.byteLength;
    const fileSize = wavHeaderSize + dataSize;

    const buffer = new ArrayBuffer(fileSize);
    const view = new DataView(buffer);

    // RIFF identifier
    writeString(view, 0, 'RIFF');
    // File size
    view.setUint32(4, fileSize - 8, true);
    // WAVE identifier
    writeString(view, 8, 'WAVE');
    // fmt chunk identifier
    writeString(view, 12, 'fmt ');
    // fmt chunk size
    view.setUint32(16, 16, true);
    // Audio format (PCM)
    view.setUint16(20, format, true);
    // Number of channels
    view.setUint16(22, numChannels, true);
    // Sample rate
    view.setUint32(24, sampleRate, true);
    // Byte rate (SampleRate * NumChannels * BitsPerSample/8)
    view.setUint32(28, sampleRate * numChannels * (bitDepth / 8), true);
    // Block align (NumChannels * BitsPerSample/8)
    view.setUint16(32, numChannels * (bitDepth / 8), true);
    // Bits per sample
    view.setUint16(34, bitDepth, true);
    // data chunk identifier
    writeString(view, 36, 'data');
    // data chunk size
    view.setUint32(40, dataSize, true);

    // Write PCM data
    let dataOffset = wavHeaderSize;
    for (let i = 0; i < interleaved.length; i++) {
      view.setInt16(dataOffset + i * 2, interleaved[i], true);
    }

    return new Blob([buffer], { type: 'audio/wav' });
  };

  const writeString = (view: DataView, offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) {
      view.setUint8(offset + i, s.charCodeAt(i));
    }
  };

  const renderTextContent = (text: string) => {
    if (!text) return null;
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, index) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        return <CodeBlock key={index} content={part} />;
      }
      if (part.trim() === '') return null;
      return <p key={index} className="text-sm whitespace-pre-wrap">{part}</p>;
    });
  };

  const handleDownloadSrt = () => {
    if (!message.subtitleContent) return;
    const blob = new Blob([message.subtitleContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'subtitles.srt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`flex mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[75%] px-4 py-2 rounded-lg shadow-md ${
          isUser
            ? 'bg-blue-600 text-white'
            : 'bg-gray-700 text-gray-100'
        }`}
      >
        {message.images && (
          <div className="flex flex-wrap gap-2 mb-2">
            {message.images.map((img, index) => (
              <img
                key={index}
                src={img}
                alt={`Content ${index + 1}`}
                className="rounded-lg max-h-48 w-auto object-cover"
              />
            ))}
          </div>
        )}
        {message.videoUrl && (
            <div className="relative">
                <video
                    src={message.videoUrl}
                    controls
                    className="rounded-lg mb-2 max-h-48 w-auto object-cover bg-black"
                >
                    Your browser does not support the video tag.
                </video>
                {message.videoOperation && (
                    <button
                        onClick={() => onExtendVideo(message)}
                        className="absolute bottom-4 right-2 bg-blue-600 text-white text-xs px-2 py-1 rounded-md hover:bg-blue-700 transition-colors"
                        title="Extend this video"
                    >
                        Extend Video
                    </button>
                )}
            </div>
        )}
        {message.adCreative && <AdCreativePreview message={message} />}
        {message.text && (
          <div className="text-sm">
            {renderTextContent(message.text)}
            {isModel && message.isTyping && (
              <span className="inline-block animate-pulse ml-1">...</span>
            )}
            {isModel && !message.isTyping && message.text && (
              <button
                onClick={handleReadAloud}
                className="ml-2 p-1 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-xs"
                title="Read Aloud"
                disabled={audioLoading}
              >
                 {audioLoading ? (
                    <svg className="animate-spin h-4 w-4 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 inline-block" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                      <path fillRule="evenodd" d="M9.381 4.564L13 6.5V14l-3.619 1.936A1.002 1.002 0 018 15V5c0-.427.234-.813.619-1.001zM15 7a1 1 0 011 1v4a1 1 0 11-2 0V8a1 1 0 011-1zm3 0a1 1 0 011 1v4a1 1 0 11-2 0V8a1 1 0 011-1z" clipRule="evenodd"></path>
                    </svg>
                  )}
              </button>
            )}
          </div>
        )}
        {message.subtitleContent && (
          <div className="mt-2">
            <div className="flex justify-between items-center mb-1">
              <h4 className="font-semibold text-sm text-gray-200">Generated Subtitles (.srt)</h4>
              <button 
                onClick={handleDownloadSrt}
                className="px-2 py-1 text-xs bg-blue-600 hover:bg-blue-700 rounded-md flex items-center gap-1"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                Download
              </button>
            </div>
            <CodeBlock content={`\`\`\`srt\n${message.subtitleContent}\`\`\``} />
          </div>
        )}
        {message.transcription && (
          <p className="text-xs text-gray-400 italic mt-1">
            <span className="font-semibold">{isUser ? 'You:' : 'AI:'}</span> {message.transcription}
            {isModel && message.isTyping && !message.text && (
              <span className="inline-block animate-pulse ml-1">...</span>
            )}
          </p>
        )}
        {message.audioBlob instanceof Uint8Array && (isModel || isUser) && (
          <div className="flex items-center mt-2">
            <button
              onClick={toggleAudioPlayback}
              disabled={audioLoading}
              className={`p-1 rounded-full ${isPlaying ? 'bg-red-500' : 'bg-green-500'} text-white mr-2 flex items-center justify-center`}
            >
              {audioLoading ? (
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {isPlaying ? (
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    ></path>
                  ) : (
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.025A1 1 0 0111 8v4a1 1 0 01-1.445.975l-3.268-2a1 1 0 010-1.95l3.268-2z"
                      clipRule="evenodd"
                    ></path>
                  )}
                </svg>
              )}
            </button>
            <audio
              ref={audioRef}
              onEnded={() => setIsPlaying(false)}
              className="hidden" // Hidden as we control it via the button
            />
            <span className="text-xs text-gray-400">
              {message.audioDuration ? `${Math.round(message.audioDuration)}s` : ''}
              {(isPlaying || audioLoading) && (isModel ? ' (AI Speaking)' : ' (Playing)')}
            </span>
          </div>
        )}
        {message.sourceUrls && message.sourceUrls.length > 0 && (
          <div className="mt-2 text-xs text-gray-300">
            <p className="font-semibold">Sources:</p>
            <ul className="list-disc list-inside">
              {message.sourceUrls.map((source, index) => {
                const safeHref = safeExternalUrl(source.uri);
                if (!safeHref) return null;
                return (
                  <li key={index}>
                    <a href={safeHref} target="_blank" rel="noopener noreferrer" className="text-blue-300 hover:underline">
                      {source.title || safeHref}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {message.errorMessage && (
           <div className="mt-2 p-3 bg-red-900/50 border border-red-500/50 rounded-lg">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-red-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"></path></svg>
              <strong className="text-red-300">An Error Occurred</strong>
            </div>
            <p className="mt-1 text-sm text-red-300/90 ml-7">{message.errorMessage}</p>
            <p className="mt-2 text-xs text-red-400/80 ml-7">Please try again or rephrase your prompt. If the issue persists, it might be a temporary service problem.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Message;
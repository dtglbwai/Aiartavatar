import React, { useCallback, useRef, useState, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { LiveAudioState, ChatMessage, ChatRole, LiveSessionPromise } from '../types';
import {
  AUDIO_CHANNELS,
  AUDIO_CHUNK_SIZE,
  INPUT_AUDIO_SAMPLE_RATE,
  OUTPUT_AUDIO_SAMPLE_RATE,
} from '../constants';
import { LiveServerMessage } from '@google/genai';

interface AudioRecorderProps {
  onTranscriptionUpdate: (
    newInputTranscription: string,
    newOutputTranscription: string,
    turnComplete: boolean,
  ) => void;
  onAudioBlobReceived: (audioBytes: Uint8Array, duration: number, isSpeaking: boolean) => void;
  onStateChange: (state: LiveAudioState) => void;
  currentMessages: ChatMessage[];
}

const AudioRecorder: React.FC<AudioRecorderProps> = ({
  onTranscriptionUpdate,
  onAudioBlobReceived,
  onStateChange,
}) => {
  const [liveAudioState, setLiveAudioState] = useState<LiveAudioState>(LiveAudioState.IDLE);
  const mediaRecorderRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const audioInputContextRef = useRef<AudioContext | null>(null);
  const audioOutputContextRef = useRef<AudioContext | null>(null);
  const liveSessionPromiseRef = useRef<LiveSessionPromise>(null);

  const liveAudioStateRef = useRef<LiveAudioState>(LiveAudioState.IDLE);
  useEffect(() => {
    liveAudioStateRef.current = liveAudioState;
  }, [liveAudioState]);

  // Audio playback related
  const nextStartTimeRef = useRef<number>(0);
  const outputAudioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Transcription related
  const currentInputTranscriptionRef = useRef<string>('');
  const currentOutputTranscriptionRef = useRef<string>('');

  const updateLiveAudioState = useCallback(
    (newState: LiveAudioState) => {
      setLiveAudioState(newState);
      onStateChange(newState);
    },
    [onStateChange],
  );

  const cleanupAudioNodes = useCallback(() => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.disconnect();
      // Stop media stream tracks
      mediaRecorderRef.current.mediaStream.getTracks().forEach((track) => track.stop());
      mediaRecorderRef.current = null;
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.onaudioprocess = null;
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (audioInputContextRef.current) {
      audioInputContextRef.current.close().catch(console.error);
      audioInputContextRef.current = null;
    }
    // Do not close outputAudioContext, it's used for playback
  }, []);

  const stopAllOutputAudio = useCallback(() => {
    for (const source of outputAudioSourcesRef.current.values()) {
      source.stop();
      source.disconnect();
    }
    outputAudioSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);


  const startRecording = useCallback(async () => {
    if (liveAudioStateRef.current !== LiveAudioState.IDLE && liveAudioStateRef.current !== LiveAudioState.ERROR) return;

    updateLiveAudioState(LiveAudioState.REQUESTING_PERMISSION);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioInputContextRef.current = geminiService.getInputAudioContext();
      audioOutputContextRef.current = geminiService.getOutputAudioContext();

      const source = audioInputContextRef.current.createMediaStreamSource(stream);
      mediaRecorderRef.current = source;

      const scriptProcessor = audioInputContextRef.current.createScriptProcessor(
        AUDIO_CHUNK_SIZE,
        AUDIO_CHANNELS,
        AUDIO_CHANNELS,
      );
      scriptProcessorRef.current = scriptProcessor;

      stopAllOutputAudio(); // Stop any previous playback

      // Define Live API callbacks
      const liveApiCallbacks = {
        onopen: () => {
          console.debug('Live session opened.');
          updateLiveAudioState(LiveAudioState.RECORDING); // Transition to recording after session open
        },
        onmessage: async (message: LiveServerMessage) => {
          // Process output transcription
          if (message.serverContent?.outputTranscription) {
            const text = message.serverContent.outputTranscription.text;
            if (text) {
              currentOutputTranscriptionRef.current += text;
              onTranscriptionUpdate(
                currentInputTranscriptionRef.current,
                currentOutputTranscriptionRef.current,
                false,
              );
            }
          }

          // Process input transcription (echo back)
          if (message.serverContent?.inputTranscription) {
            const text = message.serverContent.inputTranscription.text;
            if (text) {
              currentInputTranscriptionRef.current += text;
              onTranscriptionUpdate(
                currentInputTranscriptionRef.current,
                currentOutputTranscriptionRef.current,
                false,
              );
            }
          }

          // Handle turn completion
          if (message.serverContent?.turnComplete) {
            console.debug('Turn complete. Input:', currentInputTranscriptionRef.current, 'Output:', currentOutputTranscriptionRef.current);
            onTranscriptionUpdate(
              currentInputTranscriptionRef.current,
              currentOutputTranscriptionRef.current,
              true,
            );
            currentInputTranscriptionRef.current = '';
            currentOutputTranscriptionRef.current = '';
          }

          // Process model's audio output
          const base64EncodedAudioString =
            message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (base64EncodedAudioString) {
            updateLiveAudioState(LiveAudioState.PLAYING_RESPONSE);
            const audioBytes = geminiService.decodeBase64(base64EncodedAudioString);
            const { buffer, duration } = await geminiService.decodeAudioData(
              audioBytes,
              audioOutputContextRef.current!,
              OUTPUT_AUDIO_SAMPLE_RATE,
              AUDIO_CHANNELS,
            );

            onAudioBlobReceived(audioBytes, duration, true);

            const outputSource = audioOutputContextRef.current!.createBufferSource();
            outputSource.buffer = buffer;
            outputSource.connect(audioOutputContextRef.current!.destination);
            outputSource.onended = () => {
              outputAudioSourcesRef.current.delete(outputSource);
              if (outputAudioSourcesRef.current.size === 0 && liveAudioStateRef.current === LiveAudioState.PLAYING_RESPONSE) {
                updateLiveAudioState(LiveAudioState.RECORDING); // Back to recording if no more audio to play
              }
            };

            nextStartTimeRef.current = Math.max(
              nextStartTimeRef.current,
              audioOutputContextRef.current!.currentTime,
            );
            outputSource.start(nextStartTimeRef.current);
            nextStartTimeRef.current += duration;
            outputAudioSourcesRef.current.add(outputSource);
          }

          // Handle interruption (stop current playback and reset)
          if (message.serverContent?.interrupted) {
            console.debug('Live session interrupted.');
            stopAllOutputAudio();
            updateLiveAudioState(LiveAudioState.RECORDING); // Resume recording
          }
        },
        onerror: (e: Event) => {
          console.error('Live session error:', e);
          updateLiveAudioState(LiveAudioState.ERROR);
          cleanupAudioNodes();
        },
        onclose: (e: CloseEvent) => {
          console.debug('Live session closed:', e);
          updateLiveAudioState(LiveAudioState.IDLE);
          cleanupAudioNodes();
        },
      };

      // Connect to Live session
      liveSessionPromiseRef.current = geminiService.connectLiveSession(liveApiCallbacks);

      // Stream audio from microphone to the model AFTER session is established
      scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
        if (liveAudioStateRef.current === LiveAudioState.RECORDING || liveAudioStateRef.current === LiveAudioState.PLAYING_RESPONSE) {
          const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
          const pcmBlob = geminiService.createBlob(inputData);
          liveSessionPromiseRef.current?.then((session) => {
            session.sendRealtimeInput({ media: pcmBlob });
          }).catch(err => console.error("Error sending audio input:", err));
        }
      };

      source.connect(scriptProcessor);
      scriptProcessor.connect(audioInputContextRef.current.destination); // Connect to destination to ensure scriptProcessor keeps running
    } catch (err) {
      console.error('Error starting audio recording:', err);
      updateLiveAudioState(LiveAudioState.ERROR);
      cleanupAudioNodes();
    }
  }, [onTranscriptionUpdate, onAudioBlobReceived, updateLiveAudioState, cleanupAudioNodes, stopAllOutputAudio]);

  const stopRecording = useCallback(() => {
    if (liveAudioStateRef.current === LiveAudioState.IDLE || liveAudioStateRef.current === LiveAudioState.ERROR) return;

    if (mediaRecorderRef.current) {
      const stream = mediaRecorderRef.current.mediaStream;
      stream.getTracks().forEach((track) => track.stop());
    }

    if (liveSessionPromiseRef.current) {
      liveSessionPromiseRef.current.then((session: any) => {
        session.close();
      }).catch(err => console.error("Error closing live session:", err));
      liveSessionPromiseRef.current = null;
    }

    cleanupAudioNodes();
    stopAllOutputAudio();
    updateLiveAudioState(LiveAudioState.IDLE);
    currentInputTranscriptionRef.current = '';
    currentOutputTranscriptionRef.current = '';
  }, [cleanupAudioNodes, stopAllOutputAudio, updateLiveAudioState]);

  useEffect(() => {
    return () => {
      // Cleanup on component unmount
      stopRecording();
    };
  }, [stopRecording]);

  const buttonClass =
    'p-2 rounded-full transition-colors duration-200 ease-in-out ' +
    (liveAudioState === LiveAudioState.RECORDING || liveAudioState === LiveAudioState.PLAYING_RESPONSE
      ? 'bg-red-600 hover:bg-red-700 text-white'
      : 'bg-gray-700 hover:bg-gray-600 text-gray-300');

  const buttonDisabled =
    liveAudioState === LiveAudioState.REQUESTING_PERMISSION || liveAudioState === LiveAudioState.PROCESSING;

  const tooltipText =
    liveAudioState === LiveAudioState.RECORDING
      ? 'Stop Recording'
      : liveAudioState === LiveAudioState.PLAYING_RESPONSE
      ? 'AI Speaking (Click to stop)'
      : liveAudioState === LiveAudioState.REQUESTING_PERMISSION
      ? 'Requesting Microphone...'
      : liveAudioState === LiveAudioState.PROCESSING
      ? 'Processing...'
      : 'Start Live Chat';


  return (
    <div className="relative">
      <button
        onClick={
          liveAudioState === LiveAudioState.RECORDING || liveAudioState === LiveAudioState.PLAYING_RESPONSE
            ? stopRecording
            : startRecording
        }
        className={`${buttonClass} ${buttonDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        disabled={buttonDisabled}
        title={tooltipText}
      >
        {liveAudioState === LiveAudioState.RECORDING || liveAudioState === LiveAudioState.PLAYING_RESPONSE ? (
          <svg
            className="w-5 h-5 animate-pulse"
            fill="currentColor"
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1zm3 1a1 1 0 00-1 1v2a1 1 0 102 0V9a1 1 0 00-1-1z"
              clipRule="evenodd"
            ></path>
          </svg>
        ) : (
          <svg
            className="w-5 h-5"
            fill="currentColor"
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fillRule="evenodd"
              d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z"
              clipRule="evenodd"
            ></path>
          </svg>
        )}
      </button>
      {liveAudioState === LiveAudioState.ERROR && (
        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-red-500 text-xs whitespace-nowrap">
          Error!
        </span>
      )}
    </div>
  );
};

export default AudioRecorder;

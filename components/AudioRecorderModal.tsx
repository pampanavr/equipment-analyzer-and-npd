
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality } from '@google/genai';
import { createBlob, encode } from '../utils/audio';

interface AudioRecorderModalProps {
  isOpen: boolean;
  onClose: (transcript: string) => void;
  onCancel: () => void;
}

export const AudioRecorderModal: React.FC<AudioRecorderModalProps> = ({ isOpen, onClose, onCancel }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  
  const cleanup = () => {
    isRecording && streamRef.current?.getTracks().forEach((track) => track.stop());
    scriptProcessorRef.current?.disconnect();
    mediaStreamSourceRef.current?.disconnect();
    audioContextRef.current?.close();
    sessionPromiseRef.current?.then((session) => session.close());

    streamRef.current = null;
    audioContextRef.current = null;
    scriptProcessorRef.current = null;
    mediaStreamSourceRef.current = null;
    sessionPromiseRef.current = null;
    setIsRecording(false);
    setIsConnecting(false);
  };
  
  useEffect(() => {
    return () => cleanup();
  }, []);

  const handleStartRecording = async () => {
    if (isRecording) return;
    setIsConnecting(true);
    setError(null);
    setTranscript('');

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;

        if (!process.env.API_KEY) {
            throw new Error("API_KEY environment variable is not set.");
        }
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

        // FIX: Cast window to `any` to support `webkitAudioContext` for older browsers and resolve TypeScript error.
        const inputAudioContext = new ((window as any).AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        audioContextRef.current = inputAudioContext;
        
        sessionPromiseRef.current = ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            callbacks: {
                onopen: () => {
                    setIsConnecting(false);
                    setIsRecording(true);
                    const source = inputAudioContext.createMediaStreamSource(stream);
                    mediaStreamSourceRef.current = source;
                    const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
                    scriptProcessorRef.current = scriptProcessor;

                    scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                        const pcmBlob = createBlob(inputData);
                        sessionPromiseRef.current?.then((session) => {
                            session.sendRealtimeInput({ media: pcmBlob });
                        });
                    };
                    source.connect(scriptProcessor);
                    scriptProcessor.connect(inputAudioContext.destination);
                },
                onmessage: (message: LiveServerMessage) => {
                    let currentInputTranscription = '';
                    if (message.serverContent?.inputTranscription) {
                        const text = message.serverContent.inputTranscription.text;
                        currentInputTranscription += text;
                    }
                    if (currentInputTranscription) {
                        setTranscript(prev => prev + currentInputTranscription);
                    }
                },
                onerror: (e: ErrorEvent) => {
                    console.error('Live API Error:', e);
                    setError('An error occurred during transcription.');
                    cleanup();
                },
                onclose: () => {
                    cleanup();
                },
            },
            // FIX: Added `responseModalities` as it is a required parameter for the Live API.
            config: {
                responseModalities: [Modality.AUDIO],
                inputAudioTranscription: {},
            }
        });
    } catch (err) {
      console.error(err);
      setError('Could not start recording. Please ensure microphone access is allowed.');
      setIsConnecting(false);
    }
  };

  const handleStopRecording = () => {
    cleanup();
  };
  
  const handleUseText = () => {
    onClose(transcript);
    setTranscript('');
  }

  const handleCancel = () => {
    cleanup();
    setTranscript('');
    onCancel();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={handleCancel}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold text-blue-600">Record Voice Input</h2>
          <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
        </div>
        <div className="p-6 space-y-4">
            <div className="w-full h-32 bg-gray-50 rounded-md p-3 overflow-y-auto border">
                <p className="text-gray-700 whitespace-pre-wrap">{transcript || "Your transcribed text will appear here..."}</p>
            </div>
            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            <div className="flex justify-center">
                <button
                    onClick={isRecording ? handleStopRecording : handleStartRecording}
                    disabled={isConnecting}
                    className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-colors ${isRecording ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-500 hover:bg-blue-600'} text-white disabled:bg-gray-400`}
                >
                    {isConnecting ? (
                        <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        <div className={`w-8 h-8 ${isRecording ? 'bg-white rounded' : ''}`}>
                            {!isRecording && <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line></svg>}
                        </div>
                    )}
                </button>
            </div>
            <p className="text-center text-gray-500 text-sm">{isConnecting ? 'Connecting...' : isRecording ? 'Recording...' : 'Click to start recording'}</p>
        </div>
        <div className="flex justify-end p-4 border-t bg-gray-50 rounded-b-lg">
            <button onClick={handleCancel} className="bg-gray-200 text-gray-700 font-semibold rounded-md px-4 py-2 mr-2 hover:bg-gray-300">Cancel</button>
            <button onClick={handleUseText} disabled={!transcript || isRecording} className="bg-blue-600 text-white font-semibold rounded-md px-4 py-2 hover:bg-blue-700 disabled:bg-blue-300">Use This Text</button>
        </div>
      </div>
    </div>
  );
};

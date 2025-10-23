import React, { useState, useRef, useEffect } from 'react';
import { connectToLive } from '../services/geminiService';
// FIX: Import Blob for typing audio data.
import { LiveServerMessage, LiveSession, Blob } from '@google/genai';
import { Category } from '../types';

interface VoiceInputButtonProps {
  onNewExpense: (expense: { description: string; amount: number; category: Category }) => void;
}

enum Status {
  Idle,
  RequestingPermission,
  Listening,
  Processing,
  Error,
}

const MicrophoneIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m12 0v-1.5a6 6 0 00-6-6v0a6 6 0 00-6 6v1.5m6 7.5v3.75m-3.75-3.75h7.5" />
    </svg>
);

// FIX: Implement robust audio encoding functions as per the API guidelines.
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function createBlob(data: Float32Array): Blob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}


const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({ onNewExpense }) => {
  const [status, setStatus] = useState<Status>(Status.Idle);
  const [transcription, setTranscription] = useState('');
  const sessionRef = useRef<LiveSession | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const startListening = async () => {
    if (status !== Status.Idle && status !== Status.Error) return;
    setStatus(Status.RequestingPermission);
    setTranscription('');

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        setStatus(Status.Listening);
        
        const sessionPromise = connectToLive({
            onopen: () => console.log('Session opened'),
            onmessage: (message: LiveServerMessage) => {
                if(message.toolCall?.functionCalls?.[0]) {
                    const fc = message.toolCall.functionCalls[0];
                    if (fc.name === 'saveExpense' && fc.args) {
                        const { description, amount, category } = fc.args as any;
                        if (description && typeof amount === 'number' && category) {
                            onNewExpense({description, amount, category});
                            setStatus(Status.Processing);
                            setTimeout(() => stopListening(), 1000); 
                        } else {
                            console.error("Received invalid arguments for saveExpense:", fc.args);
                            setStatus(Status.Error);
                        }
                    }
                }
                if (message.serverContent?.inputTranscription) {
                    // FIX: Accumulate transcription text for a smoother user experience.
                    setTranscription(prev => prev + message.serverContent.inputTranscription.text);
                }
            },
            onerror: (e) => {
                console.error('Session error:', e);
                setStatus(Status.Error);
                stopListening();
            },
            onclose: () => {
                console.log('Session closed');
                stopListening();
            },
        });
        
        sessionRef.current = await sessionPromise;

        const context = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        audioContextRef.current = context;
        const source = context.createMediaStreamSource(stream);
        const processor = context.createScriptProcessor(4096, 1, 1);
        scriptProcessorRef.current = processor;

        processor.onaudioprocess = (audioProcessingEvent) => {
            // FIX: Use the robust createBlob helper to prepare audio data.
            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
            const pcmBlob = createBlob(inputData);
            sessionPromise.then(session => {
                // FIX: Per guidelines, do not add extra checks. The promise resolves with a valid session.
                session.sendRealtimeInput({ media: pcmBlob });
            });
        };

        source.connect(processor);
        processor.connect(context.destination);

    } catch (err) {
        console.error('Error getting media stream:', err);
        setStatus(Status.Error);
    }
  };

  const stopListening = () => {
    mediaStreamRef.current?.getTracks().forEach(track => track.stop());
    scriptProcessorRef.current?.disconnect();
    audioContextRef.current?.close().catch(console.error);
    sessionRef.current?.close();

    mediaStreamRef.current = null;
    scriptProcessorRef.current = null;
    audioContextRef.current = null;
    sessionRef.current = null;
    
    setStatus(Status.Idle);
    setTranscription('');
  };

  const handleClick = () => {
    if (status === Status.Listening || status === Status.Processing) {
      stopListening();
    } else {
      startListening();
    }
  };
  
  const getButtonState = () => {
      switch (status) {
          case Status.Listening:
              return { text: transcription || 'Listening...', color: 'bg-green-500', animation: 'animate-pulse' };
          case Status.Processing:
              return { text: 'Saving...', color: 'bg-blue-500', animation: '' };
          case Status.RequestingPermission:
              return { text: 'Allow Mic...', color: 'bg-yellow-500', animation: 'animate-pulse' };
          case Status.Error:
              return { text: 'Error! Retry?', color: 'bg-red-500', animation: '' };
          case Status.Idle:
          default:
              return { text: 'Tap to Talk', color: 'bg-gradient-to-r from-brand-primary to-brand-secondary', animation: '' };
      }
  };

  const {text, color, animation} = getButtonState();

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 bg-gray-50 dark:bg-gray-900 bg-opacity-80 backdrop-blur-sm z-20 flex justify-center">
        <button
            onClick={handleClick}
            className={`w-20 h-20 rounded-full flex flex-col items-center justify-center text-white shadow-lg transform transition-transform active:scale-95 focus:outline-none ${color} ${animation}`}
        >
            <MicrophoneIcon />
        </button>
        { (status === Status.Listening || status === Status.Processing) && 
          <div className="absolute bottom-24 w-full text-center px-4">
            <p className="text-gray-700 dark:text-gray-300 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-full py-2 px-4 inline-block shadow-md">
              {transcription || "Listening..."}
            </p>
          </div>
        }
    </div>
  );
};

export default VoiceInputButton;


import React, { useState, useRef, useCallback, useEffect } from 'react';
// Fix: Removed LiveSession as it is not an exported member of '@google/genai'.
import { Blob } from '@google/genai';
import Header from './components/Header';
import Recorder from './components/Recorder';
import ApplicationForm from './components/ApplicationForm';
import PrintButton from './components/PrintButton';
import { FormData, RecordingState } from './types';
import { INITIAL_FORM_DATA } from './constants';
import { createTranscriptionSession, extractDataFromTranscription } from './services/geminiService';
import { encode } from './utils/audioUtils';

const App: React.FC = () => {
  const [recordingState, setRecordingState] = useState<RecordingState>(RecordingState.IDLE);
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM_DATA);
  const [error, setError] = useState<string | null>(null);
  
  const fullTranscriptionRef = useRef<string>('');
  const [displayTranscription, setDisplayTranscription] = useState('');

  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');

  // Fix: Replaced LiveSession with 'any' as it is not an exported type.
  const sessionRef = useRef<any | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);

  const getAudioDevices = useCallback(async () => {
    try {
        // We must request permission first, otherwise device labels will be empty.
        await navigator.mediaDevices.getUserMedia({ audio: true });
        const devices = await navigator.mediaDevices.enumerateDevices();
        const audioInputDevices = devices.filter(device => device.kind === 'audioinput');
        setAudioDevices(audioInputDevices);
        if (audioInputDevices.length > 0) {
            setSelectedDeviceId(audioInputDevices[0].deviceId);
        }
    } catch (err) {
        console.error("Could not enumerate audio devices:", err);
        setError("Microphone access is required to use this application.");
    }
  }, []);

  useEffect(() => {
    getAudioDevices();
  }, [getAudioDevices]);

  // Fix: Updated handler to match the new callback signature from geminiService.
  // Since 'isFinal' is not available, each text chunk is appended to the full transcription.
  const handleTranscriptionUpdate = useCallback((text: string) => {
    fullTranscriptionRef.current += text + ' ';
    setDisplayTranscription(fullTranscriptionRef.current);
  }, []);

  const startRecording = () => {
    setError(null);
    setRecordingState(RecordingState.PREPARING);
    fullTranscriptionRef.current = '';
    setDisplayTranscription('');

    if (audioDevices.length === 0) {
        setError("No microphone found. Please connect a microphone and grant permissions.");
        setRecordingState(RecordingState.IDLE);
        return;
    }

    setTimeout(() => {
        (async () => {
            try {
                setRecordingState(RecordingState.RECORDING);
                const sessionPromise = createTranscriptionSession(handleTranscriptionUpdate, (e) => setError(e.message));
                sessionRef.current = await sessionPromise;
                
                const audioConstraint = selectedDeviceId ? { deviceId: { exact: selectedDeviceId } } : true;
                const stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraint });
                streamRef.current = stream;

                const context = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
                audioContextRef.current = context;
                
                const source = context.createMediaStreamSource(stream);
                const processor = context.createScriptProcessor(4096, 1, 1);
                scriptProcessorRef.current = processor;

                processor.onaudioprocess = (audioProcessingEvent) => {
                    const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                    const l = inputData.length;
                    const int16 = new Int16Array(l);
                    for (let i = 0; i < l; i++) {
                    int16[i] = inputData[i] * 32768;
                    }
                    const pcmBlob: Blob = {
                    data: encode(new Uint8Array(int16.buffer)),
                    mimeType: 'audio/pcm;rate=16000',
                    };
                    sessionPromise.then((session) => {
                        session.sendRealtimeInput({ media: pcmBlob });
                    });
                };

                source.connect(processor);
                processor.connect(context.destination);

            } catch (err) {
                console.error(err);
                setError("Failed to start recording. Please check microphone permissions and selected device.");
                setRecordingState(RecordingState.IDLE);
            }
        })();
    }, 500); // 0.5-second delay
  };

  const stopRecording = useCallback(async () => {
    setRecordingState(RecordingState.PROCESSING);
    
    // Stop microphone and audio processing
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
        await audioContextRef.current.close();
    }
    if(scriptProcessorRef.current){
        scriptProcessorRef.current.disconnect();
    }
    if (sessionRef.current) {
        sessionRef.current.close();
        sessionRef.current = null;
    }

    if (!fullTranscriptionRef.current.trim()) {
        setError("No speech was detected. Please try again.");
        setRecordingState(RecordingState.IDLE);
        return;
    }

    try {
        const data = await extractDataFromTranscription(fullTranscriptionRef.current);
        if (data) {
            setFormData(data);
        } else {
            setError("Could not extract any information from the recording.");
        }
    } catch (err: any) {
        setError(err.message || "An unknown error occurred during data extraction.");
    } finally {
        setRecordingState(RecordingState.IDLE);
    }
  }, []);

  const handleFormChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const isPrintDisabled = recordingState !== RecordingState.IDLE || Object.values(formData).every(value => value === '');

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (sessionRef.current) sessionRef.current.close();
      if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <Recorder
          recordingState={recordingState}
          onStart={startRecording}
          onStop={stopRecording}
          transcription={displayTranscription}
          audioDevices={audioDevices}
          selectedDeviceId={selectedDeviceId}
          onDeviceChange={setSelectedDeviceId}
        />

        {error && (
            <div className="no-print w-full max-w-4xl mx-auto my-4 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg" role="alert">
                <strong className="font-bold">Error: </strong>
                <span className="block sm:inline">{error}</span>
            </div>
        )}

        <ApplicationForm formData={formData} onFormChange={handleFormChange} />
        <PrintButton disabled={isPrintDisabled} formData={formData}/>
      </main>
    </div>
  );
};

export default App;
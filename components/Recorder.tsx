
import React from 'react';
import { RecordingState } from '../types';
import { MicrophoneIcon, StopIcon, LoaderIcon } from './icons';

interface RecorderProps {
  recordingState: RecordingState;
  onStart: () => void;
  onStop: () => void;
  transcription: string;
  audioDevices: MediaDeviceInfo[];
  selectedDeviceId: string;
  onDeviceChange: (deviceId: string) => void;
}

const Recorder: React.FC<RecorderProps> = ({ 
    recordingState, 
    onStart, 
    onStop, 
    transcription,
    audioDevices,
    selectedDeviceId,
    onDeviceChange
}) => {
  const isRecording = recordingState === RecordingState.RECORDING;
  const isProcessing = recordingState === RecordingState.PROCESSING;
  const isPreparing = recordingState === RecordingState.PREPARING;
  const isIdle = recordingState === RecordingState.IDLE;

  const getButtonState = () => {
    if (isPreparing) {
        return (
          <>
            <LoaderIcon className="w-6 h-6 animate-spin" />
            Get Ready...
          </>
        );
    }
    if (isProcessing) {
      return (
        <>
          <LoaderIcon className="w-6 h-6 animate-spin" />
          Processing...
        </>
      );
    }
    if (isRecording) {
      return (
        <>
          <StopIcon className="w-6 h-6" />
          Stop Recording
        </>
      );
    }
    return (
      <>
        <MicrophoneIcon className="w-6 h-6" />
        Start Recording
      </>
    );
  };

  const getStatusText = () => {
    if (isPreparing) return "Preparing to record. Get ready to speak in a moment.";
    if (isRecording) return "Recording in progress... Speak clearly.";
    if (isProcessing) return "AI is processing your voice input. Please wait.";
    if (transcription) return "Recording complete. Review the transcription below.";
    return "Click 'Start Recording' to begin.";
  }

  return (
    <div className="no-print w-full max-w-4xl mx-auto bg-slate-800/50 rounded-lg p-6 space-y-4 border border-slate-700">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-center sm:text-left flex-grow">
            <h2 className="text-lg font-semibold text-slate-100">Voice Input</h2>
            <p className="text-sm text-slate-400">{getStatusText()}</p>
        </div>
        <button
          onClick={isRecording ? onStop : onStart}
          disabled={isProcessing || isPreparing}
          className={`
            flex items-center justify-center gap-2 px-6 py-3 rounded-full font-semibold text-white transition-all duration-300 ease-in-out
            w-full sm:w-auto
            ${isRecording ? 'bg-red-600 hover:bg-red-700 shadow-lg shadow-red-600/30' : 'bg-purple-600 hover:bg-purple-700 shadow-lg shadow-purple-600/30'}
            ${(isProcessing || isPreparing) ? 'bg-slate-500 cursor-not-allowed' : ''}
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-white
          `}
        >
          {getButtonState()}
        </button>
      </div>

      {audioDevices.length > 0 && (
        <div className="border-t border-slate-700 pt-4">
            <label htmlFor="audio-source" className="block text-sm font-medium text-slate-300 mb-1">
                Microphone Source
            </label>
            <select
                id="audio-source"
                value={selectedDeviceId}
                onChange={(e) => onDeviceChange(e.target.value)}
                disabled={!isIdle}
                className="block w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {audioDevices.map((device) => (
                    <option key={device.deviceId} value={device.deviceId}>
                        {device.label || `Microphone ${audioDevices.indexOf(device) + 1}`}
                    </option>
                ))}
            </select>
        </div>
      )}

      {transcription && (
          <div className="bg-slate-900 p-4 rounded-md border border-slate-700">
              <h3 className="font-semibold text-slate-300 mb-2">Full Transcription:</h3>
              <p className="text-slate-400 text-sm italic">{transcription}</p>
          </div>
      )}
    </div>
  );
};

export default Recorder;

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, FileAudio, CheckCircle2, Sparkles, ArrowRight, Zap, Play } from 'lucide-react';
import api from '../services/api';
import Toast from '../components/Toast';

const UploadMeeting = () => {
  const [file, setFile] = useState(null);
  const [transcriptText, setTranscriptText] = useState('');
  const [activeTab, setActiveTab] = useState('file'); // 'file' or 'text'
  const [uploading, setUploading] = useState(false);
  const [currentStage, setCurrentStage] = useState(0);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const navigate = useNavigate();

  const processingStages = [
    "1. Uploading Audio File & Validating Formats...",
    "2. Speech-to-Text Transcription (Whisper Engine)...",
    "3. Gemini LLM Executive Summarization & Agenda Parsing...",
    "4. AI Action Tracker & Decision Impact Risk Extraction...",
    "5. Generating ReportLab Corporate PDF Report..."
  ];

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      const ext = selected.name.split('.').pop().toLowerCase();
      if (['mp3', 'mpeg', 'wav', 'm4a', 'aac'].includes(ext)) {
        setFile(selected);
      } else {
        setToast({ message: 'Invalid file format. Please upload MP3, MPEG, WAV, M4A, or AAC.', type: 'error' });
      }
    }
  };

  const startStageAnimation = () => {
    let stage = 0;
    setCurrentStage(0);
    const interval = setInterval(() => {
      stage += 1;
      if (stage < processingStages.length) {
        setCurrentStage(stage);
      } else {
        clearInterval(interval);
      }
    }, 900);
    return interval;
  };

  const handleProcessMeeting = async (isSample = false) => {
    setUploading(true);
    const interval = startStageAnimation();

    try {
      const formData = new FormData();
      if (isSample) {
        formData.append('transcript', `Speaker 1 (PM): Technical Architecture sync on August 5, 2026. Agenda: Database Schema and Gemini LLM RAG chatbot integration. Speaker 2 (Rahul): JWT auth is ready. Database migration is delayed by 1 week to complete index optimization. Deadline: August 12. Speaker 3 (Anita): Frontend Action Tracker UI completed by August 10. Speaker 4 (Vikram): AI RAG Chatbot module assigned by August 12. Decision: 1 week backend delay approved with mock services for UI.`);
      } else if (activeTab === 'file' && file) {
        formData.append('audio', file);
      } else if (activeTab === 'text' && transcriptText) {
        formData.append('transcript', transcriptText);
      } else {
        setToast({ message: 'Please select an audio file or paste a meeting transcript.', type: 'error' });
        setUploading(false);
        clearInterval(interval);
        return;
      }

      const res = await api.post('/meetings/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      clearInterval(interval);
      setCurrentStage(processingStages.length - 1);
      setToast({ message: 'AI Processing Complete! Opening Meeting Minutes...', type: 'success' });
      
      setTimeout(() => {
        navigate(`/minutes?id=${res.data.meeting.id}`);
      }, 800);

    } catch (err) {
      clearInterval(interval);
      setUploading(false);
      setToast({
        message: err.response?.data?.error || 'Error processing meeting audio.',
        type: 'error'
      });
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Upload Meeting Audio</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Supported Formats: <span className="font-semibold text-blue-600 dark:text-blue-400">MP3, MPEG, WAV, M4A, AAC</span>
        </p>
      </div>

      {/* Processing Loader Modal overlay */}
      {uploading && (
        <div className="glass-card p-8 rounded-2xl border-2 border-blue-500/50 shadow-2xl text-center space-y-6 animate-pulse">
          <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-cyan-500 rounded-2xl mx-auto flex items-center justify-center text-white shadow-xl shadow-blue-500/30">
            <Sparkles className="w-8 h-8 animate-spin" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">AI Processing Engine Active</h2>
            <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold mt-1">
              {processingStages[currentStage]}
            </p>
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-600 to-cyan-400 h-3 rounded-full transition-all duration-500"
              style={{ width: `${((currentStage + 1) / processingStages.length) * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Main Upload Card */}
      {!uploading && (
        <div className="glass-card p-8 rounded-2xl space-y-6 shadow-sm">
          {/* Quick Demo Button */}
          <div className="p-4 bg-gradient-to-r from-blue-900/10 to-indigo-900/10 dark:from-blue-900/30 dark:to-indigo-900/30 border border-blue-500/30 rounded-xl flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center">
                <Zap className="w-4 h-4 text-amber-500 mr-2" />
                Project Demo Quick Test Mode
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Instantly process a pre-recorded technical sprint meeting without uploading a file.
              </p>
            </div>
            <button
              onClick={() => handleProcessMeeting(true)}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold text-xs rounded-lg shadow-md shadow-blue-500/20 hover:opacity-90 transition-all shrink-0 flex items-center space-x-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Process Sample Audio</span>
            </button>
          </div>

          {/* Mode Tabs */}
          <div className="flex border-b border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('file')}
              className={`pb-3 px-4 font-semibold text-sm border-b-2 transition-colors ${
                activeTab === 'file'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              Upload Audio File
            </button>
            <button
              onClick={() => setActiveTab('text')}
              className={`pb-3 px-4 font-semibold text-sm border-b-2 transition-colors ${
                activeTab === 'text'
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              Paste Meeting Notes / Transcript
            </button>
          </div>

          {activeTab === 'file' ? (
            <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-10 text-center hover:border-blue-500 transition-colors">
              <input
                type="file"
                id="audio-upload"
                accept=".mp3,.mpeg,.wav,.m4a,.aac,audio/mpeg"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="audio-upload" className="cursor-pointer block space-y-4">
                <div className="w-16 h-16 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl mx-auto flex items-center justify-center">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
                    {file ? file.name : "Click or drag audio file here to upload"}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">MP3, MPEG, WAV, M4A, or AAC (Max 50MB)</p>
                </div>
              </label>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Paste Meeting Transcript
              </label>
              <textarea
                rows={8}
                value={transcriptText}
                onChange={(e) => setTranscriptText(e.target.value)}
                placeholder="Speaker 1: Welcome team. Speaker 2: We completed the auth APIs..."
                className="w-full p-4 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          <button
            onClick={() => handleProcessMeeting(false)}
            className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center space-x-2 transition-all"
          >
            <Sparkles className="w-5 h-5" />
            <span>Generate Meeting Minutes & AI Reports</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default UploadMeeting;

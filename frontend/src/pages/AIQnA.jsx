import React, { useEffect, useState } from 'react';
import { Send, Bot, User, Sparkles, FileText, Calendar, MessageSquare } from 'lucide-react';
import api from '../services/api';

const AIQnA = () => {
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hello! I am your AI Meeting RAG Intelligence Assistant. Ask me anything about your past meetings, decisions, action items, or deadlines.",
      sources: []
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [meetings, setMeetings] = useState([]);
  const [selectedMeetingId, setSelectedMeetingId] = useState('');

  useEffect(() => {
    api.get('/meetings')
      .then((response) => setMeetings(response.data.meetings || []))
      .catch(() => setMeetings([]));
  }, []);

  const sampleQuestions = [
    "Who is responsible for Backend?",
    "What decisions were taken in the previous meeting?",
    "Show pending tasks.",
    "When is frontend deadline?",
    "Which meeting discussed Database Migration?",
    "Show all tasks assigned to Rahul."
  ];

  const handleSend = async (queryText) => {
    const q = queryText || inputQuery;
    if (!q.trim()) return;

    const userMsg = { sender: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInputQuery('');
    setLoading(true);

    try {
      const res = await api.post('/chat', {
        query: q,
        ...(selectedMeetingId ? { meeting_id: Number(selectedMeetingId) } : {})
      });
      const botMsg = {
        sender: 'bot',
        text: res.data.answer,
        sources: res.data.sources || []
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: "Sorry, an error occurred while searching your meeting knowledge base.",
          sources: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6 flex flex-col h-[calc(100vh-5rem)]">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center">
          <MessageSquare className="w-6 h-6 text-blue-600 mr-2" />
          AI Meeting Q&A (RAG Engine)
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Query stored transcripts, action items, decisions, and deadlines with semantic citations
        </p>
      </div>

      {/* Meeting Scope */}
      <div className="glass-card p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <Calendar className="w-4 h-4 text-blue-600" />
          <label htmlFor="qna-meeting" className="text-xs font-bold text-slate-700 dark:text-slate-300">Ask about</label>
        </div>
        <select
          id="qna-meeting"
          value={selectedMeetingId}
          onChange={(event) => setSelectedMeetingId(event.target.value)}
          className="flex-1 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
        >
          <option value="">All meetings</option>
          {meetings.map((meeting) => (
            <option key={meeting.id} value={meeting.id}>{meeting.title} — {meeting.date}</option>
          ))}
        </select>
        {selectedMeetingId && <p className="text-[11px] text-blue-600 dark:text-blue-300">Answers are limited to this meeting.</p>}
      </div>

      {/* Suggested Questions Chips */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        {sampleQuestions.map((sq, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(sq)}
            className="px-3 py-1.5 bg-blue-50 dark:bg-slate-800/80 hover:bg-blue-100 dark:hover:bg-slate-700 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-slate-700 rounded-full text-xs font-semibold whitespace-nowrap transition-colors"
          >
            {sq}
          </button>
        ))}
      </div>

      {/* Chat Messages Container */}
      <div className="glass-card flex-1 p-6 rounded-2xl overflow-y-auto space-y-4 border border-slate-200 dark:border-slate-800">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex items-start space-x-3 ${
              msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                msg.sender === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gradient-to-tr from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-500/20'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>

            <div className={`max-w-2xl space-y-2`}>
              <div
                className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white font-medium rounded-tr-none'
                    : 'bg-slate-100 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 rounded-tl-none border border-slate-200 dark:border-slate-700/60'
                }`}
              >
                <div className="whitespace-pre-line">{msg.text}</div>
              </div>

              {/* Source Citations */}
              {msg.sources && msg.sources.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Cited Sources:</span>
                  {msg.sources.map((src, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center space-x-1 px-2.5 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200 text-[11px] font-semibold rounded-md border border-blue-200 dark:border-blue-800"
                    >
                      <FileText className="w-3 h-3 text-blue-500" />
                      <span>{src.title} ({src.date})</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center space-x-3 text-slate-400 text-xs">
            <Bot className="w-5 h-5 text-blue-500 animate-spin" />
            <span>AI RAG Engine querying stored database...</span>
          </div>
        )}
      </div>

      {/* Input Box */}
      <div className="glass-card p-2.5 rounded-2xl flex items-center space-x-2 border border-slate-200 dark:border-slate-800">
        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={selectedMeetingId ? "Ask a question about the selected meeting..." : "Ask a question about any previous meeting..."}
          className="flex-1 px-4 py-3 bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none placeholder-slate-400"
        />
        <button
          onClick={() => handleSend()}
          disabled={loading || !inputQuery.trim()}
          className="p-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-600/30 transition-all disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default AIQnA;

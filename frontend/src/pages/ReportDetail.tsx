import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { aiService } from "../services/ai";
import { 
  FileText, 
  Download, 
  Edit3, 
  CheckCircle, 
  MessageSquare, 
  Send, 
  User, 
  Bot,
  ArrowLeft,
  Loader2,
  Mic,
  MicOff,
  Activity
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";

export default function ReportDetail({ user }: { user: any }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedReport, setEditedReport] = useState<any>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [userMsg, setUserMsg] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.reports.getAll().then(reports => {
      const found = reports.find((r: any) => r.id === id);
      if (found) {
        setReport(found);
        setEditedReport(found);
      }
    });
  }, [id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleSave = async () => {
    try {
      const updated = await api.reports.update(id!, { ...editedReport, status: "approved" });
      setReport(updated);
      setIsEditing(false);
    } catch (err) {
      alert("Failed to save report");
    }
  };

  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userMsg.trim()) return;

    const newMsgs = [...chatMessages, { role: "user", text: userMsg }];
    setChatMessages(newMsgs);
    setUserMsg("");
    setIsChatLoading(true);

    try {
      const aiResponse = await aiService.chatWithReport(report, userMsg);
      setChatMessages([...newMsgs, { role: "assistant", text: aiResponse }]);
    } catch (err) {
      setChatMessages([...newMsgs, { role: "assistant", text: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const startDictation = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsDictating(true);
    recognition.onend = () => setIsDictating(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (isEditing) {
        setEditedReport({ ...editedReport, findings: editedReport.findings + " " + transcript });
      } else {
        setUserMsg(transcript);
      }
    };

    recognition.start();
  };

  if (!report) return <div className="flex items-center justify-center h-96"><Loader2 className="animate-spin text-blue-600" size={40} /></div>;

  return (
    <div className="space-y-8 pb-20">
      <header className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
          <ArrowLeft size={20} />
          Back to Dashboard
        </button>
        <div className="flex items-center gap-3">
          <button className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
            <Download size={20} />
          </button>
          {user.role !== 'technician' && !isEditing && (
            <button 
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-50 transition-all"
            >
              <Edit3 size={18} />
              Edit Report
            </button>
          )}
          {isEditing && (
            <button 
              onClick={handleSave}
              className="flex items-center gap-2 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-lg shadow-emerald-600/20 transition-all"
            >
              <CheckCircle size={18} />
              Approve & Save
            </button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
              <div className="flex items-center justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                  report.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {report.status}
                </span>
                <span className="text-sm text-slate-500">{new Date(report.date).toLocaleDateString()}</span>
              </div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{report.patientName}</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1">{report.type} Analysis</p>
            </div>

            <div className="p-8 space-y-8">
              {report.fileUrl && (
                <div className="rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <img src={report.fileUrl} alt="Diagnostic" className="w-full max-h-[400px] object-contain mx-auto" />
                </div>
              )}

              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <FileText size={20} className="text-blue-600" />
                    Findings
                  </h2>
                  {isEditing && (
                    <button onClick={startDictation} className={`p-2 rounded-lg ${isDictating ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-600'}`}>
                      {isDictating ? <MicOff size={18} /> : <Mic size={18} />}
                    </button>
                  )}
                </div>
                {isEditing ? (
                  <textarea 
                    value={editedReport.findings}
                    onChange={(e) => setEditedReport({ ...editedReport, findings: e.target.value })}
                    className="w-full h-40 p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  />
                ) : (
                  <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-400">
                    <ReactMarkdown>{report.findings}</ReactMarkdown>
                  </div>
                )}
              </section>

              <section className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Activity size={20} className="text-indigo-600" />
                  Interpretation
                </h2>
                {isEditing ? (
                  <textarea 
                    value={editedReport.interpretation}
                    onChange={(e) => setEditedReport({ ...editedReport, interpretation: e.target.value })}
                    className="w-full h-32 p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  />
                ) : (
                  <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-400">
                    <ReactMarkdown>{report.interpretation}</ReactMarkdown>
                  </div>
                )}
              </section>

              <section className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CheckCircle size={20} className="text-emerald-600" />
                  Recommendations
                </h2>
                {isEditing ? (
                  <textarea 
                    value={editedReport.recommendations}
                    onChange={(e) => setEditedReport({ ...editedReport, recommendations: e.target.value })}
                    className="w-full h-32 p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  />
                ) : (
                  <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-400">
                    <ReactMarkdown>{report.recommendations}</ReactMarkdown>
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col h-[600px]">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
                <Bot size={24} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">AI Assistant</h3>
                <p className="text-xs text-emerald-500 font-medium">Online & Ready</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 shrink-0">
                  <Bot size={18} />
                </div>
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-2xl rounded-tl-none text-sm text-slate-700 dark:text-slate-300">
                  Hello! I've analyzed this report. Do you have any questions about the findings or recommendations?
                </div>
              </div>

              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    msg.role === 'user' ? 'bg-slate-200 dark:bg-slate-700 text-slate-600' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600'
                  }`}>
                    {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                  </div>
                  <div className={`p-4 rounded-2xl text-sm ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-tl-none'
                  }`}>
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 shrink-0">
                    <Bot size={18} />
                  </div>
                  <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-2xl rounded-tl-none">
                    <Loader2 size={18} className="animate-spin text-blue-600" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleChat} className="p-4 border-t border-slate-100 dark:border-slate-800">
              <div className="relative">
                <input 
                  type="text"
                  value={userMsg}
                  onChange={(e) => setUserMsg(e.target.value)}
                  placeholder="Ask a question..."
                  className="w-full pl-4 pr-24 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white text-sm"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <button 
                    type="button"
                    onClick={startDictation}
                    className={`p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors ${isDictating ? 'text-red-500 animate-pulse' : 'text-slate-400'}`}
                  >
                    <Mic size={18} />
                  </button>
                  <button 
                    type="submit"
                    disabled={!userMsg.trim() || isChatLoading}
                    className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

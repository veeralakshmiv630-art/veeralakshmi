import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { aiService } from "../services/ai";
import { 
  Upload as UploadIcon, 
  FileText, 
  Image as ImageIcon, 
  X, 
  Loader2, 
  CheckCircle2,
  AlertCircle,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTranslation } from "react-i18next";

export default function UploadPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [patientName, setPatientName] = useState("");
  const [type, setType] = useState("X-Ray");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!file || !patientName) {
      setError("Please provide patient name and select a file.");
      return;
    }

    setIsAnalyzing(true);
    setError("");

    try {
      // 1. AI Analysis
      const analysisType = file.type.startsWith("image/") ? "image" : "lab";
      const aiResult = await aiService.analyzeMedicalData(preview!, file.type, analysisType);
      
      // Parse AI result (assuming structured format from prompt)
      const sections = aiResult.split(/\d\./);
      const findings = sections[1]?.trim() || aiResult;
      const interpretation = sections[2]?.trim() || "";
      const recommendations = sections[3]?.trim() || "";

      // 2. Save to Backend
      const formData = new FormData();
      formData.append("file", file);
      formData.append("patientName", patientName);
      formData.append("type", type);
      formData.append("findings", findings);
      formData.append("interpretation", interpretation);
      formData.append("recommendations", recommendations);

      const savedReport = await api.reports.create(formData);
      navigate(`/reports/${savedReport.id}`);
    } catch (err: any) {
      setError(err.message || "Failed to process report");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">New Medical Report</h1>
        <p className="text-slate-500 dark:text-slate-400">Upload diagnostic images or lab results for AI-powered analysis.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Patient Full Name</label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="John Doe"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Diagnostic Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white appearance-none"
              >
                <option>X-Ray</option>
                <option>MRI Scan</option>
                <option>CT Scan</option>
                <option>Blood Test</option>
                <option>Urinalysis</option>
                <option>Biopsy Report</option>
              </select>
            </div>

            <div className="pt-4">
              <button
                onClick={handleUpload}
                disabled={isAnalyzing || !file || !patientName}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-3"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    AI Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    Generate AI Report
                  </>
                )}
              </button>
              {error && (
                <p className="mt-4 text-sm text-red-500 flex items-center gap-2">
                  <AlertCircle size={16} />
                  {error}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`relative h-[400px] rounded-3xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center p-6 text-center ${
              preview 
                ? "border-blue-500 bg-blue-50/30 dark:bg-blue-900/10" 
                : "border-slate-200 dark:border-slate-800 hover:border-blue-400 hover:bg-slate-50 dark:hover:bg-slate-900/50"
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*,.pdf,.csv"
            />

            {preview ? (
              <div className="relative w-full h-full">
                {file?.type.startsWith("image/") ? (
                  <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-2xl" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center">
                    <FileText size={64} className="text-blue-500 mb-4" />
                    <p className="text-slate-900 dark:text-white font-semibold">{file?.name}</p>
                    <p className="text-slate-500 text-sm">{(file!.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                )}
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                    setPreview(null);
                  }}
                  className="absolute top-2 right-2 p-2 bg-white dark:bg-slate-800 rounded-full shadow-md text-slate-500 hover:text-red-500"
                >
                  <X size={20} />
                </button>
              </div>
            ) : (
              <>
                <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center text-blue-600 mb-4">
                  <UploadIcon size={32} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Click to upload</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-2">
                  Drag and drop or click to select a file<br/>
                  (JPEG, PNG, DICOM, PDF, CSV)
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isAnalyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          >
            <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl p-8 text-center space-y-6 shadow-2xl">
              <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 border-4 border-blue-100 dark:border-blue-900/30 rounded-full" />
                <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center text-blue-600">
                  <Sparkles size={32} className="animate-pulse" />
                </div>
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">AI is Analyzing...</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-2">
                  Our medical AI is processing the diagnostic data to generate a structured report. This usually takes a few seconds.
                </p>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                  <CheckCircle2 size={18} className="text-emerald-500" />
                  File uploaded successfully
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                  <Loader2 size={18} className="animate-spin text-blue-600" />
                  Extracting medical features
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-400">
                  <div className="w-[18px] h-[18px] border-2 border-slate-200 dark:border-slate-800 rounded-full" />
                  Generating structured findings
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

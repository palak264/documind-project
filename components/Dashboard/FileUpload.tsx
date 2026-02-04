import React, { useRef, useState, useCallback } from 'react';
import { UploadCloud, File, AlertCircle, Loader2 } from 'lucide-react';
import { AnalysisRequest } from '../../types';

interface FileUploadProps {
  onAnalyze: (request: AnalysisRequest) => Promise<void>;
  isLoading: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onAnalyze, isLoading }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [customPrompt, setCustomPrompt] = useState("");

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const validateFile = (file: File): boolean => {
    // 10MB limit
    if (file.size > 10 * 1024 * 1024) {
      setError("File size too large (Max 10MB)");
      return false;
    }
    const validTypes = ['application/pdf', 'text/plain', 'image/jpeg', 'image/png', 'image/webp', 'text/markdown'];
    if (!validTypes.includes(file.type)) {
      setError("Unsupported file type. Please upload PDF, Text, or Images.");
      return false;
    }
    return true;
  };

  const processFile = async (file: File) => {
    setError(null);
    if (!validateFile(file)) return;
    setSelectedFile(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!selectedFile) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      await onAnalyze({
        base64,
        mimeType: selectedFile.type,
        fileName: selectedFile.name,
        customPrompt: customPrompt.trim() || undefined
      });
      // Reset after success
      setSelectedFile(null);
      setCustomPrompt("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.onerror = () => setError("Failed to read file");
    reader.readAsDataURL(selectedFile);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900">Upload Document</h2>
        <p className="text-slate-500 mt-2">Get an instant AI-powered summary and analysis.</p>
      </div>

      <div
        className={`relative group cursor-pointer transition-all duration-300 ease-in-out border-2 border-dashed rounded-2xl p-10 text-center
          ${dragActive ? 'border-indigo-500 bg-indigo-50/50' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'}
          ${selectedFile ? 'border-indigo-500 bg-indigo-50' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !selectedFile && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleChange}
          accept=".pdf,.txt,.md,.jpg,.jpeg,.png,.webp"
        />

        {selectedFile ? (
          <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-4">
              <File size={32} />
            </div>
            <h3 className="text-lg font-semibold text-slate-800">{selectedFile.name}</h3>
            <p className="text-sm text-slate-500 mt-1">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setSelectedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className="mt-4 text-sm text-red-500 hover:text-red-700 font-medium"
            >
              Remove File
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors ${dragActive ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-500'}`}>
              <UploadCloud size={32} />
            </div>
            <h3 className="text-lg font-semibold text-slate-800">
              Drag & drop your file here
            </h3>
            <p className="text-sm text-slate-500 mt-2">
              or click to browse from your computer
            </p>
            <p className="text-xs text-slate-400 mt-4">
              Supports PDF, TXT, MD, JPG, PNG (Max 10MB)
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {selectedFile && (
        <div className="space-y-4 animate-in slide-in-from-bottom-2 fade-in">
          <div>
            <label htmlFor="prompt" className="block text-sm font-medium text-slate-700 mb-1">
              Custom Instruction (Optional)
            </label>
            <textarea
              id="prompt"
              rows={2}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm resize-none"
              placeholder="e.g., Focus on financial data, or Summarize in 3 bullet points..."
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Analyzing Document...
              </>
            ) : (
              <>
                Generate Summary
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};
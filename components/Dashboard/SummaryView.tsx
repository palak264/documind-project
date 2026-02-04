import React from 'react';
import { DocumentSummary } from '../../types';
import { Download, Sparkles, CheckCircle2 } from 'lucide-react';

interface SummaryViewProps {
  data: DocumentSummary;
  onBack: () => void;
}

export const SummaryView: React.FC<SummaryViewProps> = ({ data, onBack }) => {
  const handleDownload = () => {
    const text = `Title: ${data.fileName}\n\nSummary:\n${data.summary}\n\nKey Points:\n${data.keyPoints.map(p => `- ${p}`).join('\n')}`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `summary-${data.fileName}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <button 
            onClick={onBack}
            className="text-sm text-slate-500 hover:text-indigo-600 mb-2 inline-block transition-colors"
          >
            ← Upload another file
          </button>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <span className="truncate max-w-md" title={data.fileName}>{data.fileName}</span>
            <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded border border-slate-200 uppercase">
              {data.fileType.split('/')[1] || 'DOC'}
            </span>
          </h2>
        </div>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 text-sm font-medium transition-colors shadow-sm"
        >
          <Download size={16} />
          Export Text
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Summary Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-50 to-white px-6 py-4 border-b border-indigo-100 flex items-center gap-2">
              <Sparkles size={18} className="text-indigo-600" />
              <h3 className="font-semibold text-indigo-900">Executive Summary</h3>
            </div>
            <div className="p-6 text-slate-700 leading-relaxed whitespace-pre-wrap">
              {data.summary}
            </div>
          </div>
        </div>

        {/* Key Points Column */}
        <div className="lg:col-span-1">
          <div className="bg-indigo-900 rounded-xl shadow-sm border border-indigo-800 overflow-hidden text-white h-full">
            <div className="px-6 py-4 border-b border-indigo-800 bg-indigo-950/50">
              <h3 className="font-semibold text-indigo-100">Key Takeaways</h3>
            </div>
            <div className="p-6">
              <ul className="space-y-4">
                {data.keyPoints.map((point, index) => (
                  <li key={index} className="flex gap-3 text-indigo-100 text-sm leading-relaxed">
                    <CheckCircle2 size={16} className="text-indigo-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
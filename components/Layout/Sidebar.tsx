import React from 'react';
import { DocumentSummary } from '../../types';
import { Clock, Trash2, ChevronRight, File, FileText, Image as ImageIcon } from 'lucide-react';

interface SidebarProps {
  history: DocumentSummary[];
  onSelect: (item: DocumentSummary) => void;
  onClear: () => void;
  isOpen: boolean;
  selectedId?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ history, onSelect, onClear, isOpen, selectedId }) => {
  const getIcon = (mimeType: string) => {
    if (mimeType.includes('pdf')) return <FileText size={16} className="text-red-500" />;
    if (mimeType.includes('image')) return <ImageIcon size={16} className="text-blue-500" />;
    return <File size={16} className="text-slate-500" />;
  };

  return (
    <aside 
      className={`
        fixed inset-y-0 left-0 z-30 w-72 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out pt-20
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:h-[calc(100vh-4rem)]
      `}
    >
      <div className="h-full flex flex-col">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <div className="flex items-center gap-2 text-slate-800 font-semibold">
            <Clock size={18} />
            <h2>History</h2>
          </div>
          {history.length > 0 && (
            <button 
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-500 transition-colors px-2 py-1 rounded hover:bg-red-50"
              title="Clear all history"
            >
              <Trash2 size={12} />
              Clear
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {history.length === 0 ? (
            <div className="text-center text-slate-400 mt-10 text-sm">
              <p>No documents yet.</p>
              <p className="mt-1">Upload one to get started.</p>
            </div>
          ) : (
            history.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelect(item)}
                className={`
                  w-full text-left p-3 rounded-lg border transition-all duration-200 group
                  ${selectedId === item.id 
                    ? 'bg-indigo-50 border-indigo-200 shadow-sm' 
                    : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200'}
                `}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1">{getIcon(item.fileType)}</div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${selectedId === item.id ? 'text-indigo-900' : 'text-slate-700'}`}>
                      {item.fileName}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  {selectedId === item.id && <ChevronRight size={14} className="text-indigo-400 mt-1" />}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </aside>
  );
};
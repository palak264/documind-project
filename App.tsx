import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Layout/Navbar';
import { Sidebar } from './components/Layout/Sidebar';
import { FileUpload } from './components/Dashboard/FileUpload';
import { SummaryView } from './components/Dashboard/SummaryView';
import { Login } from './components/Auth/Login';
import { User, DocumentSummary, AnalysisRequest, AppState } from './types';
import { summarizeDocument } from './services/geminiService';
import { AlertCircle, X } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [state, setState] = useState<AppState>(AppState.AUTH);
  const [history, setHistory] = useState<DocumentSummary[]>([]);
  const [currentSummary, setCurrentSummary] = useState<DocumentSummary | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load persistence
  useEffect(() => {
    const savedUser = localStorage.getItem('documind_user');
    const savedHistory = localStorage.getItem('documind_history');
    
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setState(AppState.DASHBOARD);
    }
    
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
    setIsInitialized(true);
  }, []);

  // Save persistence
  useEffect(() => {
    if (isInitialized) {
      if (user) localStorage.setItem('documind_user', JSON.stringify(user));
      else localStorage.removeItem('documind_user');
    }
  }, [user, isInitialized]);

  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('documind_history', JSON.stringify(history));
    }
  }, [history, isInitialized]);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    setState(AppState.DASHBOARD);
  };

  const handleLogout = () => {
    setUser(null);
    setState(AppState.AUTH);
    setCurrentSummary(null);
    setError(null);
  };

  const handleAnalyze = async (request: AnalysisRequest) => {
    setIsLoading(true);
    setError(null);
    try {
      const summary = await summarizeDocument(
        request.base64,
        request.mimeType,
        request.fileName,
        request.customPrompt
      );
      
      setHistory(prev => [summary, ...prev]);
      setCurrentSummary(summary);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during analysis. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    // Direct clear without confirmation to ensure immediate feedback and avoid browser dialog issues
    setHistory([]);
    setCurrentSummary(null);
    setError(null);
    localStorage.removeItem('documind_history');
  };

  if (state === AppState.AUTH) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar 
        user={user} 
        onLogout={handleLogout} 
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
      />

      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar 
          history={history}
          isOpen={isSidebarOpen}
          onSelect={(item) => {
            setCurrentSummary(item);
            setError(null);
            if (window.innerWidth < 1024) setIsSidebarOpen(false);
          }}
          onClear={clearHistory}
          selectedId={currentSummary?.id}
        />
        
        {/* Overlay for mobile sidebar */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/20 z-20 lg:hidden backdrop-blur-sm"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {error && (
            <div className="max-w-2xl mx-auto mb-6 p-4 bg-red-50 text-red-700 rounded-lg border border-red-200 flex items-start gap-3 animate-in fade-in slide-in-from-top-2 shadow-sm">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <div className="flex-1 text-sm font-medium">{error}</div>
              <button 
                onClick={() => setError(null)} 
                className="text-red-400 hover:text-red-600 transition-colors"
                aria-label="Dismiss error"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {currentSummary ? (
            <SummaryView 
              data={currentSummary} 
              onBack={() => {
                setCurrentSummary(null);
                setError(null);
              }} 
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center">
              <FileUpload onAnalyze={handleAnalyze} isLoading={isLoading} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
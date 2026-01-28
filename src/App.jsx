
import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import Dashboard from './components/Dashboard';
import GradingConfig from './components/GradingConfig';
import { processData } from './utils/grading';
import { GraduationCap, Settings } from 'lucide-react';

function App() {
  const [processedData, setProcessedData] = useState(null);
  const [rawData, setRawData] = useState(null);
  const [gradingConfig, setGradingConfig] = useState({});
  const [showConfig, setShowConfig] = useState(false);

  const handleDataLoaded = (data) => {
    setRawData(data);
    const processed = processData(data, gradingConfig);
    setProcessedData(processed);
  };

  const handleConfigSave = (newConfig) => {
    setGradingConfig(newConfig);
    // Re-process if we have data
    if (rawData) {
      const processed = processData(rawData, newConfig);
      setProcessedData(processed);
    }
  };

  const handleReset = () => {
    setProcessedData(null);
    setRawData(null);
  };

  return (
    <div className="min-h-screen text-slate-800 font-sans selection:bg-primary/20">

      {/* Navbar */}
      <nav className="border-b border-white/10 bg-white/5 backdrop-blur-md sticky top-0 z-50">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
              <GraduationCap className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                KCSE G-Pro
              </h1>
              <span className="text-xs text-indigo-200 font-medium tracking-wider">Exam Grading System</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowConfig(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-indigo-100 text-sm font-medium transition-colors"
            >
              <Settings className="w-4 h-4" />
              Configure Grading
            </button>
            <div className="text-sm font-medium text-indigo-100/80 hidden md:block">
              v1.1 • 2023 Syllabus
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container py-12">
        {!processedData ? (
          <div className="animate-fade-in">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6 tracking-tight">
                Intelligent Exam Processing
              </h1>
              <p className="text-lg text-indigo-100 max-w-2xl mx-auto leading-relaxed">
                Seamlessly calculate KCSE 2023 grades. Upload spreadsheet with <strong>Grades OR Raw Marks</strong>.
                Customize grading thresholds for each subject.
              </p>
            </div>
            <FileUpload onDataLoaded={handleDataLoaded} />
          </div>
        ) : (
          <Dashboard data={processedData} onReset={handleReset} />
        )}
      </main>

      {showConfig && (
        <GradingConfig
          onSave={handleConfigSave}
          onClose={() => setShowConfig(false)}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-white/5 mt-auto bg-black/20 backdrop-blur-sm">
        <div className="container py-8 text-center text-indigo-200/60 text-sm">
          <p>© {new Date().getFullYear()} KCSE Grading Pro. Private & Secure Local Processing.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;

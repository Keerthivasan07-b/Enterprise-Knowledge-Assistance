import React, { useState, useEffect } from 'react';
import DocumentUploadPanel from './DocumentUploadPanel';
import ChatPanel from './ChatPanel';
import { Layers, AlertCircle, FileCheck, Wifi, WifiOff } from 'lucide-react';
import { checkBackendHealth, fetchIndexedDocuments } from '../api';

export default function MainWorkspace({ workspaceRef }) {
  const [documents, setDocuments] = useState([]);
  const [ragStats, setRagStats] = useState(null);
  const [isBackendConnected, setIsBackendConnected] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasProcessed, setHasProcessed] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Chat State
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Sync documents from backend RAG pipeline at startup & on updates
  const syncBackendData = async () => {
    try {
      const health = await checkBackendHealth();
      if (health && health.status === 'online') {
        setIsBackendConnected(true);
        setRagStats(health.stats);

        const docRes = await fetchIndexedDocuments();
        if (docRes && docRes.documents) {
          setDocuments(docRes.documents);
        }
      } else {
        setIsBackendConnected(false);
      }
    } catch (err) {
      console.warn("Backend connection sync failed:", err);
      setIsBackendConnected(false);
    }
  };

  useEffect(() => {
    syncBackendData();
  }, []);

  const handleLoadSampleDocs = () => {
    syncBackendData();
  };

  const handleTriggerError = () => {
    setErrorMessage('Failed to parse corrupt file structure. Please re-upload a valid document.');
  };

  return (
    <section ref={workspaceRef} className="py-12 md:py-16 bg-slate-50 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Title & Connection Indicator Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
              <Layers className="w-4 h-4" />
              <span>Connected Workspace Console</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Multi-Document Intelligence Interface
            </h2>
          </div>

          {/* Backend Connection Badge & Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center space-x-1.5 border ${
              isBackendConnected 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}>
              {isBackendConnected ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                  <span>RAG Engine Connected</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-600" />
                  <span>Connecting RAG Model...</span>
                </>
              )}
            </div>

            <button
              onClick={handleLoadSampleDocs}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-300 text-xs font-semibold text-slate-700 hover:text-blue-600 shadow-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <FileCheck className="w-3.5 h-3.5 text-blue-500" />
              <span>Sync RAG Sources</span>
            </button>

            <button
              onClick={handleTriggerError}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-rose-300 text-xs font-semibold text-slate-700 hover:text-rose-600 shadow-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
              <span>Test Error State</span>
            </button>
          </div>
        </div>

        {/* Main Two-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Left Column: Document Upload Panel */}
          <div className="lg:col-span-5 flex flex-col">
            <DocumentUploadPanel
              documents={documents}
              setDocuments={setDocuments}
              isUploading={isUploading}
              setIsUploading={setIsUploading}
              uploadProgress={uploadProgress}
              setUploadProgress={setUploadProgress}
              isProcessing={isProcessing}
              setIsProcessing={setIsProcessing}
              hasProcessed={hasProcessed}
              setHasProcessed={setHasProcessed}
              errorMessage={errorMessage}
              setErrorMessage={setErrorMessage}
              refreshBackendDocs={syncBackendData}
            />
          </div>

          {/* Right Column: AI Chat Interface */}
          <div className="lg:col-span-7 flex flex-col">
            <ChatPanel
              messages={messages}
              setMessages={setMessages}
              inputValue={inputValue}
              setInputValue={setInputValue}
              isGenerating={isGenerating}
              setIsGenerating={setIsGenerating}
              hasDocuments={documents.length > 0}
              documentCount={documents.length}
              ragStats={ragStats}
            />
          </div>

        </div>

      </div>
    </section>
  );
}

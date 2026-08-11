import React, { useState, useEffect } from 'react';
import NotebookHeader from './components/NotebookHeader';
import SourcesPanel from './components/SourcesPanel';
import NotebookChat from './components/NotebookChat';
import SourceInspectorDrawer from './components/SourceInspectorDrawer';
import UploadModal from './components/UploadModal';
import { checkBackendHealth, fetchIndexedDocuments } from './api';

export default function App() {
  const [documents, setDocuments] = useState([]);
  const [ragStats, setRagStats] = useState(null);
  const [isBackendConnected, setIsBackendConnected] = useState(false);

  // App UI & Responsive Drawer State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);

  // Retrieval & Context State
  const [retrievedSources, setRetrievedSources] = useState([]);
  const [activeChunk, setActiveChunk] = useState(null);
  const [lastQuery, setLastQuery] = useState('');

  // Chat State
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Synchronize backend documents and health status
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
      console.warn("Backend sync check failed:", err);
      setIsBackendConnected(false);
    }
  };

  useEffect(() => {
    syncBackendData();
  }, []);

  const handleSelectCitation = (citation) => {
    setActiveChunk(citation.filename || citation.document_name || citation.doc_name);
  };

  const handleQuickPrompt = (promptText) => {
    setInputValue(promptText);
  };

  return (
    <div className="h-screen max-h-screen w-screen overflow-hidden flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Bar Header */}
      <NotebookHeader
        sourceCount={documents.length}
        isBackendConnected={isBackendConnected}
        isDrawerOpen={isDrawerOpen}
        setIsDrawerOpen={setIsDrawerOpen}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        ragStats={ragStats}
      />

      {/* Main Desktop & Responsive Workspace */}
      <div className="flex-1 flex h-[calc(100vh-3.5rem)] overflow-hidden relative">
        {/* Left Sources Sidebar (Desktop + Mobile Drawer Overlay) */}
        <div className={`
          fixed md:relative inset-y-0 left-0 z-40 md:z-auto transition-transform duration-200 ease-in-out md:translate-x-0 h-full
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <SourcesPanel
            documents={documents}
            setDocuments={setDocuments}
            onOpenUploadModal={() => {
              setIsSidebarOpen(false);
              setIsUploadModalOpen(true);
            }}
            onRefreshDocs={syncBackendData}
            onQuickPrompt={(prompt) => {
              setIsSidebarOpen(false);
              handleQuickPrompt(prompt);
            }}
            selectedDoc={selectedDoc}
            setSelectedDoc={setSelectedDoc}
          />
        </div>

        {/* Mobile Backdrop for Left Sidebar */}
        {isSidebarOpen && (
          <div 
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden fixed inset-0 bg-slate-900/30 z-30"
          />
        )}

        {/* Center Grounded Workspace */}
        <NotebookChat
          messages={messages}
          setMessages={setMessages}
          inputValue={inputValue}
          setInputValue={setInputValue}
          isGenerating={isGenerating}
          setIsGenerating={(val) => {
            setIsGenerating(val);
            if (val) setLastQuery(inputValue);
          }}
          hasDocuments={documents.length > 0}
          documentCount={documents.length}
          onOpenUploadModal={() => setIsUploadModalOpen(true)}
          onSelectCitation={handleSelectCitation}
          setRetrievedSources={setRetrievedSources}
          onOpenDrawer={() => setIsDrawerOpen(true)}
        />

        {/* Right Source Inspector Drawer (Slide-in / Panel) */}
        <SourceInspectorDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          retrievedSources={retrievedSources}
          ragStats={ragStats}
          activeChunk={activeChunk}
          lastQuery={lastQuery}
        />
      </div>

      {/* Document Ingestion & Upload Modal */}
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUploadSuccess={() => syncBackendData()}
      />
    </div>
  );
}

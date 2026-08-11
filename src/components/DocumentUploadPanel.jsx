import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, Trash2, CheckCircle2, AlertCircle, Loader2, Cpu, FilePlus, RefreshCw } from 'lucide-react';
import { uploadDocumentFiles, deleteRAGDocument, processRAGDocuments, clearRAGStore } from '../api';

export default function DocumentUploadPanel({
  documents,
  setDocuments,
  isUploading,
  setIsUploading,
  uploadProgress,
  setUploadProgress,
  isProcessing,
  setIsProcessing,
  hasProcessed,
  setHasProcessed,
  errorMessage,
  setErrorMessage,
  refreshBackendDocs
}) {
  const fileInputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Handle Drag Events
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      processFiles(files);
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      processFiles(files);
    }
  };

  const processFiles = async (files) => {
    setErrorMessage('');

    setIsUploading(true);
    setUploadProgress(20);

    const interval = setInterval(() => {
      setUploadProgress((prev) => (prev >= 85 ? 90 : prev + 15));
    }, 150);

    try {
      // Call live RAG backend endpoint
      const result = await uploadDocumentFiles(files);
      clearInterval(interval);
      setUploadProgress(100);

      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
        if (refreshBackendDocs) refreshBackendDocs();
      }, 300);

    } catch (err) {
      clearInterval(interval);
      setIsUploading(false);
      setUploadProgress(0);
      setErrorMessage(err.message || 'Failed to upload document to RAG engine');
    }
  };

  const handleDeleteDocument = async (name) => {
    try {
      await deleteRAGDocument(name);
      setDocuments((prev) => prev.filter((doc) => doc.name !== name));
      if (documents.length <= 1) {
        setHasProcessed(false);
      }
      if (refreshBackendDocs) refreshBackendDocs();
    } catch (err) {
      setDocuments((prev) => prev.filter((doc) => doc.name !== name));
    }
  };

  const handleClearAll = async () => {
    try {
      await clearRAGStore();
      setDocuments([]);
      setHasProcessed(false);
    } catch (err) {
      setDocuments([]);
    }
  };

  const handleProcessDocuments = async () => {
    if (documents.length === 0) return;
    setIsProcessing(true);

    try {
      await processRAGDocuments();
      setDocuments((prev) =>
        prev.map((doc) => ({ ...doc, status: 'Ready' }))
      );
      setIsProcessing(false);
      setHasProcessed(true);
      if (refreshBackendDocs) refreshBackendDocs();
    } catch (err) {
      setIsProcessing(false);
      setErrorMessage('Failed to index vector embeddings');
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 md:p-6 flex flex-col h-full space-y-6">
      
      {/* Panel Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
            <UploadCloud className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Document Upload</h2>
            <p className="text-xs text-slate-500">Manage vector knowledge base sources</p>
          </div>
        </div>
        <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-blue-200">
          {documents.length} {documents.length === 1 ? 'Doc' : 'Docs'}
        </span>
      </div>

      {/* Error Alert Message */}
      {errorMessage && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs font-medium flex items-center justify-between animate-fadeIn">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button 
            onClick={() => setErrorMessage('')}
            className="text-rose-500 hover:text-rose-800 text-xs underline font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Drag and Drop Upload Box */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center space-y-3 ${
          isDragOver
            ? 'border-blue-500 bg-blue-50/80 scale-[1.01]'
            : 'border-slate-300 hover:border-blue-400 bg-slate-50/50 hover:bg-blue-50/30'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.txt,.md,.csv,.docx"
          className="hidden"
          onChange={handleFileSelect}
        />

        <div className="w-12 h-12 rounded-full bg-blue-100/70 text-blue-600 flex items-center justify-center shadow-xs">
          <FilePlus className="w-6 h-6" />
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-800">
            Drag & drop files here, or <span className="text-blue-600 underline">browse</span>
          </p>
          <p className="text-xs text-slate-400 mt-1">Supports PDF, TXT, MD, CSV, DOCX files</p>
        </div>

        <button
          type="button"
          className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-blue-600 shadow-xs transition-colors"
        >
          Select Files
        </button>
      </div>

      {/* Uploading Progress Bar */}
      {isUploading && (
        <div className="bg-blue-50/80 border border-blue-200/80 rounded-xl p-4 space-y-2 animate-fadeIn">
          <div className="flex items-center justify-between text-xs font-semibold text-blue-800">
            <span className="flex items-center space-x-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
              <span>Ingesting into RAG engine...</span>
            </span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="h-2 w-full bg-blue-200/70 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-200"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Uploaded PDF Document List */}
      <div className="flex-1 flex flex-col min-h-[220px]">
        <div className="flex items-center justify-between pb-2">
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Indexed Knowledge Sources</span>
          {documents.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-[11px] text-slate-400 hover:text-rose-600 font-medium transition-colors"
            >
              Clear All
            </button>
          )}
        </div>

        {documents.length === 0 ? (
          /* Empty State */
          <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-50/60 rounded-xl border border-slate-200/60 text-center">
            <FileText className="w-10 h-10 text-slate-300 mb-2 stroke-[1.5]" />
            <p className="text-sm font-semibold text-slate-600">No Documents Indexed</p>
            <p className="text-xs text-slate-400 max-w-xs mt-1">
              Upload your PDF/text files above to populate the vector store.
            </p>
          </div>
        ) : (
          /* Document List */
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2.5 max-h-[300px] pr-1">
            {documents.map((doc, idx) => (
              <div
                key={doc.id || idx}
                className="group flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/70 transition-all duration-150"
              >
                <div className="flex items-center space-x-3 min-w-0 pr-2">
                  <div className="p-2 rounded-lg bg-blue-100 text-blue-600 border border-blue-200/60 flex-shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{doc.name}</p>
                    <div className="flex items-center space-x-2 text-[10px] text-slate-400 mt-0.5">
                      <span>{doc.size || 'Vector Indexed'}</span>
                      <span>•</span>
                      <span>{doc.uploadedAt || 'Ready'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 flex-shrink-0">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-1 bg-emerald-100 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Indexed</span>
                  </span>

                  <button
                    onClick={() => handleDeleteDocument(doc.name)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Delete document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Process Documents Button */}
      <div className="pt-2">
        <button
          onClick={handleProcessDocuments}
          disabled={documents.length === 0 || isProcessing}
          className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm shadow-md flex items-center justify-center space-x-2.5 transition-all duration-200 ${
            documents.length === 0
              ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none'
              : isProcessing
              ? 'bg-blue-500 text-white cursor-wait'
              : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/25 active:scale-98 cursor-pointer'
          }`}
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>Embedding & Vectorizing Documents...</span>
            </>
          ) : (
            <>
              <Cpu className="w-4 h-4 text-white" />
              <span>Re-index Vector Store ({documents.length})</span>
            </>
          )}
        </button>
      </div>

    </div>
  );
}

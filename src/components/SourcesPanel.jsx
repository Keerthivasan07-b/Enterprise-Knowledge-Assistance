import React, { useState } from 'react';
import { Plus, FileText, Trash2, RefreshCw, Sparkles, Search, FileCode, FileSpreadsheet, File, CheckCircle2 } from 'lucide-react';
import { deleteRAGDocument } from '../api';

export default function SourcesPanel({ 
  documents = [], 
  setDocuments, 
  onOpenUploadModal, 
  onRefreshDocs,
  onQuickPrompt,
  selectedDoc,
  setSelectedDoc
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const getFileIcon = (filename = '') => {
    const ext = filename.split('.').pop().toLowerCase();
    if (ext === 'pdf') return <FileText className="w-4 h-4 text-red-500 shrink-0" />;
    if (ext === 'csv') return <FileSpreadsheet className="w-4 h-4 text-emerald-500 shrink-0" />;
    if (ext === 'md' || ext === 'txt') return <FileCode className="w-4 h-4 text-blue-600 shrink-0" />;
    return <File className="w-4 h-4 text-slate-400 shrink-0" />;
  };

  const handleDelete = async (e, filename) => {
    e.stopPropagation();
    if (confirm(`Remove "${filename}" from vector index?`)) {
      try {
        await deleteRAGDocument(filename);
        if (selectedDoc === filename) setSelectedDoc && setSelectedDoc(null);
        onRefreshDocs();
      } catch (err) {
        alert("Failed to delete document: " + err.message);
      }
    }
  };

  const filteredDocs = documents.filter((doc) =>
    (doc.name || doc.id || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <aside className="w-full md:w-80 lg:w-84 bg-slate-50 border-r border-slate-200/80 flex flex-col h-full shrink-0 select-none overflow-hidden">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-slate-200/80 bg-white flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <span>Sources</span>
          </h2>
          <p className="text-[11px] text-slate-500 font-medium">
            {documents.length} {documents.length === 1 ? 'indexed document' : 'indexed documents'}
          </p>
        </div>

        <button 
          onClick={onRefreshDocs}
          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition-colors"
          title="Refresh source list"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Add Sources Action Button */}
      <div className="p-3 border-b border-slate-200/60 bg-white">
        <button
          onClick={onOpenUploadModal}
          className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-xs font-semibold shadow-xs flex items-center justify-center space-x-2 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Sources</span>
        </button>
      </div>

      {/* Search Input Box */}
      <div className="px-3 pt-3 pb-1">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sources..."
            className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all"
          />
        </div>
      </div>

      {/* Sources Document List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5 custom-scrollbar">
        {filteredDocs.length === 0 ? (
          <div className="py-10 px-4 text-center border border-dashed border-slate-200 rounded-xl bg-white/60">
            <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-700">
              {searchQuery ? 'No matching documents' : 'No sources added yet'}
            </p>
            <p className="text-[11px] text-slate-400 mt-1 mb-3">
              {searchQuery ? 'Try a different search term' : 'Upload PDF, TXT, MD, CSV files to index content'}
            </p>
            {!searchQuery && (
              <button
                onClick={onOpenUploadModal}
                className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold transition-colors cursor-pointer"
              >
                + Add Sources
              </button>
            )}
          </div>
        ) : (
          filteredDocs.map((doc, idx) => {
            const isSelected = selectedDoc === (doc.name || doc.id);
            return (
              <div
                key={doc.id || idx}
                onClick={() => setSelectedDoc && setSelectedDoc(doc.name || doc.id)}
                className={`p-2.5 rounded-xl transition-all cursor-pointer group flex items-start space-x-2.5 border ${
                  isSelected
                    ? 'bg-blue-50 border-blue-300 border-l-4 border-l-blue-600 shadow-2xs'
                    : 'bg-white hover:bg-slate-100/70 border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {getFileIcon(doc.name)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-medium text-slate-800 truncate pr-1" title={doc.name}>
                      {doc.name}
                    </h4>
                    <button
                      onClick={(e) => handleDelete(e, doc.name)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-600 rounded transition-all cursor-pointer shrink-0"
                      title="Delete document"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center space-x-2 text-[10px] text-slate-400 mt-1">
                    <span>{doc.size || 'Loaded'}</span>
                    <span>•</span>
                    <span className="text-emerald-700 font-medium flex items-center space-x-0.5">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 inline" />
                      <span>Indexed</span>
                    </span>
                    {doc.chunks_count && (
                      <>
                        <span>•</span>
                        <span>{doc.chunks_count} chunks</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Studio Guide Starter Cards */}
      <div className="p-3 bg-white border-t border-slate-200/80 space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
            <Sparkles className="w-3 h-3 text-blue-600" />
            <span>Studio Guide</span>
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => onQuickPrompt("Summarize all uploaded sources into key bullet points.")}
            className="p-2 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 text-left text-[11px] font-medium text-slate-700 hover:text-blue-700 transition-colors cursor-pointer"
          >
            📝 Briefing Doc
          </button>
          <button
            onClick={() => onQuickPrompt("What are the key takeaways and main concepts from these documents?")}
            className="p-2 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 text-left text-[11px] font-medium text-slate-700 hover:text-blue-700 transition-colors cursor-pointer"
          >
            💡 Key Takeaways
          </button>
          <button
            onClick={() => onQuickPrompt("Create a study guide with questions and answers based on the context.")}
            className="p-2 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 text-left text-[11px] font-medium text-slate-700 hover:text-blue-700 transition-colors cursor-pointer"
          >
            📚 Study Guide
          </button>
          <button
            onClick={() => onQuickPrompt("Explain how Retrieval-Augmented Generation (RAG) works in simple terms.")}
            className="p-2 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 text-left text-[11px] font-medium text-slate-700 hover:text-blue-700 transition-colors cursor-pointer"
          >
            🧠 RAG Guide
          </button>
        </div>
      </div>
    </aside>
  );
}

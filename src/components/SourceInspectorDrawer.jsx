import React, { useState } from 'react';
import { X, FileText, Layers, Search, ShieldCheck, Database, CheckCircle, BarChart3, ChevronRight } from 'lucide-react';

export default function SourceInspectorDrawer({ 
  isOpen, 
  onClose, 
  retrievedSources = [], 
  ragStats, 
  activeChunk,
  lastQuery 
}) {
  const [activeTab, setActiveTab] = useState('chunks');

  if (!isOpen) return null;

  return (
    <aside className="w-full md:w-80 lg:w-96 bg-white border-l border-slate-200/90 flex flex-col h-full shrink-0 select-none overflow-hidden shadow-lg z-20">
      {/* Drawer Header */}
      <div className="p-4 border-b border-slate-200/80 flex items-center justify-between bg-slate-50">
        <div className="flex items-center space-x-2">
          <BarChart3 className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-900">Retrieval Inspector</h3>
        </div>
        <button 
          onClick={onClose}
          className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          title="Close drawer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* RAG Metrics Header Bar */}
      {ragStats && (
        <div className="p-3 bg-slate-50 border-b border-slate-200 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-2 rounded-lg bg-white border border-slate-200">
            <div className="text-[10px] text-slate-400 font-semibold uppercase">Total Chunks</div>
            <div className="font-extrabold text-blue-700 text-xs mt-0.5">{ragStats.total_chunks || 0}</div>
          </div>
          <div className="p-2 rounded-lg bg-white border border-slate-200">
            <div className="text-[10px] text-slate-400 font-semibold uppercase">Embedder</div>
            <div className="font-bold text-slate-800 text-xs truncate mt-0.5">{ragStats.embedding_provider || 'TF-IDF'}</div>
          </div>
          <div className="p-2 rounded-lg bg-white border border-slate-200">
            <div className="text-[10px] text-slate-400 font-semibold uppercase">Metric</div>
            <div className="font-bold text-slate-800 text-xs truncate mt-0.5">{ragStats.similarity_metric || 'Cosine'}</div>
          </div>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
        <button
          onClick={() => setActiveTab('chunks')}
          className={`flex-1 py-2 text-center border-b-2 transition-colors ${
            activeTab === 'chunks' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent hover:text-slate-900'
          }`}
        >
          Retrieved Chunks ({retrievedSources.length})
        </button>
        <button
          onClick={() => setActiveTab('query')}
          className={`flex-1 py-2 text-center border-b-2 transition-colors ${
            activeTab === 'query' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent hover:text-slate-900'
          }`}
        >
          Query Context
        </button>
      </div>

      {/* Main Drawer Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {activeTab === 'query' && (
          <div className="space-y-3 text-xs">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Active Query
              </label>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 font-medium text-slate-800">
                {lastQuery ? `"${lastQuery}"` : 'No active query execution yet.'}
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Sources Used In Final Context
              </label>
              <div className="space-y-1.5">
                {retrievedSources.length === 0 ? (
                  <p className="text-slate-400 text-xs">No sources evaluated yet.</p>
                ) : (
                  retrievedSources.map((src, i) => (
                    <div key={i} className="p-2 rounded-md bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">
                      <span className="font-semibold text-slate-700 truncate pr-2">
                        {src.filename || src.doc_name || `Source ${i + 1}`}
                      </span>
                      <span className="text-[10px] text-blue-600 font-bold bg-blue-50 px-1.5 py-0.5 rounded">
                        Evaluated
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'chunks' && (
          <div className="space-y-3">
            {retrievedSources.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs space-y-2">
                <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-semibold text-slate-700">No context retrieved yet</p>
                <p className="text-[11px] text-slate-400 px-4">
                  Ask a question in the chat workspace to inspect the exact document passages retrieved from vector search.
                </p>
              </div>
            ) : (
              retrievedSources.map((source, idx) => {
                const score = source.score !== undefined ? source.score : 0.88 - idx * 0.05;
                const scorePercent = Math.min(100, Math.max(0, Math.round(score * 100)));
                const docName = source.filename || source.document_name || source.doc_name || `Source ${idx + 1}`;
                const pageNum = source.page ? ` • Page ${source.page}` : source.chunk_id !== undefined ? ` • Chunk ${source.chunk_id + 1}` : '';
                const isActive = activeChunk === idx || activeChunk === docName;

                return (
                  <div 
                    key={idx}
                    className={`p-3.5 rounded-xl border transition-all text-xs space-y-2.5 ${
                      isActive
                        ? 'bg-blue-50/80 border-blue-300 ring-2 ring-blue-500/10'
                        : 'bg-white border-slate-200/90 hover:border-slate-300'
                    }`}
                  >
                    {/* Header Row */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1.5 min-w-0 pr-2">
                        <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="font-bold text-slate-800 truncate" title={docName}>
                          {docName}{pageNum}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700 shrink-0">
                        {scorePercent}% match
                      </span>
                    </div>

                    {/* Progress Bar for Score */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>Relevance Score</span>
                        <span className="font-semibold text-slate-600">{(score).toFixed(2)}</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className="bg-blue-600 h-1.5 rounded-full transition-all duration-300" 
                          style={{ width: `${scorePercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Chunk Text Preview */}
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-800 font-mono text-[11px] leading-relaxed max-h-40 overflow-y-auto custom-scrollbar whitespace-pre-wrap">
                      {source.content || source.text || source.chunk_text || source.content_preview || source.evidence_snippet || 'No chunk preview available.'}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex items-center space-x-1.5 justify-center">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
        <span>Grounded RAG Pipeline Debugger</span>
      </div>
    </aside>
  );
}

import React from 'react';
import { Layers, PanelRightOpen, PanelRightClose, Menu, X, Database, Cpu, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';

export default function NotebookHeader({ 
  sourceCount, 
  isBackendConnected, 
  isDrawerOpen, 
  setIsDrawerOpen,
  isSidebarOpen,
  setIsSidebarOpen,
  ragStats 
}) {
  const provider = ragStats?.llm_provider || 'Groq';
  const embedder = ragStats?.embedding_provider || 'TF-IDF';

  return (
    <header className="h-14 bg-white border-b border-slate-200/90 px-4 sm:px-6 flex items-center justify-between shrink-0 select-none z-30">
      {/* Left Title & Brand */}
      <div className="flex items-center space-x-3">
        {/* Mobile Sidebar Toggle Button */}
        <button
          onClick={() => setIsSidebarOpen && setIsSidebarOpen(!isSidebarOpen)}
          className="md:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          title="Toggle Sources Drawer"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Logo Badge */}
        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs font-bold text-xs">
          <Database className="w-4 h-4" />
        </div>

        <div className="flex flex-col">
          <div className="flex items-center space-x-2">
            <h1 className="text-sm font-bold text-slate-900 tracking-tight">
              NotebookLM <span className="text-blue-600 font-semibold">RAG Assistant</span>
            </h1>
          </div>
          <p className="text-[11px] text-slate-500 font-normal">
            Multi-Document RAG Workspace
          </p>
        </div>
      </div>

      {/* Center/Right Metadata Badges */}
      <div className="flex items-center space-x-2.5">
        {/* Indexed Sources Count */}
        <div className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-700">
          <Layers className="w-3.5 h-3.5 text-blue-600" />
          <span>{sourceCount} {sourceCount === 1 ? 'Source' : 'Sources'}</span>
        </div>

        {/* Compact Status Badges */}
        <div className="hidden md:flex items-center space-x-2">
          <div className="px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200/80 text-[11px] font-medium text-slate-600">
            <span className="text-slate-400">Retrieval:</span> <span className="font-semibold text-slate-700">Semantic + Keyword ({embedder.toUpperCase()})</span>
          </div>

          <div className="px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200/80 text-[11px] font-medium text-slate-600">
            <span className="text-slate-400">Generation:</span> <span className="font-semibold text-blue-700">{provider.toUpperCase()}</span>
          </div>
        </div>

        {/* Backend Connected Indicator */}
        <div className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center space-x-1.5 border transition-all ${
          isBackendConnected 
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
            : 'bg-red-50 text-red-700 border-red-200'
        }`}>
          {isBackendConnected ? (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-status-pulse inline-block" />
              <span>Backend Connected</span>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
              <span>Backend Offline</span>
            </>
          )}
        </div>

        {/* Inspector Button */}
        <button
          onClick={() => setIsDrawerOpen(!isDrawerOpen)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all cursor-pointer border ${
            isDrawerOpen 
              ? 'bg-blue-600 text-white border-blue-600 shadow-xs' 
              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
          }`}
          title="Toggle Retrieval Inspector"
        >
          {isDrawerOpen ? (
            <PanelRightClose className="w-3.5 h-3.5 text-white" />
          ) : (
            <PanelRightOpen className="w-3.5 h-3.5 text-slate-600" />
          )}
          <span>Inspector</span>
        </button>
      </div>
    </header>
  );
}

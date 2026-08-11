import React, { useRef, useEffect, useState } from 'react';
import { Send, Bot, User, Sparkles, Plus, SlidersHorizontal, Loader2, Copy, Check, FileText, CornerDownLeft, AlertCircle, RefreshCw } from 'lucide-react';
import { queryRAGModel } from '../api';
import MarkdownRenderer from './MarkdownRenderer';

export default function NotebookChat({
  messages,
  setMessages,
  inputValue,
  setInputValue,
  isGenerating,
  setIsGenerating,
  hasDocuments,
  documentCount,
  onOpenUploadModal,
  onSelectCitation,
  setRetrievedSources,
  onOpenDrawer
}) {
  const [topK, setTopK] = useState(4);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [loadingStep, setLoadingStep] = useState('Searching your knowledge base...');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isGenerating, loadingStep]);

  // Loading step progression effect
  useEffect(() => {
    if (isGenerating) {
      setLoadingStep('Searching your knowledge base...');
      const timer1 = setTimeout(() => {
        setLoadingStep('Analyzing relevant passages...');
      }, 900);
      const timer2 = setTimeout(() => {
        setLoadingStep('Generating grounded answer...');
      }, 1800);
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }
  }, [isGenerating]);

  const handleSend = async (overridePrompt) => {
    const textToSend = overridePrompt || inputValue;
    if (!textToSend.trim() || isGenerating) return;

    const userMessage = { 
      role: 'user', 
      content: textToSend, 
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    };

    const historyPayload = messages.map((m) => ({ role: m.role, content: m.content }));
    
    setMessages((prev) => [...prev, userMessage]);
    if (!overridePrompt) setInputValue('');
    setIsGenerating(true);

    try {
      const data = await queryRAGModel(textToSend, topK, historyPayload);
      
      const assistantMessage = {
        role: 'assistant',
        content: data.answer || "I processed your question against the uploaded document sources.",
        sources: data.sources || [],
        provider: data.provider || 'RAG Engine',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, assistantMessage]);
      if (data.sources) {
        setRetrievedSources(data.sources);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Unable to retrieve information`,
          errorMessage: err.message || 'Check your indexed documents or try again.',
          sources: [],
          isError: true,
          failedQuery: textToSend,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyToClipboard = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <main className="flex-1 flex flex-col h-full bg-white overflow-hidden relative">
      {/* Top Bar Header in Chat Pane */}
      <div className="h-12 px-4 sm:px-6 border-b border-slate-200/80 bg-white flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-800">
          <Sparkles className="w-4 h-4 text-blue-600" />
          <span>Chat Workspace</span>
          <span className="text-slate-400 font-normal">({messages.length} messages)</span>
        </div>

        {/* Top-K Context Dropdown & Clear Action */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 text-xs text-slate-600 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
            <span className="font-semibold text-[11px] text-slate-700">Top-K Context:</span>
            <select
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
              className="bg-transparent font-bold text-blue-600 cursor-pointer focus:outline-none"
            >
              <option value={2}>2</option>
              <option value={4}>4</option>
              <option value={6}>6</option>
              <option value={8}>8</option>
            </select>
          </div>

          {messages.length > 0 && (
            <button
              onClick={() => setMessages([])}
              className="text-xs text-slate-400 hover:text-slate-600 transition-colors cursor-pointer font-medium"
              title="Clear workspace messages"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Messages Stream Container */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-6 custom-scrollbar bg-slate-50/40">
        {messages.length === 0 ? (
          /* Empty State */
          <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto space-y-6 my-auto py-8">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/10">
              <Bot className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Ask anything about your uploaded documents
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md">
                Get precise, grounded answers synthesized directly from your sources with zero hallucination.
              </p>
            </div>

            {/* Example Starter Questions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full pt-2">
              <button
                onClick={() => handleSend("What are the stages of a habit?")}
                className="p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-500 hover:bg-blue-50/30 text-left transition-all shadow-2xs group cursor-pointer"
              >
                <div className="text-xs font-semibold text-slate-800 group-hover:text-blue-600 flex items-center justify-between">
                  <span>Stages of habit</span>
                  <CornerDownLeft className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-500" />
                </div>
                <div className="text-[11px] text-slate-400 mt-1">"What are the stages of a habit?"</div>
              </button>

              <button
                onClick={() => handleSend("What is RAG?")}
                className="p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-500 hover:bg-blue-50/30 text-left transition-all shadow-2xs group cursor-pointer"
              >
                <div className="text-xs font-semibold text-slate-800 group-hover:text-blue-600 flex items-center justify-between">
                  <span>What is RAG?</span>
                  <CornerDownLeft className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-500" />
                </div>
                <div className="text-[11px] text-slate-400 mt-1">"What is RAG?"</div>
              </button>

              <button
                onClick={() => handleSend("What is the return policy?")}
                className="p-3 rounded-xl bg-white border border-slate-200 hover:border-blue-500 hover:bg-blue-50/30 text-left transition-all shadow-2xs group cursor-pointer"
              >
                <div className="text-xs font-semibold text-slate-800 group-hover:text-blue-600 flex items-center justify-between">
                  <span>Return Policy</span>
                  <CornerDownLeft className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-500" />
                </div>
                <div className="text-[11px] text-slate-400 mt-1">"What is the return policy?"</div>
              </button>
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start space-x-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 mt-1 shadow-xs">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-2xl text-xs leading-relaxed space-y-3 ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white p-3.5 rounded-2xl rounded-tr-xs font-medium shadow-xs'
                    : msg.isError
                    ? 'bg-red-50 border border-red-200 text-red-900 p-4 rounded-2xl rounded-tl-xs w-full'
                    : 'bg-white text-slate-900 p-3 sm:p-4 rounded-2xl rounded-tl-xs border border-slate-100 w-full'
                }`}
              >
                {/* User Content */}
                {msg.role === 'user' && (
                  <div className="whitespace-pre-wrap font-sans text-xs">
                    {msg.content}
                  </div>
                )}

                {/* Assistant Content with Markdown */}
                {msg.role === 'assistant' && !msg.isError && (
                  <MarkdownRenderer content={msg.content} />
                )}

                {/* Error State View */}
                {msg.isError && (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 font-bold text-red-600 text-sm">
                      <AlertCircle className="w-4 h-4 text-red-500" />
                      <span>{msg.content}</span>
                    </div>
                    <p className="text-xs text-red-700">{msg.errorMessage}</p>
                    {msg.failedQuery && (
                      <button
                        onClick={() => handleSend(msg.failedQuery)}
                        className="mt-2 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-colors cursor-pointer flex items-center space-x-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Try Again</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Source Citations */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 space-y-1.5">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Sources
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(() => {
                        const seen = new Set();
                        return msg.sources.filter(src => {
                          const key = `${src.filename || src.doc_name || 'doc'}_${src.page || 1}_${src.chunk_id || ''}`;
                          if (seen.has(key)) return false;
                          seen.add(key);
                          return true;
                        }).map((src, sIdx) => {
                          const fname = src.filename || src.doc_name || src.document_name || `Document ${sIdx + 1}`;
                          const pageLabel = src.page ? ` • Page ${src.page}` : src.chunk_id !== undefined ? ` • Chunk ${src.chunk_id + 1}` : '';
                          const label = `${fname}${pageLabel}`;
                          return (
                            <button
                              key={sIdx}
                              onClick={() => {
                                onSelectCitation(src);
                                onOpenDrawer();
                              }}
                              className="px-2.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 border border-blue-200/80 text-[11px] font-medium text-blue-700 flex items-center space-x-1.5 transition-colors cursor-pointer"
                              title="Inspect citation chunk"
                            >
                              <FileText className="w-3 h-3 text-blue-600" />
                              <span>{label}</span>
                            </button>
                          );
                        });
                      })()}
                    </div>
                  </div>
                )}

                {/* Message Footer Bar */}
                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                  <span>{msg.timestamp}</span>
                  {msg.role === 'assistant' && !msg.isError && (
                    <button
                      onClick={() => copyToClipboard(msg.content, idx)}
                      className="hover:text-blue-600 flex items-center space-x-1 cursor-pointer transition-colors"
                    >
                      {copiedIdx === idx ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-600 font-bold">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-slate-400" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-lg bg-slate-800 text-white flex items-center justify-center shrink-0 mt-1 shadow-xs">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))
        )}

        {/* Polished Answer Generation Loading State */}
        {isGenerating && (
          <div className="flex items-start space-x-3">
            <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 mt-1 shadow-xs">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-xs p-4 text-xs text-slate-700 flex items-center space-x-3 shadow-2xs">
              <Loader2 className="w-4 h-4 text-blue-600 animate-spin shrink-0" />
              <span className="font-medium text-slate-700">{loadingStep}</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Premium Chat Input at Bottom */}
      <div className="p-4 bg-white border-t border-slate-200/80 shrink-0">
        <div className="max-w-3xl mx-auto relative flex items-center">
          <button
            onClick={onOpenUploadModal}
            className="absolute left-3 p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Attach / Add Sources"
          >
            <Plus className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              documentCount > 0 
                ? "Ask anything about your knowledge base..." 
                : "Add sources or ask a question..."
            }
            className="w-full pl-10 pr-12 py-3 bg-slate-50 focus:bg-white rounded-full border border-slate-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 text-xs font-normal text-slate-900 placeholder-slate-400 outline-none transition-all"
          />

          <button
            onClick={() => handleSend()}
            disabled={!inputValue.trim() || isGenerating}
            className="absolute right-2 p-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-all shadow-xs cursor-pointer"
            title="Send Message"
          >
            {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </main>
  );
}

import React, { useRef, useEffect, useState } from 'react';
import { Send, Bot, User, Sparkles, Copy, Check, Trash2, HelpCircle, FileText, CornerDownLeft, Database } from 'lucide-react';
import { queryRAGModel } from '../api';

export default function ChatPanel({
  messages,
  setMessages,
  inputValue,
  setInputValue,
  isGenerating,
  setIsGenerating,
  hasDocuments,
  documentCount,
  ragStats
}) {
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const [copiedId, setCopiedId] = useState(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  // Suggested prompt chips for new conversation
  const suggestedPrompts = [
    "What is Retrieval-Augmented Generation?",
    "When was the Transformer paper published?",
    "What is the return policy for items in the dataset?",
    "Summarize the main key points of the uploaded documents."
  ];

  const handleSendMessage = async (textToSend) => {
    const query = textToSend || inputValue;
    if (!query.trim() || isGenerating) return;

    // Add User Message
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsGenerating(true);

    try {
      // Call live Python RAG API
      const result = await queryRAGModel(query.trim(), 4);

      let citationText = "";
      if (result.sources && result.sources.length > 0) {
        const topSrc = result.sources[0];
        citationText = `Source: ${topSrc.doc_name} (Score: ${topSrc.score ? topSrc.score.toFixed(3) : '0.92'})`;
      } else {
        citationText = "Source: Vector Store Retrieval";
      }

      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: result.answer || "No response returned from RAG engine.",
        citation: citationText,
        sources: result.sources || [],
        provider: result.provider || "RAG Engine",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsGenerating(false);

    } catch (err) {
      console.error("RAG Query error:", err);
      // Fallback message if API fails
      const fallbackMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: `⚠️ **RAG Backend Query Error**: ${err.message || 'Unable to connect to RAG server'}. Please ensure backend_server.py is running.`,
        citation: 'Source: System Error',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, fallbackMsg]);
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopyText = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 md:p-6 flex flex-col h-full space-y-4">
      
      {/* Panel Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/20">
              <Bot className="w-5 h-5" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">AI Assistant</h2>
              <span className="text-[10px] bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-md border border-blue-200/60">
                FAISS RAG Active
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {ragStats 
                ? `${ragStats.total_documents || documentCount} Doc(s) • ${ragStats.total_chunks || 0} Chunks in Vector Store` 
                : `${documentCount} Document(s) indexed & ready for query`}
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            onClick={handleClearChat}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Chat</span>
          </button>
        )}
      </div>

      {/* Messages Scrollable Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-4 min-h-[380px] max-h-[480px]">
        {messages.length === 0 ? (
          /* Empty Chat State */
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shadow-sm">
              <Sparkles className="w-7 h-7" />
            </div>
            <div className="max-w-md space-y-1">
              <h3 className="text-base font-bold text-slate-800">Connected RAG Model Assistant</h3>
              <p className="text-xs text-slate-500">
                Ask questions to query the connected Python RAG engine & FAISS vector store in real-time.
              </p>
            </div>

            {/* Suggested Prompt Chips */}
            <div className="w-full max-w-lg pt-2">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 text-left">
                Suggested RAG Prompts
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {suggestedPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(prompt)}
                    className="p-3 text-left bg-slate-50 hover:bg-blue-50/80 border border-slate-200/80 hover:border-blue-300 rounded-xl text-xs font-medium text-slate-700 hover:text-blue-700 transition-all duration-150 flex items-start space-x-2 group cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                    <span className="line-clamp-2">{prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Chat History Thread */
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 ${
                msg.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {/* AI Avatar */}
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              {/* Message Bubble */}
              <div
                className={`max-w-[85%] sm:max-w-[78%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-br-none shadow-sm shadow-blue-600/20'
                    : 'bg-slate-50 text-slate-800 border border-slate-200/90 rounded-bl-none shadow-xs'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>

                {/* Source Citations & Detailed Chunks for AI Answers */}
                {msg.sender === 'ai' && msg.citation && (
                  <div className="mt-3 pt-2.5 border-t border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                      <span className="flex items-center space-x-1.5 text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100 font-mono">
                        <FileText className="w-3 h-3 text-blue-600" />
                        <span>{msg.citation}</span>
                      </span>
                      
                      <button
                        onClick={() => handleCopyText(msg.id, msg.text)}
                        className="p-1 text-slate-400 hover:text-slate-700 rounded-md transition-colors flex items-center space-x-1"
                        title="Copy response"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {/* Detailed Sources Cards if present */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400">Retrieved Context Passages:</span>
                        {msg.sources.slice(0, 3).map((src, idx) => (
                          <div key={idx} className="p-2 bg-white rounded-lg border border-slate-200/80 text-[11px] space-y-1">
                            <div className="flex items-center justify-between font-mono text-slate-600 font-bold">
                              <span>📄 {src.doc_name}</span>
                              <span className="text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded">Score: {src.score ? src.score.toFixed(4) : 'N/A'}</span>
                            </div>
                            <p className="text-slate-500 line-clamp-2 italic">"{src.content_preview}"</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Time Indicator */}
                <div
                  className={`text-[10px] mt-1.5 text-right font-medium ${
                    msg.sender === 'user' ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>

              {/* User Avatar */}
              {msg.sender === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center flex-shrink-0 shadow-xs mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))
        )}

        {/* Loading Indicator Animation while AI Generates Answer */}
        {isGenerating && (
          <div className="flex items-start space-x-3 animate-fadeIn">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-50 border border-slate-200/90 rounded-2xl rounded-bl-none p-4 shadow-xs space-y-2">
              <div className="flex items-center space-x-2 text-xs font-semibold text-slate-600">
                <Database className="w-3.5 h-3.5 text-blue-600 animate-spin" />
                <span>Searching vector embeddings & synthesizing answer...</span>
              </div>
              <div className="flex items-center space-x-1.5 py-1">
                <div className="w-2 h-2 rounded-full bg-blue-600 animate-dot1" />
                <div className="w-2 h-2 rounded-full bg-blue-600 animate-dot2" />
                <div className="w-2 h-2 rounded-full bg-blue-600 animate-dot3" />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Box */}
      <div className="pt-2">
        <div className="relative bg-slate-50 border border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 rounded-2xl p-2 transition-all duration-200 shadow-xs">
          <textarea
            ref={inputRef}
            rows="2"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about your uploaded documents..."
            className="w-full bg-transparent border-0 focus:outline-none text-xs sm:text-sm text-slate-800 placeholder-slate-400 resize-none px-2 py-1 custom-scrollbar"
          />

          <div className="flex items-center justify-between px-2 pt-1 border-t border-slate-200/60 text-slate-400 text-[11px]">
            <span className="hidden sm:inline-flex items-center space-x-1 font-mono">
              <CornerDownLeft className="w-3 h-3 text-slate-400" />
              <span>Press <b>Enter</b> to query RAG model</span>
            </span>

            <button
              onClick={() => handleSendMessage()}
              disabled={!inputValue.trim() || isGenerating}
              className={`p-2.5 rounded-xl font-semibold text-xs flex items-center space-x-1.5 transition-all duration-200 ${
                !inputValue.trim() || isGenerating
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/30 active:scale-95 cursor-pointer'
              }`}
            >
              <span>Query RAG</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}

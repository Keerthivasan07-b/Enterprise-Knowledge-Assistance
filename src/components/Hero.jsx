import React from 'react';
import { UploadCloud, MessageSquareText, FileText, Bot, Search, Database, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

export default function Hero({ onUploadClick, onAskClick }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/60 via-white to-slate-50 pt-12 pb-20 md:pt-20 md:pb-28 border-b border-slate-100">
      
      {/* Background Subtle Accent Grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f015_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f015_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Hero Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Pill Tag */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 border border-blue-200 text-blue-700 text-xs font-semibold tracking-wide shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Next-Gen RAG Multi-Document Analytics</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Enterprise <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 bg-clip-text text-transparent">
                Knowledge Assistant
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-slate-600 font-normal leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Upload multiple PDF documents and ask questions in natural language. The AI analyzes all uploaded documents and provides accurate, context-aware answers instantly.
            </p>

            {/* Two CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={onUploadClick}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base shadow-lg shadow-blue-600/30 hover:shadow-xl hover:shadow-blue-600/40 flex items-center justify-center space-x-3 transition-all duration-200 group active:scale-98 cursor-pointer"
              >
                <UploadCloud className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span>Upload PDFs</span>
                <ArrowRight className="w-4 h-4 opacity-70 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onAskClick}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white hover:bg-slate-50 text-blue-600 border-2 border-blue-600 font-bold text-base shadow-sm hover:shadow-md flex items-center justify-center space-x-3 transition-all duration-200 active:scale-98 cursor-pointer"
              >
                <MessageSquareText className="w-5 h-5" />
                <span>Ask Questions</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="pt-6 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-slate-500 text-xs font-semibold border-t border-slate-200/60 mt-8">
              <div className="flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>100% Private & Encrypted</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Bot className="w-4 h-4 text-blue-500" />
                <span>Advanced Neural RAG</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Database className="w-4 h-4 text-indigo-500" />
                <span>Instant Vector Indexing</span>
              </div>
            </div>

          </div>

          {/* Right Modern Vector / Graphic Illustration */}
          <div className="lg:col-span-5 relative flex justify-center">
            
            {/* Glowing Backdrop */}
            <div className="absolute -inset-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-3xl blur-2xl opacity-20 animate-pulse-subtle pointer-events-none" />

            {/* Illustration Card Container */}
            <div className="relative w-full max-w-md bg-white/90 backdrop-blur-xl border border-slate-200/90 rounded-2xl shadow-2xl p-6 space-y-5 animate-float-slow">
              
              {/* Graphic Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                </div>
                <div className="flex items-center space-x-1.5 text-xs text-slate-400 font-mono">
                  <Database className="w-3.5 h-3.5 text-blue-500" />
                  <span>Knowledge Base v2.4</span>
                </div>
              </div>

              {/* Graphic Visual Core: PDFs + AI + Search + Vector DB */}
              <div className="relative bg-slate-900 rounded-xl p-5 text-white overflow-hidden space-y-4">
                
                {/* PDF Stack Graphic */}
                <div className="flex items-center justify-between bg-slate-800/90 border border-slate-700/80 p-3 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-red-500/20 text-red-400 rounded-lg">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-200">Q3_Financial_Report.pdf</div>
                      <div className="text-[10px] text-slate-400">1.8 MB • Indexed</div>
                    </div>
                  </div>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-md font-mono">
                    Ready
                  </span>
                </div>

                {/* AI Neural Vector Scanning */}
                <div className="relative py-2 px-3 bg-blue-950/60 rounded-lg border border-blue-800/50 space-y-2">
                  <div className="flex items-center justify-between text-xs text-blue-300 font-medium">
                    <div className="flex items-center space-x-1.5">
                      <Bot className="w-4 h-4 text-blue-400 animate-spin-slow" />
                      <span>Semantic Embedding Match</span>
                    </div>
                    <span className="text-[10px] text-blue-400 font-mono">99.4% Confidence</span>
                  </div>

                  <div className="h-1.5 w-full bg-blue-900/80 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-400 w-4/5 rounded-full animate-pulse" />
                  </div>
                </div>

                {/* Document Search Lens Output Preview */}
                <div className="bg-slate-800/90 border border-slate-700/80 p-3 rounded-lg space-y-1.5">
                  <div className="flex items-center space-x-2 text-xs text-amber-300 font-medium">
                    <Search className="w-3.5 h-3.5" />
                    <span>Exact Source Citation</span>
                  </div>
                  <p className="text-[11px] text-slate-300 italic line-clamp-2">
                    "Quarterly revenue grew by 24% YoY driven by enterprise AI document processing capabilities..."
                  </p>
                </div>

              </div>

              {/* Graphic Stats Footer */}
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <div className="text-xs font-bold text-slate-900">10k+</div>
                  <div className="text-[10px] text-slate-500">Pages Analyzed</div>
                </div>
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <div className="text-xs font-bold text-blue-600">&lt; 0.5s</div>
                  <div className="text-[10px] text-slate-500">Query Latency</div>
                </div>
                <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <div className="text-xs font-bold text-emerald-600">100%</div>
                  <div className="text-[10px] text-slate-500">Hallucination-free</div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

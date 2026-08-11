import React from 'react';
import { Files, Bot, Search, Zap, Database, ShieldCheck, Sparkles } from 'lucide-react';

export default function FeaturesSection() {
  const features = [
    {
      icon: Files,
      title: 'Multiple PDF Analysis',
      description: 'Upload and process multiple PDF files simultaneously. The system builds a unified, cross-document vector index.',
      color: 'from-blue-500 to-indigo-600',
      badge: 'Multi-Doc'
    },
    {
      icon: Bot,
      title: 'AI-powered Answers',
      description: 'Generates concise, human-like answers grounded strictly in your source documents without hallucination.',
      color: 'from-indigo-500 to-purple-600',
      badge: 'Neural RAG'
    },
    {
      icon: Search,
      title: 'Intelligent Document Search',
      description: 'Finds semantic context across thousands of pages instantly with precise page and section citation references.',
      color: 'from-sky-500 to-blue-600',
      badge: 'Vector Match'
    },
    {
      icon: Zap,
      title: 'Fast Response Time',
      description: 'Sub-second response retrieval powered by high-speed embedding indexing and cached similarity matching.',
      color: 'from-amber-500 to-orange-600',
      badge: '< 500ms'
    },
    {
      icon: Database,
      title: 'Centralized Knowledge Base',
      description: 'Store, organize, and manage your entire enterprise document library in a single secure neural vector repository.',
      color: 'from-emerald-500 to-teal-600',
      badge: 'Unified'
    },
    {
      icon: ShieldCheck,
      title: 'Secure Document Processing',
      description: 'Enterprise-grade AES-256 encryption at rest and in transit with strict zero data retention compliance policies.',
      color: 'from-rose-500 to-pink-600',
      badge: 'SOC-2 Ready'
    }
  ];

  return (
    <section id="features-section" className="py-20 bg-white border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider border border-blue-100">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Enterprise Features</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Designed for Modern Enterprise Intelligence
          </h2>
          <p className="text-base sm:text-lg text-slate-600">
            Everything you need to turn static PDF documents into an interactive, instant knowledge base.
          </p>
        </div>

        {/* 6 Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="group relative bg-slate-50/70 hover:bg-white rounded-2xl p-7 border border-slate-200/80 hover:border-blue-300 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                {/* Hover Top Accent Glow */}
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <div>
                  {/* Icon & Badge Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${feature.color} text-white flex items-center justify-center shadow-md shadow-blue-500/10 group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-white border border-slate-200 px-2.5 py-1 rounded-full group-hover:border-blue-200 group-hover:text-blue-600 transition-colors">
                      {feature.badge}
                    </span>
                  </div>

                  {/* Card Content */}
                  <h3 className="text-xl font-bold text-slate-900 mb-2.5 group-hover:text-blue-600 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                {/* Subtle Indicator */}
                <div className="pt-6 mt-6 border-t border-slate-200/60 flex items-center justify-between text-xs font-semibold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Learn capabilities</span>
                  <span>→</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

import React from 'react';
import { UploadCloud, Cpu, MessageSquareText, CheckCircle2, ArrowRight } from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      step: '01',
      title: 'Upload PDFs',
      description: 'Drag and drop one or multiple PDF documents into the secure upload interface.',
      icon: UploadCloud,
      color: 'bg-blue-600'
    },
    {
      step: '02',
      title: 'Process Documents',
      description: 'Click Process Documents to split, embed, and store document chunks in the vector store.',
      icon: Cpu,
      color: 'bg-indigo-600'
    },
    {
      step: '03',
      title: 'Ask Questions',
      description: 'Type any query or request summaries in natural language into the AI chat interface.',
      icon: MessageSquareText,
      color: 'bg-blue-600'
    },
    {
      step: '04',
      title: 'Receive Accurate Answers',
      description: 'Get instant, context-aware answers complete with exact source file citations.',
      icon: CheckCircle2,
      color: 'bg-emerald-600'
    }
  ];

  return (
    <section id="how-it-works-section" className="py-20 bg-slate-900 text-white relative overflow-hidden">
      
      {/* Background Decorative Gradient Orbs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-blue-950 border border-blue-800 text-blue-400 text-xs font-bold uppercase tracking-wider">
            <span>Workflow Engine</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            How It Works
          </h2>
          <p className="text-base sm:text-lg text-slate-400">
            Four simple steps from raw PDF documents to instant intelligent answers.
          </p>
        </div>

        {/* 4-Step Horizontal Timeline Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          
          {/* Timeline Connector Line (Desktop) */}
          <div className="hidden lg:block absolute top-1/3 left-12 right-12 h-0.5 bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 -z-0" />

          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="relative bg-slate-800/80 backdrop-blur-md border border-slate-700/80 rounded-2xl p-6 hover:bg-slate-800 transition-all duration-300 group flex flex-col justify-between"
              >
                <div>
                  {/* Step Number & Icon Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className={`w-12 h-12 rounded-xl ${item.color} text-white flex items-center justify-center font-bold shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-2xl font-mono font-extrabold text-slate-600 group-hover:text-blue-400 transition-colors">
                      {item.step}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Arrow for steps except last */}
                {idx < steps.length - 1 && (
                  <div className="hidden lg:flex justify-end pt-4">
                    <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

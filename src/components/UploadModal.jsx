import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileText, X, AlertCircle, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import { uploadDocumentFiles } from '../api';

export default function UploadModal({ isOpen, onClose, onUploadSuccess }) {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [indexingStep, setIndexingStep] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArr = Array.from(e.target.files);
      setSelectedFiles((prev) => [...prev, ...filesArr]);
      setErrorMessage('');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const filesArr = Array.from(e.dataTransfer.files);
      setSelectedFiles((prev) => [...prev, ...filesArr]);
      setErrorMessage('');
    }
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (selectedFiles.length === 0) {
      setErrorMessage('Please select at least one document file.');
      return;
    }

    setIsUploading(true);
    setErrorMessage('');
    setIndexingStep('Uploading...');

    const stepTimers = [];
    stepTimers.push(setTimeout(() => setIndexingStep('Extracting text...'), 400));
    stepTimers.push(setTimeout(() => setIndexingStep('Creating chunks...'), 800));
    stepTimers.push(setTimeout(() => setIndexingStep('Generating embeddings...'), 1200));
    stepTimers.push(setTimeout(() => setIndexingStep('Indexing...'), 1600));

    try {
      const result = await uploadDocumentFiles(selectedFiles);
      setIndexingStep('Indexed ✓');
      setTimeout(() => {
        setSelectedFiles([]);
        setIsUploading(false);
        setIndexingStep('');
        onUploadSuccess(result);
        onClose();
      }, 500);
    } catch (err) {
      stepTimers.forEach(t => clearTimeout(t));
      setIsUploading(false);
      setIndexingStep('');
      setErrorMessage(err.message || 'Indexing failed: Unable to extract readable text from this document.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div 
        className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Add Sources to Workspace</h3>
              <p className="text-xs text-slate-500">Upload PDF, TXT, MD, CSV, or DOCX files</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            disabled={isUploading}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs space-y-2">
              <div className="flex items-start space-x-2 font-semibold">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>Indexing Failed</span>
              </div>
              <p className="text-red-700 pl-6">{errorMessage}</p>
              <div className="pt-1 pl-6">
                <button
                  onClick={handleSubmit}
                  className="px-3 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-colors flex items-center space-x-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Retry</span>
                </button>
              </div>
            </div>
          )}

          {/* Drag & Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-150 flex flex-col items-center justify-center ${
              isDragOver 
                ? 'border-blue-600 bg-blue-50/60' 
                : 'border-slate-200 hover:border-blue-500 hover:bg-slate-50/80'
            }`}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileSelect} 
              multiple 
              accept=".pdf,.txt,.md,.csv,.docx" 
              className="hidden" 
            />
            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-2">
              <FileText className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-slate-800">
              Click to select or drag and drop files here
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Supports PDF, TXT, Markdown, CSV, DOCX
            </p>
          </div>

          {/* Selected File List */}
          {selectedFiles.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Selected Files ({selectedFiles.length})
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto custom-scrollbar">
                {selectedFiles.map((file, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <div className="flex items-center space-x-2 truncate pr-2">
                      <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                      <span className="font-medium text-slate-800 truncate">{file.name}</span>
                      <span className="text-[10px] text-slate-400">({(file.size / 1024).toFixed(1)} KB)</span>
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
                      disabled={isUploading}
                      className="text-slate-400 hover:text-red-600 p-1 rounded transition-colors disabled:opacity-40"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end space-x-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
          <button
            onClick={onClose}
            disabled={isUploading}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-200/60 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isUploading || selectedFiles.length === 0}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center space-x-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{indexingStep || 'Indexing...'}</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Index Documents</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

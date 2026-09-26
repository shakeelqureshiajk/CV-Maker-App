import React, { useState } from 'react';
import { GenerationResult } from '../types';
import {
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Copy,
  Check,
  FileText,
  Loader2,
  HardDrive,
  ImageIcon,
} from 'lucide-react';

interface GenerationModalProps {
  isOpen: boolean;
  onClose: () => void;
  statusStep: 'idle' | 'uploading_image' | 'generating_doc' | 'success' | 'error';
  result: GenerationResult | null;
  errorMessage: string | null;
  onRetry: () => void;
}

export const GenerationModal: React.FC<GenerationModalProps> = ({
  isOpen,
  onClose,
  statusStep,
  result,
  errorMessage,
  onRetry,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyLink = () => {
    if (result?.docUrl) {
      navigator.clipboard.writeText(result.docUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const isWorking = statusStep === 'uploading_image' || statusStep === 'generating_doc';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-200">
        {/* Working State */}
        {isWorking && (
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Generating your Google Doc CV
            </h3>

            <div className="space-y-3 mt-6 text-left max-w-sm mx-auto">
              <div className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                    statusStep === 'uploading_image'
                      ? 'bg-blue-600 text-white animate-spin'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  {statusStep === 'uploading_image' ? (
                    <Loader2 className="w-3.5 h-3.5" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                </div>
                <span className="text-xs font-medium text-slate-700">
                  Uploading Profile Picture to Temporary Storage
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                    statusStep === 'generating_doc'
                      ? 'bg-blue-600 text-white animate-spin'
                      : statusStep === 'uploading_image'
                      ? 'bg-slate-200 text-slate-500'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  {statusStep === 'generating_doc' ? (
                    <Loader2 className="w-3.5 h-3.5" />
                  ) : (
                    <FileText className="w-3.5 h-3.5" />
                  )}
                </div>
                <span className="text-xs font-medium text-slate-700">
                  Executing Google Docs API Engine (Formatting & Bullets)
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 mt-6">
              Applying fonts, styles, headers, and bullet formatting in Google Drive...
            </p>
          </div>
        )}

        {/* Success State */}
        {statusStep === 'success' && result?.success && (
          <div className="text-center py-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-bold text-slate-900 mb-1">
              Google Doc Generated!
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              Your professional CV has been formatted and saved into your Google Drive.
            </p>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 mb-6 text-left">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="text-sm font-semibold text-slate-800 truncate">
                    {result.title}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {result.layoutUsed && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                      {result.layoutUsed}
                    </span>
                  )}
                  {result.templateUsed && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                      {result.templateUsed}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-200/80">
                <span className="flex items-center gap-1">
                  <HardDrive className="w-3.5 h-3.5 text-slate-400" />
                  Saved in Google Drive
                </span>
                <span className="flex items-center gap-1 text-emerald-600 font-medium">
                  <ImageIcon className="w-3.5 h-3.5" />
                  Profile photo attached
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={result.docUrl}
                target="_blank"
                rel="noopener noreferrer"
                id="open-in-google-docs-btn"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer"
              >
                <span>Open in Google Docs</span>
                <ExternalLink className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={handleCopyLink}
                id="copy-doc-link-btn"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
              </button>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex justify-center">
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
              >
                Done / Back to Form
              </button>
            </div>
          </div>
        )}

        {/* Error State */}
        {statusStep === 'error' && (
          <div className="text-center py-4">
            <div className="w-14 h-14 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8" />
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Generation Encountered an Issue
            </h3>
            <p className="text-xs text-slate-600 bg-red-50 p-3 rounded-lg border border-red-200 mb-6 text-left break-words">
              {errorMessage || 'An error occurred while creating the Google Doc. Please ensure your Google account has permissions enabled.'}
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onRetry}
                className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
              >
                Retry
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

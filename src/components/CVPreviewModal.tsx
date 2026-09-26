import React, { useState } from 'react';
import {
  CVFormData,
  DocumentTemplateId,
  LayoutFormatId,
  PageCountMode,
  ProfilePictureShape,
  ProfilePictureSize,
} from '../types';
import { DOCUMENT_TEMPLATES, getTemplateConfig } from '../data/templates';
import { LAYOUT_FORMATS, getLayoutConfig } from '../data/layouts';
import {
  X,
  ExternalLink,
  FileText,
  Check,
  Sparkles,
  Columns2,
  Files,
  SlidersHorizontal,
  ChevronDown,
  ArrowDownCircle,
} from 'lucide-react';
import { PreviewLayoutRenderer } from './preview/PreviewLayoutRenderer';
import { partitionCVContent } from '../utils/pagination';

interface CVPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  cvData: CVFormData;
  selectedTemplateId: DocumentTemplateId;
  onSelectTemplate: (id: DocumentTemplateId) => void;
  selectedLayoutId: LayoutFormatId;
  onSelectLayout: (id: LayoutFormatId) => void;
  pageCountMode?: PageCountMode;
  onSelectPageCountMode?: (mode: PageCountMode) => void;
  onGenerate: () => void;
}

export const CVPreviewModal: React.FC<CVPreviewModalProps> = ({
  isOpen,
  onClose,
  cvData,
  selectedTemplateId,
  onSelectTemplate,
  selectedLayoutId,
  onSelectLayout,
  pageCountMode: externalPageMode,
  onSelectPageCountMode,
  onGenerate,
}) => {
  if (!isOpen) return null;

  const [internalPageMode, setInternalPageMode] = useState<PageCountMode>(
    externalPageMode || cvData.pageCountMode || 'auto'
  );
  const [activePageTab, setActivePageTab] = useState<'all' | '1' | '2'>('all');

  const currentMode = externalPageMode || internalPageMode;
  const currentTemplate = getTemplateConfig(selectedTemplateId);
  const currentLayout = getLayoutConfig(selectedLayoutId);

  const currentShape: ProfilePictureShape = cvData.personalInfo.profileImageShape || 'circle';
  const currentSize: ProfilePictureSize = cvData.personalInfo.profileImageSize || 'medium';

  const handleModeChange = (mode: PageCountMode) => {
    setInternalPageMode(mode);
    if (onSelectPageCountMode) {
      onSelectPageCountMode(mode);
    }
    // If switching to 1-page, reset to page 1 tab
    if (mode === '1-page') {
      setActivePageTab('1');
    }
  };

  const { personalInfo, experiences, education, skills } = cvData;

  // Intelligent content fit & partition:
  // Core directive: ONLY add new page when the content is not fitting on current page!
  const partition = partitionCVContent(cvData, selectedLayoutId, currentMode);
  const isMultiPageActive = partition.isMultiPage;
  const {
    page1Exp,
    page2Exp,
    page1Edu,
    page2Edu,
    page1Skills,
    page2Skills,
    fitsOnSinglePage,
    fillPercentage,
    overflowReason,
  } = partition;

  const totalPages = isMultiPageActive ? 2 : 1;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[96vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
        {/* Top Control Bar */}
        <div className="px-6 py-3 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Google Doc Live Preview
                </h3>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-100/70 text-blue-700">
                  {currentLayout.name}
                </span>
                <span className="text-[10.5px] font-medium px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 capitalize">
                  Photo: {currentShape} • {currentSize}
                </span>
                <span
                  className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1.5 ${
                    isMultiPageActive
                      ? 'bg-purple-100 text-purple-700 border border-purple-200'
                      : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                  }`}
                  title={
                    isMultiPageActive
                      ? overflowReason || `Content exceeds 1 page (${fillPercentage}%)`
                      : `Content fits on 1 page (${fillPercentage}% capacity)`
                  }
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isMultiPageActive ? 'bg-purple-500' : 'bg-emerald-500'
                    }`}
                  />
                  {isMultiPageActive ? `2 Pages (${fillPercentage}% volume)` : `1 Page (${fillPercentage}% volume)`}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block mt-0.5">
                Style: <strong className="text-slate-800">{currentTemplate.name}</strong> • Font:{' '}
                {currentTemplate.primaryFont}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => {
                onClose();
                onGenerate();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all cursor-pointer shadow-xs hover:shadow-sm"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Export to Google Docs</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toolbar: Layout Formats & Page Mode & Themes */}
        <div className="px-6 py-2.5 bg-slate-100/95 border-b border-slate-200 flex flex-col gap-2.5 text-xs shrink-0">
          {/* Row 1: Layout Formats Selector (7 Formats) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="text-slate-500 font-semibold shrink-0 flex items-center gap-1 text-[11px] mr-1">
              <Columns2 className="w-3.5 h-3.5 text-indigo-600" /> Format:
            </span>
            {LAYOUT_FORMATS.map((layout) => {
              const active = layout.id === selectedLayoutId;
              return (
                <button
                  key={layout.id}
                  type="button"
                  onClick={() => onSelectLayout(layout.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white shadow-2xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900 bg-white/80 hover:bg-white border border-slate-200/80'
                  }`}
                >
                  <span className="text-[11px]">{layout.name.replace('Canva ', '')}</span>
                  {active && <Check className="w-3 h-3 text-white" />}
                </button>
              );
            })}
          </div>

          {/* Row 2: Page Length & View Tabs & Design Theme */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1 border-t border-slate-200/60">
            {/* Pagination Mode & View Switcher */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* Length Mode Toggle */}
              <div className="inline-flex items-center bg-white p-0.5 rounded-lg border border-slate-200/90 shadow-2xs">
                <span className="text-[10.5px] font-semibold text-slate-500 px-2 py-0.5">Mode:</span>
                <button
                  type="button"
                  onClick={() => handleModeChange('auto')}
                  title="Only adds a second page if content exceeds the current page"
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all cursor-pointer ${
                    currentMode === 'auto'
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Auto (Smart Fit)
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('1-page')}
                  title="Keep strictly on a single page"
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all cursor-pointer ${
                    currentMode === '1-page'
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  1-Page Resume
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('2-page')}
                  title="2-Page extended format"
                  className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all cursor-pointer ${
                    currentMode === '2-page'
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  2-Page Extended
                </button>
              </div>

              {/* Multi-Page View Tab (Stacked / Page 1 / Page 2) */}
              {isMultiPageActive && (
                <div className="inline-flex items-center bg-white p-0.5 rounded-lg border border-purple-200 shadow-2xs">
                  <span className="text-[10.5px] font-semibold text-purple-700 px-2 py-0.5 flex items-center gap-1">
                    <Files className="w-3 h-3" /> View:
                  </span>
                  <button
                    type="button"
                    onClick={() => setActivePageTab('all')}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all cursor-pointer ${
                      activePageTab === 'all'
                        ? 'bg-purple-600 text-white font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All Pages Stacked
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePageTab('1')}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all cursor-pointer ${
                      activePageTab === '1'
                        ? 'bg-purple-600 text-white font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Page 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePageTab('2')}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all cursor-pointer ${
                      activePageTab === '2'
                        ? 'bg-purple-600 text-white font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Page 2
                  </button>
                </div>
              )}
            </div>

            {/* Design Themes */}
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <span className="text-slate-500 font-semibold shrink-0 flex items-center gap-1 text-[11px]">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" /> Style:
              </span>
              {DOCUMENT_TEMPLATES.map((tmpl) => {
                const active = tmpl.id === selectedTemplateId;
                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => onSelectTemplate(tmpl.id)}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium transition-all whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-2xs border border-slate-300 ring-1 ring-blue-500/20'
                        : 'text-slate-600 hover:text-slate-900 bg-white/60 hover:bg-white'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: tmpl.accentColorHex }}
                    />
                    <span className="text-[11px] font-semibold">{tmpl.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Paper Sheet View Container */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 bg-slate-200/70 flex flex-col items-center gap-8">
          {/* If Single Page Mode or Page 1 View */}
          {(!isMultiPageActive || activePageTab === 'all' || activePageTab === '1') && (
            <div
              className="bg-white w-full max-w-3xl min-h-[920px] rounded-lg shadow-xl border border-slate-200/90 transition-all duration-150 overflow-hidden flex flex-col relative"
              style={{
                fontFamily: currentTemplate.fontFamilyCSS,
                color: currentTemplate.bodyColorHex,
              }}
            >
              {isMultiPageActive && (
                <div className="absolute top-2 right-3 z-10 text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200 shadow-2xs">
                  Page 1 of {totalPages}
                </div>
              )}

              <PreviewLayoutRenderer
                layoutId={selectedLayoutId}
                template={currentTemplate}
                personalInfo={personalInfo}
                experiences={isMultiPageActive ? page1Exp : experiences}
                education={isMultiPageActive ? page1Edu : education}
                skills={isMultiPageActive ? page1Skills : skills}
                isPage2={false}
                pageNumber={1}
                totalPages={totalPages}
              />
            </div>
          )}

          {/* Visual Page Break Indicator (Visible in All Pages Stacked View) */}
          {isMultiPageActive && activePageTab === 'all' && (
            <div className="w-full max-w-3xl flex items-center justify-center gap-3 py-1 text-slate-400">
              <div className="h-px bg-slate-300 flex-1 border-dashed border-t" />
              <div className="flex items-center gap-1.5 px-3 py-1 bg-white rounded-full border border-slate-300 text-[11px] font-semibold text-slate-600 shadow-xs">
                <ArrowDownCircle className="w-3.5 h-3.5 text-indigo-600" />
                <span>Page Break • Sheet 2 Continuation</span>
              </div>
              <div className="h-px bg-slate-300 flex-1 border-dashed border-t" />
            </div>
          )}

          {/* If Multi-Page Mode and Viewing All or Page 2 */}
          {isMultiPageActive && (activePageTab === 'all' || activePageTab === '2') && (
            <div
              className="bg-white w-full max-w-3xl min-h-[920px] rounded-lg shadow-xl border border-slate-200/90 transition-all duration-150 overflow-hidden flex flex-col relative"
              style={{
                fontFamily: currentTemplate.fontFamilyCSS,
                color: currentTemplate.bodyColorHex,
              }}
            >
              <div className="absolute top-2 right-3 z-10 text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200 shadow-2xs">
                Page 2 of {totalPages}
              </div>

              <PreviewLayoutRenderer
                layoutId={selectedLayoutId}
                template={currentTemplate}
                personalInfo={personalInfo}
                experiences={page2Exp}
                education={page2Edu}
                skills={page2Skills}
                isPage2={true}
                pageNumber={2}
                totalPages={totalPages}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

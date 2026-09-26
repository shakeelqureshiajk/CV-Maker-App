import React from 'react';
import {
  Columns2,
  Eye,
  CheckCircle2,
  Sparkles,
  FileText,
  Files,
  SlidersHorizontal,
} from 'lucide-react';
import { LayoutFormatId, PageCountMode } from '../types';
import { LAYOUT_FORMATS } from '../data/layouts';

interface LayoutSelectorProps {
  selectedLayoutId: LayoutFormatId;
  onSelectLayout: (id: LayoutFormatId) => void;
  pageCountMode?: PageCountMode;
  onSelectPageCountMode?: (mode: PageCountMode) => void;
  onPreviewRequested?: () => void;
}

export const LayoutSelector: React.FC<LayoutSelectorProps> = ({
  selectedLayoutId,
  onSelectLayout,
  pageCountMode = 'auto',
  onSelectPageCountMode,
  onPreviewRequested,
}) => {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700">
              <Columns2 className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 tracking-tight">
              CV Layout Formats & Multi-Page
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
              <Sparkles className="w-3 h-3" /> 7 Canva & Modern Styles
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            Choose from modern 2-column sidebar formats, right sidebars, executive grids, modular cards, or classic ATS linear layouts. All formats support 1 or 2 pages.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {onPreviewRequested && (
            <button
              type="button"
              onClick={onPreviewRequested}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100 px-3.5 py-2 rounded-xl transition-all border border-indigo-200/60 shadow-2xs cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              Live Preview & Pages
            </button>
          )}
        </div>
      </div>

      {/* Multi-page preference toggle */}
      {onSelectPageCountMode && (
        <div className="mt-4 p-3 bg-slate-50/90 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <SlidersHorizontal className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="font-semibold text-slate-900">Page Length & Pagination:</span>
            <span className="text-slate-500 text-[11.5px] hidden md:inline">
              Only adds a second page when content exceeds the current page.
            </span>
          </div>

          <div className="inline-flex items-center bg-white p-0.5 rounded-lg border border-slate-200/90 shadow-2xs shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => onSelectPageCountMode('auto')}
              title="Only add new page when content is not fitting on current page"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                pageCountMode === 'auto'
                  ? 'bg-indigo-600 text-white shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Auto (Fit to Content)
            </button>
            <button
              type="button"
              onClick={() => onSelectPageCountMode('1-page')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                pageCountMode === '1-page'
                  ? 'bg-indigo-600 text-white shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <FileText className="w-3 h-3" />
              1-Page Resume
            </button>
            <button
              type="button"
              onClick={() => onSelectPageCountMode('2-page')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                pageCountMode === '2-page'
                  ? 'bg-indigo-600 text-white shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Files className="w-3 h-3" />
              2-Page Extended CV
            </button>
          </div>
        </div>
      )}

      {/* Grid of Layout Formats (7 Formats) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 mt-5">
        {LAYOUT_FORMATS.map((layout) => {
          const isSelected = selectedLayoutId === layout.id;

          return (
            <div
              key={layout.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectLayout(layout.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectLayout(layout.id);
                }
              }}
              className={`relative flex flex-col p-4 rounded-xl border text-left cursor-pointer transition-all duration-200 group ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50/20 ring-2 ring-indigo-500/20 shadow-sm'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
              }`}
            >
              {/* Badge & Active Check */}
              <div className="flex items-center justify-between mb-3">
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                    isSelected
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200'
                  }`}
                >
                  {layout.badge}
                </span>

                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/60">
                    1-2 Pages
                  </span>
                  {isSelected && (
                    <CheckCircle2 className="w-4 h-4 text-indigo-600 animate-in zoom-in-50 duration-200" />
                  )}
                </div>
              </div>

              {/* Visual Miniature Schematic of Layout */}
              <div className="w-full h-24 rounded-lg bg-slate-100/90 border border-slate-200/70 p-2 mb-3 flex flex-col justify-center overflow-hidden transition-transform group-hover:scale-[1.01]">
                {/* 1. Canva Left Sidebar */}
                {layout.id === 'two-column-sidebar' && (
                  <div className="w-full h-full bg-white rounded shadow-2xs flex gap-1.5 p-1.5">
                    <div className="w-[35%] h-full bg-indigo-50/90 rounded-xs flex flex-col items-center p-1 gap-1 border-r border-indigo-100">
                      <div className="w-3.5 h-3.5 rounded-full bg-indigo-300" />
                      <div className="w-full h-1 bg-indigo-200 rounded-full" />
                      <div className="w-4/5 h-1 bg-indigo-200/70 rounded-full" />
                      <div className="w-full mt-auto space-y-0.5">
                        <div className="w-full h-0.5 bg-indigo-300 rounded-full" />
                        <div className="w-3/4 h-0.5 bg-indigo-200 rounded-full" />
                      </div>
                    </div>
                    <div className="w-[65%] h-full flex flex-col p-1 gap-1 justify-between">
                      <div>
                        <div className="w-3/4 h-1.5 bg-slate-800 rounded-full mb-0.5" />
                        <div className="w-1/2 h-1 bg-slate-400 rounded-full" />
                      </div>
                      <div className="space-y-0.5">
                        <div className="w-full h-1 bg-slate-200 rounded-full" />
                        <div className="w-5/6 h-1 bg-slate-200 rounded-full" />
                      </div>
                      <div className="space-y-0.5">
                        <div className="w-4/5 h-1 bg-slate-300 rounded-full" />
                        <div className="w-full h-0.5 bg-slate-200 rounded-full" />
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. Canva Right Sidebar */}
                {layout.id === 'two-column-right-sidebar' && (
                  <div className="w-full h-full bg-white rounded shadow-2xs flex gap-1.5 p-1.5">
                    <div className="w-[65%] h-full flex flex-col p-1 gap-1 justify-between">
                      <div>
                        <div className="w-3/4 h-1.5 bg-slate-800 rounded-full mb-0.5" />
                        <div className="w-1/2 h-1 bg-slate-400 rounded-full" />
                      </div>
                      <div className="space-y-0.5">
                        <div className="w-full h-1 bg-slate-200 rounded-full" />
                        <div className="w-5/6 h-1 bg-slate-200 rounded-full" />
                      </div>
                      <div className="space-y-0.5">
                        <div className="w-4/5 h-1 bg-slate-300 rounded-full" />
                        <div className="w-full h-0.5 bg-slate-200 rounded-full" />
                      </div>
                    </div>
                    <div className="w-[35%] h-full bg-indigo-50/90 rounded-xs flex flex-col items-center p-1 gap-1 border-l border-indigo-100">
                      <div className="w-3.5 h-3.5 rounded-full bg-indigo-300" />
                      <div className="w-full h-1 bg-indigo-200 rounded-full" />
                      <div className="w-4/5 h-1 bg-indigo-200/70 rounded-full" />
                      <div className="w-full mt-auto space-y-0.5">
                        <div className="w-full h-0.5 bg-indigo-300 rounded-full" />
                        <div className="w-3/4 h-0.5 bg-indigo-200 rounded-full" />
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. Hero Banner + 2 Columns */}
                {layout.id === 'two-column-banner' && (
                  <div className="w-full h-full bg-white rounded shadow-2xs flex flex-col p-1.5 gap-1">
                    <div className="w-full h-5 bg-indigo-600 rounded-xs flex items-center px-1.5 gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-white/40" />
                      <div className="w-1/2 h-1 bg-white rounded-full" />
                    </div>
                    <div className="w-full flex-1 flex gap-1.5">
                      <div className="w-3/5 h-full bg-slate-50 rounded-xs p-1 flex flex-col justify-between">
                        <div className="w-3/4 h-1 bg-slate-700 rounded-full" />
                        <div className="w-full h-0.5 bg-slate-300 rounded-full" />
                        <div className="w-5/6 h-0.5 bg-slate-300 rounded-full" />
                      </div>
                      <div className="w-2/5 h-full bg-slate-100 rounded-xs p-1 flex flex-col justify-between">
                        <div className="w-4/5 h-1 bg-indigo-400 rounded-full" />
                        <div className="w-full h-0.5 bg-slate-300 rounded-full" />
                        <div className="w-3/4 h-0.5 bg-slate-300 rounded-full" />
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. 50/50 Dual Column */}
                {layout.id === 'two-column-split' && (
                  <div className="w-full h-full bg-white rounded shadow-2xs flex flex-col p-1.5 gap-1">
                    <div className="w-full flex justify-between items-center pb-0.5 border-b border-slate-100">
                      <div className="w-1/3 h-1.5 bg-slate-800 rounded-full" />
                      <div className="w-1/4 h-1 bg-slate-300 rounded-full" />
                    </div>
                    <div className="w-full flex-1 flex gap-1.5">
                      <div className="w-1/2 h-full bg-slate-50 rounded-xs p-1 flex flex-col justify-between">
                        <div className="w-3/4 h-1 bg-slate-700 rounded-full" />
                        <div className="w-full h-0.5 bg-slate-300 rounded-full" />
                        <div className="w-4/5 h-0.5 bg-slate-300 rounded-full" />
                      </div>
                      <div className="w-1/2 h-full bg-slate-50 rounded-xs p-1 flex flex-col justify-between">
                        <div className="w-3/4 h-1 bg-slate-700 rounded-full" />
                        <div className="w-full h-0.5 bg-slate-300 rounded-full" />
                        <div className="w-2/3 h-0.5 bg-slate-300 rounded-full" />
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. Executive Minimalist Grid */}
                {layout.id === 'executive-grid' && (
                  <div className="w-full h-full bg-white rounded shadow-2xs flex flex-col p-1.5 gap-1">
                    <div className="w-full border-b border-indigo-200 pb-0.5 flex items-center justify-between">
                      <div className="w-2/5 h-1.5 bg-slate-800 rounded-full" />
                      <div className="w-1/4 h-1 bg-indigo-500 rounded-full" />
                    </div>
                    <div className="w-full flex-1 flex gap-1.5 divide-x divide-slate-200">
                      <div className="w-3/5 pr-1 flex flex-col justify-between">
                        <div className="w-full h-1 bg-slate-700 rounded-full" />
                        <div className="w-5/6 h-0.5 bg-slate-300 rounded-full" />
                        <div className="w-full h-0.5 bg-slate-200 rounded-full" />
                      </div>
                      <div className="w-2/5 pl-1 flex flex-col justify-between">
                        <div className="w-3/4 h-1 bg-indigo-400 rounded-full" />
                        <div className="w-full h-0.5 bg-slate-300 rounded-full" />
                        <div className="w-4/5 h-0.5 bg-slate-200 rounded-full" />
                      </div>
                    </div>
                  </div>
                )}

                {/* 6. Creative Modular Cards */}
                {layout.id === 'creative-blocks' && (
                  <div className="w-full h-full bg-white rounded shadow-2xs flex flex-col p-1 gap-1">
                    <div className="w-full h-4 bg-slate-100 rounded-xs p-1 flex items-center gap-1 border border-slate-200/80">
                      <div className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
                      <div className="w-1/2 h-1 bg-slate-700 rounded-full" />
                    </div>
                    <div className="w-full flex-1 flex gap-1">
                      <div className="w-1/2 h-full bg-indigo-50/50 rounded-xs p-1 border border-indigo-100 flex flex-col justify-between">
                        <div className="w-3/4 h-1 bg-indigo-700 rounded-full" />
                        <div className="w-full h-0.5 bg-indigo-200 rounded-full" />
                        <div className="w-4/5 h-0.5 bg-indigo-200 rounded-full" />
                      </div>
                      <div className="w-1/2 h-full bg-slate-50 rounded-xs p-1 border border-slate-200 flex flex-col justify-between">
                        <div className="w-3/4 h-1 bg-slate-700 rounded-full" />
                        <div className="w-full h-0.5 bg-slate-300 rounded-full" />
                        <div className="w-2/3 h-0.5 bg-slate-300 rounded-full" />
                      </div>
                    </div>
                  </div>
                )}

                {/* 7. Classic Single Column */}
                {layout.id === 'single-column' && (
                  <div className="w-full h-full bg-white rounded shadow-2xs flex flex-col p-1.5 gap-1 justify-between">
                    <div className="flex flex-col items-center gap-0.5 pb-0.5 border-b border-slate-100">
                      <div className="w-1/2 h-1.5 bg-slate-800 rounded-full" />
                      <div className="w-1/3 h-0.5 bg-slate-400 rounded-full" />
                    </div>
                    <div className="w-full space-y-0.5">
                      <div className="w-1/4 h-1 bg-slate-700 rounded-full" />
                      <div className="w-full h-0.5 bg-slate-200 rounded-full" />
                      <div className="w-5/6 h-0.5 bg-slate-200 rounded-full" />
                    </div>
                    <div className="w-full space-y-0.5">
                      <div className="w-1/3 h-1 bg-slate-700 rounded-full" />
                      <div className="w-full h-0.5 bg-slate-200 rounded-full" />
                      <div className="w-4/5 h-0.5 bg-slate-200 rounded-full" />
                    </div>
                  </div>
                )}
              </div>

              {/* Title & Tagline */}
              <h3 className="text-xs font-semibold text-slate-900 mb-1">
                {layout.name}
              </h3>
              <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">
                {layout.tagline}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

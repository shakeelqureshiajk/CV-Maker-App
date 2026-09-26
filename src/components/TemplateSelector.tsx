import React, { useState } from 'react';
import { DocumentTemplateConfig, DocumentTemplateId } from '../types';
import { DOCUMENT_TEMPLATES } from '../data/templates';
import { Palette, Check, Sparkles, Eye, Layers } from 'lucide-react';

interface TemplateSelectorProps {
  selectedTemplateId: DocumentTemplateId;
  onSelectTemplate: (id: DocumentTemplateId) => void;
  onPreviewRequested?: () => void;
}

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  selectedTemplateId,
  onSelectTemplate,
  onPreviewRequested,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');

  const categories = ['ALL', 'Executive', 'Academic', 'Technical', 'Creative', 'Clean'];

  const filteredTemplates =
    activeCategory === 'ALL'
      ? DOCUMENT_TEMPLATES
      : DOCUMENT_TEMPLATES.filter((t) => t.category === activeCategory);

  const activeTemplate = DOCUMENT_TEMPLATES.find((t) => t.id === selectedTemplateId) || DOCUMENT_TEMPLATES[0];

  return (
    <section className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs mb-8">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Palette className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Google Doc Template & Design Style
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full border border-blue-100 hidden sm:inline-block">
              5 Styles
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Choose the typographic hierarchy, color palette, and alignment applied to your generated Google Doc.
          </p>
        </div>

        {/* Action button */}
        {onPreviewRequested && (
          <button
            type="button"
            onClick={onPreviewRequested}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer self-start sm:self-auto shrink-0"
          >
            <Eye className="w-3.5 h-3.5 text-slate-500" />
            <span>Preview in {activeTemplate.name}</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="mt-5 flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <span className="text-slate-400 font-medium mr-1 shrink-0 flex items-center gap-1">
          <Layers className="w-3.5 h-3.5" /> Archetype:
        </span>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeCategory === cat
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {cat === 'ALL' ? 'All Templates (5)' : cat}
          </button>
        ))}
      </div>

      {/* Template Grid */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTemplates.map((template) => {
          const isSelected = template.id === selectedTemplateId;

          return (
            <div
              key={template.id}
              onClick={() => onSelectTemplate(template.id)}
              className={`group relative rounded-xl p-4 sm:p-5 border text-left transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'border-blue-600 bg-blue-50/30 ring-2 ring-blue-500/20 shadow-md'
                  : 'border-slate-200 hover:border-slate-300 hover:shadow-xs bg-slate-50/40'
              }`}
            >
              {/* Selected Badge */}
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-1.5">
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md"
                    style={{
                      backgroundColor: `${template.accentColorHex}14`,
                      color: template.accentColorHex,
                    }}
                  >
                    {template.category}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">
                    {template.primaryFont}
                  </span>
                </div>

                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'border border-slate-300 group-hover:border-slate-400'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </div>
              </div>

              {/* Title & Tagline */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  {template.name}
                  {template.id === 'modern-executive' && (
                    <span className="text-[9px] px-1.5 py-0.2 text-amber-700 bg-amber-100 rounded font-semibold">
                      Popular
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {template.tagline}
                </p>
              </div>

              {/* Schematic Blueprint Layout Card */}
              <div className="my-3.5 p-3 rounded-lg bg-white border border-slate-200/90 shadow-2xs font-sans">
                {/* Header Schematic */}
                <div
                  className={`flex flex-col mb-2 ${
                    template.headerAlignment === 'CENTER' ? 'items-center text-center' : 'items-start text-left'
                  }`}
                >
                  <div
                    className="h-2 rounded-sm w-24 mb-1"
                    style={{ backgroundColor: template.accentColorHex }}
                  />
                  <div className="h-1.5 rounded-sm w-16 bg-slate-300 mb-1" />
                  <div className="h-1 rounded-sm w-28 bg-slate-200" />
                </div>

                {/* Section Divider Schematic */}
                <div className="flex items-center gap-1.5 my-2">
                  <div
                    className="h-1.5 w-14 rounded-2xs"
                    style={{ backgroundColor: template.accentColorHex }}
                  />
                  <div
                    className={`flex-1 h-[1px] ${
                      template.sectionDivider === 'line'
                        ? 'bg-slate-300'
                        : template.sectionDivider === 'subtle'
                        ? 'bg-slate-200 border-dashed border-b border-slate-300'
                        : 'opacity-0'
                    }`}
                  />
                </div>

                {/* Subcontent preview lines */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="h-1.5 w-16 bg-slate-700 rounded-2xs" />
                    <div className="h-1 w-10 bg-slate-300 rounded-2xs" />
                  </div>
                  <div className="flex items-center gap-1">
                    <div
                      className="w-1 h-1 rounded-full shrink-0"
                      style={{ backgroundColor: template.accentColorHex }}
                    />
                    <div className="h-1 flex-1 bg-slate-200 rounded-2xs" />
                  </div>
                  <div className="flex items-center gap-1">
                    <div
                      className="w-1 h-1 rounded-full shrink-0"
                      style={{ backgroundColor: template.accentColorHex }}
                    />
                    <div className="h-1 w-4/5 bg-slate-200 rounded-2xs" />
                  </div>
                </div>
              </div>

              {/* Color Swatches & Best For */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400 text-[10px]">Palette:</span>
                  <div className="flex items-center -space-x-1">
                    <span
                      className="w-3.5 h-3.5 rounded-full ring-1 ring-white shadow-2xs"
                      style={{ backgroundColor: template.accentColorHex }}
                      title={`Accent: ${template.accentColorHex}`}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full ring-1 ring-white shadow-2xs"
                      style={{ backgroundColor: template.secondaryColorHex }}
                      title={`Secondary: ${template.secondaryColorHex}`}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full ring-1 ring-white shadow-2xs"
                      style={{ backgroundColor: template.bodyColorHex }}
                      title={`Body: ${template.bodyColorHex}`}
                    />
                  </div>
                </div>

                <span className="text-[10px] text-slate-500 font-medium">
                  {template.headerAlignment === 'CENTER' ? 'Centered' : 'Left-Aligned'}
                </span>
              </div>

              {/* Recommended roles */}
              <div className="mt-2 text-[10px] text-slate-500 bg-slate-100/70 p-1.5 rounded-md truncate">
                <span className="font-semibold text-slate-700">Best for: </span>
                {template.bestFor}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Template Summary Footer */}
      <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-3.5 h-3.5 rounded-full shrink-0"
            style={{ backgroundColor: activeTemplate.accentColorHex }}
          />
          <div>
            <span className="text-xs text-slate-500">Active Export Template: </span>
            <span className="text-xs font-bold text-slate-900">
              {activeTemplate.name}
            </span>
            <span className="text-xs text-slate-400 mx-1.5">•</span>
            <span className="text-xs text-slate-600 font-mono">
              Font: {activeTemplate.primaryFont}
            </span>
            <span className="text-xs text-slate-400 mx-1.5">•</span>
            <span className="text-xs text-slate-600">
              {activeTemplate.headerAlignment === 'CENTER' ? 'Centered Header' : 'Left-Aligned Header'}
            </span>
          </div>
        </div>

        <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-blue-500 shrink-0" />
          <span>Google Docs API applies these exact font weights, heading colors, and margins.</span>
        </div>
      </div>
    </section>
  );
};

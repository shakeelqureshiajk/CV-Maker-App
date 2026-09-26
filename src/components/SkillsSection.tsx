import React, { useState } from 'react';
import { SkillCategory } from '../types';
import { Wrench, Plus, Trash2, X, Tag } from 'lucide-react';

interface SkillsSectionProps {
  skills: SkillCategory[];
  onChange: (updated: SkillCategory[]) => void;
}

export const SkillsSection: React.FC<SkillsSectionProps> = ({ skills, onChange }) => {
  const [newSkillInputs, setNewSkillInputs] = useState<{ [catId: string]: string }>({});

  const handleAddCategory = () => {
    const newCat: SkillCategory = {
      id: `skill-${Date.now()}`,
      name: 'Technical Competencies',
      skills: [],
    };
    onChange([...skills, newCat]);
  };

  const handleUpdateCategoryName = (id: string, name: string) => {
    onChange(
      skills.map((cat) => (cat.id === id ? { ...cat, name } : cat))
    );
  };

  const handleRemoveCategory = (id: string) => {
    onChange(skills.filter((cat) => cat.id !== id));
  };

  const handleAddSkillTag = (catId: string) => {
    const skillText = (newSkillInputs[catId] || '').trim();
    if (!skillText) return;

    // Support comma-separated batch adding
    const addedList = skillText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    onChange(
      skills.map((cat) => {
        if (cat.id === catId) {
          const combined = Array.from(new Set([...cat.skills, ...addedList]));
          return { ...cat, skills: combined };
        }
        return cat;
      })
    );

    setNewSkillInputs({ ...newSkillInputs, [catId]: '' });
  };

  const handleRemoveSkillTag = (catId: string, skillToRemove: string) => {
    onChange(
      skills.map((cat) => {
        if (cat.id === catId) {
          return {
            ...cat,
            skills: cat.skills.filter((s) => s !== skillToRemove),
          };
        }
        return cat;
      })
    );
  };

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs mb-8">
      <div className="flex items-center justify-between pb-6 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Wrench className="w-5 h-5 text-blue-600" />
            Skills & Core Competencies
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Organized categories of technical, functional, and domain skills.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddCategory}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Skill Category</span>
        </button>
      </div>

      <div className="mt-6 space-y-6">
        {skills.map((cat) => (
          <div
            key={cat.id}
            className="p-5 bg-slate-50/70 rounded-xl border border-slate-200/90 relative"
          >
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex-1 max-w-sm">
                <input
                  type="text"
                  value={cat.name}
                  onChange={(e) => handleUpdateCategoryName(cat.id, e.target.value)}
                  placeholder="Category Name (e.g. Languages, Cloud, Leadership)"
                  className="w-full px-3 py-1.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden"
                />
              </div>
              <button
                type="button"
                onClick={() => handleRemoveCategory(cat.id)}
                className="text-slate-400 hover:text-red-600 p-1.5 rounded-md transition-colors"
                title="Remove this category"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Skill tags */}
            <div className="flex flex-wrap gap-2 mb-3 min-h-[36px] p-2 bg-white rounded-lg border border-slate-200">
              {cat.skills.map((skill, sIdx) => (
                <span
                  key={sIdx}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 rounded-md border border-slate-200"
                >
                  <Tag className="w-3 h-3 text-blue-500" />
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkillTag(cat.id, skill)}
                    className="text-slate-400 hover:text-red-500 ml-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {cat.skills.length === 0 && (
                <span className="text-xs text-slate-400 italic self-center">
                  No skills added yet. Type below and press Enter.
                </span>
              )}
            </div>

            {/* Tag input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkillInputs[cat.id] || ''}
                onChange={(e) =>
                  setNewSkillInputs({ ...newSkillInputs, [cat.id]: e.target.value })
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkillTag(cat.id);
                  }
                }}
                placeholder="Add skill (or comma-separated, e.g. TypeScript, React, GCP)..."
                className="flex-1 px-3 py-1.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden"
              />
              <button
                type="button"
                onClick={() => handleAddSkillTag(cat.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-200 hover:bg-slate-300 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

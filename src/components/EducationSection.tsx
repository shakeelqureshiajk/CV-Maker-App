import React from 'react';
import { EducationItem } from '../types';
import { GraduationCap, Plus, Trash2, Calendar, MapPin, ListPlus, X } from 'lucide-react';

interface EducationSectionProps {
  education: EducationItem[];
  onChange: (updated: EducationItem[]) => void;
}

export const EducationSection: React.FC<EducationSectionProps> = ({
  education,
  onChange,
}) => {
  const handleAddEducation = () => {
    const newEdu: EducationItem = {
      id: `edu-${Date.now()}`,
      degree: '',
      school: '',
      location: '',
      startDate: '',
      endDate: '',
      highlights: [''],
    };
    onChange([...education, newEdu]);
  };

  const handleUpdateEducation = (id: string, field: keyof EducationItem, value: any) => {
    onChange(
      education.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveEducation = (id: string) => {
    onChange(education.filter((item) => item.id !== id));
  };

  const handleAddHighlight = (eduId: string) => {
    onChange(
      education.map((item) => {
        if (item.id === eduId) {
          return { ...item, highlights: [...item.highlights, ''] };
        }
        return item;
      })
    );
  };

  const handleUpdateHighlight = (eduId: string, hIndex: number, text: string) => {
    onChange(
      education.map((item) => {
        if (item.id === eduId) {
          const newHighlights = [...item.highlights];
          newHighlights[hIndex] = text;
          return { ...item, highlights: newHighlights };
        }
        return item;
      })
    );
  };

  const handleRemoveHighlight = (eduId: string, hIndex: number) => {
    onChange(
      education.map((item) => {
        if (item.id === eduId) {
          const newHighlights = item.highlights.filter((_, idx) => idx !== hIndex);
          return { ...item, highlights: newHighlights.length ? newHighlights : [''] };
        }
        return item;
      })
    );
  };

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs mb-8">
      <div className="flex items-center justify-between pb-6 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-blue-600" />
            Education & Certifications
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Degrees, academic honors, or specialized credential programs.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddEducation}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Education</span>
        </button>
      </div>

      <div className="mt-6 space-y-6">
        {education.map((edu, eduIdx) => (
          <div
            key={edu.id}
            className="p-5 bg-slate-50/70 rounded-xl border border-slate-200/90 relative transition-all hover:border-slate-300"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Education #{eduIdx + 1}
              </span>
              <button
                type="button"
                onClick={() => handleRemoveEducation(edu.id)}
                className="text-slate-400 hover:text-red-600 p-1 rounded-md transition-colors"
                title="Delete this education entry"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Degree / Certificate <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={edu.degree}
                  onChange={(e) => handleUpdateEducation(edu.id, 'degree', e.target.value)}
                  placeholder="e.g. Master of Science in Computer Science"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  School / University <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={edu.school}
                  onChange={(e) => handleUpdateEducation(edu.id, 'school', e.target.value)}
                  placeholder="e.g. Stanford University"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Start Year
                </label>
                <div className="relative flex items-center">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={edu.startDate}
                    onChange={(e) => handleUpdateEducation(edu.id, 'startDate', e.target.value)}
                    placeholder="e.g. 2013"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Graduation Year
                </label>
                <div className="relative flex items-center">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={edu.endDate}
                    onChange={(e) => handleUpdateEducation(edu.id, 'endDate', e.target.value)}
                    placeholder="e.g. 2015"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Location
                </label>
                <div className="relative flex items-center">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={edu.location}
                    onChange={(e) => handleUpdateEducation(edu.id, 'location', e.target.value)}
                    placeholder="e.g. Stanford, CA"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Highlights */}
            <div className="pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-700">
                  Honors, Activities, or Relevant Coursework
                </label>
                <button
                  type="button"
                  onClick={() => handleAddHighlight(edu.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  <ListPlus className="w-3.5 h-3.5" />
                  <span>Add Highlight</span>
                </button>
              </div>

              <div className="space-y-2">
                {edu.highlights.map((item, hIdx) => (
                  <div key={hIdx} className="flex items-start gap-2">
                    <span className="text-slate-400 text-base leading-6">•</span>
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => handleUpdateHighlight(edu.id, hIdx, e.target.value)}
                      placeholder="e.g. Dean's Graduate Research Fellow; Summa Cum Laude"
                      className="flex-1 px-3 py-1.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden"
                    />
                    {edu.highlights.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveHighlight(edu.id, hIdx)}
                        className="text-slate-400 hover:text-red-500 p-1 mt-0.5 rounded transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

import React from 'react';
import { ExperienceItem } from '../types';
import { Briefcase, Plus, Trash2, Calendar, MapPin, Building, ListPlus, X } from 'lucide-react';

interface ExperienceSectionProps {
  experiences: ExperienceItem[];
  onChange: (updated: ExperienceItem[]) => void;
}

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({
  experiences,
  onChange,
}) => {
  const handleAddExperience = () => {
    const newExp: ExperienceItem = {
      id: `exp-${Date.now()}`,
      role: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      bullets: [''],
    };
    onChange([...experiences, newExp]);
  };

  const handleUpdateExperience = (id: string, field: keyof ExperienceItem, value: any) => {
    onChange(
      experiences.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveExperience = (id: string) => {
    onChange(experiences.filter((item) => item.id !== id));
  };

  const handleAddBullet = (expId: string) => {
    onChange(
      experiences.map((item) => {
        if (item.id === expId) {
          return { ...item, bullets: [...item.bullets, ''] };
        }
        return item;
      })
    );
  };

  const handleUpdateBullet = (expId: string, bulletIndex: number, text: string) => {
    onChange(
      experiences.map((item) => {
        if (item.id === expId) {
          const newBullets = [...item.bullets];
          newBullets[bulletIndex] = text;
          return { ...item, bullets: newBullets };
        }
        return item;
      })
    );
  };

  const handleRemoveBullet = (expId: string, bulletIndex: number) => {
    onChange(
      experiences.map((item) => {
        if (item.id === expId) {
          const newBullets = item.bullets.filter((_, idx) => idx !== bulletIndex);
          return { ...item, bullets: newBullets.length ? newBullets : [''] };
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
            <Briefcase className="w-5 h-5 text-blue-600" />
            Professional Experience
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Key career positions and bulleted impact metrics for your Google Doc.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddExperience}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Position</span>
        </button>
      </div>

      <div className="mt-6 space-y-6">
        {experiences.map((exp, expIdx) => (
          <div
            key={exp.id}
            className="p-5 bg-slate-50/70 rounded-xl border border-slate-200/90 relative transition-all hover:border-slate-300"
          >
            {/* Top Bar for Card */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Position #{expIdx + 1}
              </span>
              <button
                type="button"
                onClick={() => handleRemoveExperience(exp.id)}
                className="text-slate-400 hover:text-red-600 p-1 rounded-md transition-colors"
                title="Delete this position"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Role & Company */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Job Title / Role <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={exp.role}
                  onChange={(e) => handleUpdateExperience(exp.id, 'role', e.target.value)}
                  placeholder="e.g. Principal Systems Architect"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Company / Organization <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <Building className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) => handleUpdateExperience(exp.id, 'company', e.target.value)}
                    placeholder="e.g. Aura Cloud Technologies"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Dates, Location & Checkbox */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Start Date
                </label>
                <div className="relative flex items-center">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={exp.startDate}
                    onChange={(e) => handleUpdateExperience(exp.id, 'startDate', e.target.value)}
                    placeholder="e.g. Jan 2022"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  End Date
                </label>
                <div className="relative flex items-center">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={exp.current ? 'Present' : exp.endDate}
                    disabled={exp.current}
                    onChange={(e) => handleUpdateExperience(exp.id, 'endDate', e.target.value)}
                    placeholder="e.g. Present or Dec 2024"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden disabled:bg-slate-100 disabled:text-slate-500"
                  />
                </div>
                <div className="mt-1 flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    id={`current-exp-${exp.id}`}
                    checked={exp.current}
                    onChange={(e) => handleUpdateExperience(exp.id, 'current', e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                  />
                  <label htmlFor={`current-exp-${exp.id}`} className="text-[11px] text-slate-600 select-none">
                    Currently working here
                  </label>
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
                    value={exp.location}
                    onChange={(e) => handleUpdateExperience(exp.id, 'location', e.target.value)}
                    placeholder="e.g. San Francisco, CA"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Bullet points */}
            <div className="pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-700">
                  Key Achievements & Responsibilities (Formatted as Google Docs Bullets)
                </label>
                <button
                  type="button"
                  onClick={() => handleAddBullet(exp.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  <ListPlus className="w-3.5 h-3.5" />
                  <span>Add Bullet</span>
                </button>
              </div>

              <div className="space-y-2">
                {exp.bullets.map((bullet, bIdx) => (
                  <div key={bIdx} className="flex items-start gap-2">
                    <span className="text-slate-400 text-base leading-6">•</span>
                    <input
                      type="text"
                      value={bullet}
                      onChange={(e) => handleUpdateBullet(exp.id, bIdx, e.target.value)}
                      placeholder="e.g. Architected streaming platform handling 12B+ events daily with 99.99% uptime..."
                      className="flex-1 px-3 py-1.5 text-xs sm:text-sm bg-white border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 outline-hidden"
                    />
                    {exp.bullets.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveBullet(exp.id, bIdx)}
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

        {experiences.length === 0 && (
          <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
            <Briefcase className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-600">No positions added yet</p>
            <p className="text-xs text-slate-400 mb-3">Add your work experience to populate the Google Doc.</p>
            <button
              type="button"
              onClick={handleAddExperience}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add First Position</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

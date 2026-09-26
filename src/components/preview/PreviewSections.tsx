import React from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Globe,
  Linkedin,
  Calendar,
  Building,
  GraduationCap,
  Briefcase,
} from 'lucide-react';
import {
  CVExperience,
  CVEducation,
  CVSkillCategory,
  CustomField,
  DocumentTemplateConfig,
  ProfilePictureShape,
  ProfilePictureSize,
} from '../../types';

export const getShapeClass = (shape: ProfilePictureShape = 'circle') => {
  switch (shape) {
    case 'circle':
      return 'rounded-full';
    case 'rounded':
      return 'rounded-2xl';
    case 'square':
      return 'rounded-none';
    default:
      return 'rounded-full';
  }
};

export const getImgSizeClass = (size: ProfilePictureSize = 'medium', compact = false) => {
  if (compact) {
    switch (size) {
      case 'small':
        return 'w-12 h-12';
      case 'large':
        return 'w-20 h-20';
      case 'medium':
      default:
        return 'w-16 h-16';
    }
  }
  switch (size) {
    case 'small':
      return 'w-16 h-16';
    case 'large':
      return 'w-26 h-26';
    case 'medium':
    default:
      return 'w-20 h-20';
  }
};

interface ContactProps {
  email?: string;
  phone?: string;
  location?: string;
  website?: string;
  linkedin?: string;
  additionalFields?: CustomField[];
  template: DocumentTemplateConfig;
  variant?: 'vertical' | 'horizontal' | 'compact-chips';
}

export const PreviewContactBlock: React.FC<ContactProps> = ({
  email,
  phone,
  location,
  website,
  linkedin,
  additionalFields = [],
  template,
  variant = 'vertical',
}) => {
  const items: { icon: typeof Mail; text: string; label?: string }[] = [];
  if (email) items.push({ icon: Mail, text: email });
  if (phone) items.push({ icon: Phone, text: phone });
  if (location) items.push({ icon: MapPin, text: location });
  if (website) items.push({ icon: Globe, text: website });
  if (linkedin) items.push({ icon: Linkedin, text: linkedin });

  const validAdditional = additionalFields.filter((f) => f.value && f.value.trim().length > 0);

  if (variant === 'horizontal') {
    return (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
        {items.map((item, idx) => {
          const Icon = item.icon;
          return (
            <span key={idx} className="inline-flex items-center gap-1.5">
              <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: template.accentColorHex }} />
              <span>{item.text}</span>
            </span>
          );
        })}
        {validAdditional.map((opt, idx) => (
          <span key={`add-${idx}`} className="inline-flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
            <span className="font-semibold text-slate-700">{opt.label ? `${opt.label}:` : ''}</span>
            <span>{opt.value}</span>
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2 text-xs">
      {items.map((item, idx) => {
        const Icon = item.icon;
        return (
          <div key={idx} className="flex items-start gap-2 text-slate-700">
            <Icon className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: template.accentColorHex }} />
            <span className="break-all">{item.text}</span>
          </div>
        );
      })}
      {validAdditional.map((opt, idx) => (
        <div key={`add-${idx}`} className="flex items-start gap-2 text-slate-700">
          <span
            className="w-2 h-2 rounded-xs shrink-0 mt-1"
            style={{ backgroundColor: template.accentColorHex }}
          />
          <div>
            {opt.label && <span className="font-semibold text-slate-900 block">{opt.label}</span>}
            <span className="break-all text-[11px] text-slate-600">{opt.value}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export const PreviewExperienceItem: React.FC<{
  experience: CVExperience;
  template: DocumentTemplateConfig;
}> = ({ experience, template }) => {
  return (
    <div className="mb-4 last:mb-0">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-0.5">
        <h4 className="text-xs font-bold text-slate-900">
          {experience.role || 'Position'}{' '}
          <span className="font-medium text-slate-600">
            {experience.company ? `@ ${experience.company}` : ''}
          </span>
        </h4>
        <span className="text-[10.5px] font-medium text-slate-500 whitespace-nowrap">
          {experience.startDate} – {experience.current ? 'Present' : experience.endDate}
        </span>
      </div>
      {experience.location && (
        <p className="text-[11px] text-slate-500 mb-1 italic">{experience.location}</p>
      )}
      {experience.bullets && experience.bullets.length > 0 && (
        <ul className="space-y-1 mt-1.5">
          {experience.bullets.map((bullet: string, bIdx: number) => {
            if (!bullet.trim()) return null;
            return (
              <li key={bIdx} className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed">
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0 mt-1.5"
                  style={{ backgroundColor: template.accentColorHex }}
                />
                <span>{bullet}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export const PreviewEducationItem: React.FC<{
  education: CVEducation;
  template: DocumentTemplateConfig;
}> = ({ education, template }) => {
  const eduBullets = education.bullets || education.highlights || [];
  return (
    <div className="mb-3.5 last:mb-0">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5 mb-0.5">
        <h4 className="text-xs font-bold text-slate-900">{education.degree || 'Degree'}</h4>
        <span className="text-[10.5px] font-medium text-slate-500 whitespace-nowrap">
          {education.startDate} – {education.endDate}
        </span>
      </div>
      <p className="text-xs text-slate-700 font-medium">{education.school}</p>
      {education.location && (
        <p className="text-[10.5px] text-slate-500 italic">{education.location}</p>
      )}
      {eduBullets && eduBullets.length > 0 && (
        <ul className="space-y-0.5 mt-1">
          {eduBullets.map((b: string, idx: number) => (
            <li key={idx} className="text-[11px] text-slate-600 flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-slate-400" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export const PreviewSkillsBlock: React.FC<{
  skills: CVSkillCategory[];
  template: DocumentTemplateConfig;
  variant?: 'chips' | 'list';
}> = ({ skills, template, variant = 'list' }) => {
  if (!skills || skills.length === 0) return null;

  if (variant === 'chips') {
    return (
      <div className="space-y-3">
        {skills.map((cat, cIdx) => (
          <div key={cIdx}>
            <h5 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              {cat.name}
            </h5>
            <div className="flex flex-wrap gap-1.5">
              {cat.skills.map((sk: string, sIdx: number) => (
                <span
                  key={sIdx}
                  className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/70"
                >
                  {sk}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {skills.map((cat, cIdx) => (
        <div key={cIdx}>
          <h5 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider mb-1">
            {cat.name}
          </h5>
          <p className="text-xs text-slate-700 leading-relaxed">{cat.skills.join(', ')}</p>
        </div>
      ))}
    </div>
  );
};

export const PreviewRunningHeader: React.FC<{
  fullName?: string;
  template: DocumentTemplateConfig;
  pageNumber: number;
  totalPages: number;
}> = ({ fullName, template, pageNumber, totalPages }) => {
  return (
    <div
      className="pb-2.5 mb-5 flex items-center justify-between border-b"
      style={{ borderColor: template.accentColorHex }}
    >
      <div className="flex items-center gap-2">
        <span
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: template.accentColorHex }}
        />
        <span className="text-xs font-bold text-slate-900 tracking-tight">
          {fullName || 'Candidate Name'}
        </span>
        <span className="text-[11px] text-slate-400 font-normal">| Curriculum Vitae</span>
      </div>
      <span className="text-[10.5px] font-medium text-slate-500">
        Page {pageNumber} of {totalPages}
      </span>
    </div>
  );
};

export const PreviewPageFooter: React.FC<{
  pageNumber: number;
  totalPages: number;
  fullName?: string;
}> = ({ pageNumber, totalPages, fullName }) => {
  return (
    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
      <span>{fullName || 'Curriculum Vitae'}</span>
      <span>
        Page {pageNumber} of {totalPages}
      </span>
    </div>
  );
};

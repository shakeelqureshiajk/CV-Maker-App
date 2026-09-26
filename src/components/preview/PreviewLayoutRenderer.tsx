import React from 'react';
import {
  CVFormData,
  CVExperience,
  CVEducation,
  CVSkillCategory,
  DocumentTemplateConfig,
  LayoutFormatId,
  ProfilePictureShape,
  ProfilePictureSize,
} from '../../types';
import {
  PreviewContactBlock,
  PreviewEducationItem,
  PreviewExperienceItem,
  PreviewPageFooter,
  PreviewRunningHeader,
  PreviewSkillsBlock,
  getImgSizeClass,
  getShapeClass,
} from './PreviewSections';

interface LayoutRendererProps {
  layoutId: LayoutFormatId;
  template: DocumentTemplateConfig;
  personalInfo: CVFormData['personalInfo'];
  experiences: CVExperience[];
  education: CVEducation[];
  skills: CVSkillCategory[];
  isPage2?: boolean;
  pageNumber: number;
  totalPages: number;
}

export const PreviewLayoutRenderer: React.FC<LayoutRendererProps> = ({
  layoutId,
  template,
  personalInfo,
  experiences,
  education,
  skills,
  isPage2 = false,
  pageNumber,
  totalPages,
}) => {
  const currentShape: ProfilePictureShape = personalInfo.profileImageShape || 'circle';
  const currentSize: ProfilePictureSize = personalInfo.profileImageSize || 'medium';

  const renderHeading = (title: string, className = '') => (
    <h3
      className={`text-xs font-bold uppercase tracking-wider mb-2.5 pb-1 border-b ${className}`}
      style={{
        color: template.accentColorHex,
        borderColor: `${template.accentColorHex}40`,
      }}
    >
      {template.sectionHeaderUppercase ? title.toUpperCase() : title}
    </h3>
  );

  // Common Profile Image Node
  const profileImageNode = personalInfo.profileImageUrl ? (
    <div
      className={`${getImgSizeClass(
        currentSize
      )} ${getShapeClass(currentShape)} overflow-hidden shadow-xs border-2 shrink-0`}
      style={{ borderColor: template.accentColorHex }}
    >
      <img
        src={personalInfo.profileImageUrl}
        alt={personalInfo.fullName}
        className="w-full h-full object-cover"
      />
    </div>
  ) : null;

  // -------------------------------------------------------------
  // LAYOUT 1: Canva 2-Column Left Sidebar (35% Left / 65% Right)
  // -------------------------------------------------------------
  if (layoutId === 'two-column-sidebar') {
    return (
      <div className="flex-1 flex flex-col justify-between">
        {isPage2 && (
          <div className="px-8 pt-6">
            <PreviewRunningHeader
              fullName={personalInfo.fullName}
              template={template}
              pageNumber={pageNumber}
              totalPages={totalPages}
            />
          </div>
        )}

        <div className="flex-1 flex flex-col md:flex-row">
          {/* Left Sidebar */}
          <aside
            className="w-full md:w-[35%] p-6 sm:p-7 border-b md:border-b-0 md:border-r border-slate-200 flex flex-col gap-6"
            style={{ backgroundColor: template.sidebarBgHex }}
          >
            {!isPage2 && profileImageNode && (
              <div className="flex justify-center">{profileImageNode}</div>
            )}

            {!isPage2 && (
              <div>
                {renderHeading('Contact')}
                <PreviewContactBlock
                  email={personalInfo.email}
                  phone={personalInfo.phone}
                  location={personalInfo.location}
                  website={personalInfo.website}
                  linkedin={personalInfo.linkedin}
                  additionalFields={personalInfo.additionalFields}
                  template={template}
                />
              </div>
            )}

            {skills.length > 0 && (
              <div>
                {renderHeading('Expertise & Skills')}
                <PreviewSkillsBlock skills={skills} template={template} />
              </div>
            )}

            {education.length > 0 && (
              <div>
                {renderHeading('Education')}
                {education.map((edu, idx) => (
                  <PreviewEducationItem key={idx} education={edu} template={template} />
                ))}
              </div>
            )}
          </aside>

          {/* Right Main Column */}
          <main className="w-full md:w-[65%] p-6 sm:p-8 flex flex-col gap-6">
            {!isPage2 && (
              <header className="border-b border-slate-100 pb-4">
                <h1
                  className="text-2xl font-black tracking-tight mb-1"
                  style={{ color: template.accentColorHex }}
                >
                  {personalInfo.fullName || 'Candidate Name'}
                </h1>
                {personalInfo.professionalTitle && (
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    {personalInfo.professionalTitle}
                  </p>
                )}
                {personalInfo.summary && (
                  <p className="text-xs text-slate-700 mt-3 leading-relaxed">
                    {personalInfo.summary}
                  </p>
                )}
              </header>
            )}

            {experiences.length > 0 && (
              <section>
                {renderHeading(isPage2 ? 'Professional Experience (Cont.)' : 'Experience')}
                {experiences.map((exp, idx) => (
                  <PreviewExperienceItem key={idx} experience={exp} template={template} />
                ))}
              </section>
            )}
          </main>
        </div>

        <div className="px-8 pb-4">
          <PreviewPageFooter
            pageNumber={pageNumber}
            totalPages={totalPages}
            fullName={personalInfo.fullName}
          />
        </div>
      </div>
    );
  }

  // -----------------------------------------------------------------
  // LAYOUT 2: Canva Modern Right Sidebar (65% Left Main / 35% Right)
  // -----------------------------------------------------------------
  if (layoutId === 'two-column-right-sidebar') {
    return (
      <div className="flex-1 flex flex-col justify-between">
        {isPage2 && (
          <div className="px-8 pt-6">
            <PreviewRunningHeader
              fullName={personalInfo.fullName}
              template={template}
              pageNumber={pageNumber}
              totalPages={totalPages}
            />
          </div>
        )}

        <div className="flex-1 flex flex-col md:flex-row">
          {/* Left Main (65%) */}
          <main className="w-full md:w-[65%] p-6 sm:p-8 border-b md:border-b-0 md:border-r border-slate-200 flex flex-col gap-6">
            {!isPage2 && (
              <header className="border-b border-slate-100 pb-4">
                <h1
                  className="text-2xl font-black tracking-tight mb-1"
                  style={{ color: template.accentColorHex }}
                >
                  {personalInfo.fullName || 'Candidate Name'}
                </h1>
                {personalInfo.professionalTitle && (
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    {personalInfo.professionalTitle}
                  </p>
                )}
                {personalInfo.summary && (
                  <p className="text-xs text-slate-700 mt-3 leading-relaxed">
                    {personalInfo.summary}
                  </p>
                )}
              </header>
            )}

            {experiences.length > 0 && (
              <section>
                {renderHeading(isPage2 ? 'Professional Experience (Cont.)' : 'Experience')}
                {experiences.map((exp, idx) => (
                  <PreviewExperienceItem key={idx} experience={exp} template={template} />
                ))}
              </section>
            )}
          </main>

          {/* Right Sidebar (35%) */}
          <aside
            className="w-full md:w-[35%] p-6 sm:p-7 flex flex-col gap-6"
            style={{ backgroundColor: template.sidebarBgHex }}
          >
            {!isPage2 && profileImageNode && (
              <div className="flex justify-center">{profileImageNode}</div>
            )}

            {!isPage2 && (
              <div>
                {renderHeading('Contact & Links')}
                <PreviewContactBlock
                  email={personalInfo.email}
                  phone={personalInfo.phone}
                  location={personalInfo.location}
                  website={personalInfo.website}
                  linkedin={personalInfo.linkedin}
                  additionalFields={personalInfo.additionalFields}
                  template={template}
                />
              </div>
            )}

            {skills.length > 0 && (
              <div>
                {renderHeading('Core Competencies')}
                <PreviewSkillsBlock skills={skills} template={template} />
              </div>
            )}

            {education.length > 0 && (
              <div>
                {renderHeading('Education')}
                {education.map((edu, idx) => (
                  <PreviewEducationItem key={idx} education={edu} template={template} />
                ))}
              </div>
            )}
          </aside>
        </div>

        <div className="px-8 pb-4">
          <PreviewPageFooter
            pageNumber={pageNumber}
            totalPages={totalPages}
            fullName={personalInfo.fullName}
          />
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // LAYOUT 3: Hero Banner + 2 Columns Split
  // -------------------------------------------------------------
  if (layoutId === 'two-column-banner') {
    return (
      <div className="flex-1 flex flex-col justify-between">
        {!isPage2 ? (
          <header
            className="p-6 sm:p-8 text-white flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6 shadow-xs"
            style={{ backgroundColor: template.accentColorHex }}
          >
            {profileImageNode && (
              <div className="ring-2 ring-white/40 rounded-full shrink-0">
                {profileImageNode}
              </div>
            )}
            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                {personalInfo.fullName || 'Candidate Name'}
              </h1>
              {personalInfo.professionalTitle && (
                <p className="text-xs sm:text-sm font-medium text-white/90 mt-0.5">
                  {personalInfo.professionalTitle}
                </p>
              )}
              {personalInfo.summary && (
                <p className="text-xs text-white/85 mt-2.5 leading-relaxed max-w-2xl">
                  {personalInfo.summary}
                </p>
              )}
            </div>
          </header>
        ) : (
          <div className="px-8 pt-6">
            <PreviewRunningHeader
              fullName={personalInfo.fullName}
              template={template}
              pageNumber={pageNumber}
              totalPages={totalPages}
            />
          </div>
        )}

        <div className="flex-1 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Main Experience Column (60%) */}
          <div className="md:col-span-7 flex flex-col gap-6">
            {experiences.length > 0 && (
              <section>
                {renderHeading(isPage2 ? 'Experience (Cont.)' : 'Experience & History')}
                {experiences.map((exp, idx) => (
                  <PreviewExperienceItem key={idx} experience={exp} template={template} />
                ))}
              </section>
            )}
          </div>

          {/* Secondary Column (40%) */}
          <div className="md:col-span-5 flex flex-col gap-6">
            {!isPage2 && (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                {renderHeading('Contact Information')}
                <PreviewContactBlock
                  email={personalInfo.email}
                  phone={personalInfo.phone}
                  location={personalInfo.location}
                  website={personalInfo.website}
                  linkedin={personalInfo.linkedin}
                  additionalFields={personalInfo.additionalFields}
                  template={template}
                />
              </div>
            )}

            {education.length > 0 && (
              <section>
                {renderHeading('Education & Credentials')}
                {education.map((edu, idx) => (
                  <PreviewEducationItem key={idx} education={edu} template={template} />
                ))}
              </section>
            )}

            {skills.length > 0 && (
              <section>
                {renderHeading('Skills')}
                <PreviewSkillsBlock skills={skills} template={template} variant="chips" />
              </section>
            )}
          </div>
        </div>

        <div className="px-8 pb-4">
          <PreviewPageFooter
            pageNumber={pageNumber}
            totalPages={totalPages}
            fullName={personalInfo.fullName}
          />
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // LAYOUT 4: Balanced 50/50 Dual Column
  // -------------------------------------------------------------
  if (layoutId === 'two-column-split') {
    return (
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-8">
        {!isPage2 ? (
          <header className="border-b border-slate-200 pb-5 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {profileImageNode}
              <div>
                <h1
                  className="text-2xl sm:text-3xl font-black tracking-tight"
                  style={{ color: template.accentColorHex }}
                >
                  {personalInfo.fullName || 'Candidate Name'}
                </h1>
                {personalInfo.professionalTitle && (
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    {personalInfo.professionalTitle}
                  </p>
                )}
              </div>
            </div>

            <PreviewContactBlock
              email={personalInfo.email}
              phone={personalInfo.phone}
              location={personalInfo.location}
              website={personalInfo.website}
              linkedin={personalInfo.linkedin}
              additionalFields={personalInfo.additionalFields}
              template={template}
              variant="vertical"
            />
          </header>
        ) : (
          <PreviewRunningHeader
            fullName={personalInfo.fullName}
            template={template}
            pageNumber={pageNumber}
            totalPages={totalPages}
          />
        )}

        {/* 50/50 Grid */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Column (50%) */}
          <div className="flex flex-col gap-6">
            {!isPage2 && personalInfo.summary && (
              <section>
                {renderHeading('Professional Profile')}
                <p className="text-xs text-slate-700 leading-relaxed">
                  {personalInfo.summary}
                </p>
              </section>
            )}

            {experiences.length > 0 && (
              <section>
                {renderHeading(isPage2 ? 'Work History (Cont.)' : 'Work History')}
                {experiences.map((exp, idx) => (
                  <PreviewExperienceItem key={idx} experience={exp} template={template} />
                ))}
              </section>
            )}
          </div>

          {/* Right Column (50%) */}
          <div className="flex flex-col gap-6">
            {education.length > 0 && (
              <section>
                {renderHeading('Education & Credentials')}
                {education.map((edu, idx) => (
                  <PreviewEducationItem key={idx} education={edu} template={template} />
                ))}
              </section>
            )}

            {skills.length > 0 && (
              <section>
                {renderHeading('Technical & Core Competencies')}
                <PreviewSkillsBlock skills={skills} template={template} variant="chips" />
              </section>
            )}
          </div>
        </div>

        <PreviewPageFooter
          pageNumber={pageNumber}
          totalPages={totalPages}
          fullName={personalInfo.fullName}
        />
      </div>
    );
  }

  // -------------------------------------------------------------
  // LAYOUT 5: Executive Minimalist Grid
  // -------------------------------------------------------------
  if (layoutId === 'executive-grid') {
    return (
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-8">
        {!isPage2 ? (
          <header className="border-b-2 pb-5 mb-6 flex items-start justify-between gap-4" style={{ borderColor: template.accentColorHex }}>
            <div className="flex items-center gap-4">
              {profileImageNode}
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                  {personalInfo.fullName || 'Candidate Name'}
                </h1>
                {personalInfo.professionalTitle && (
                  <p
                    className="text-xs font-bold uppercase tracking-widest mt-0.5"
                    style={{ color: template.accentColorHex }}
                  >
                    {personalInfo.professionalTitle}
                  </p>
                )}
                {personalInfo.summary && (
                  <p className="text-xs text-slate-600 mt-2 max-w-xl leading-relaxed">
                    {personalInfo.summary}
                  </p>
                )}
              </div>
            </div>

            <div className="hidden sm:block text-right">
              <PreviewContactBlock
                email={personalInfo.email}
                phone={personalInfo.phone}
                location={personalInfo.location}
                website={personalInfo.website}
                linkedin={personalInfo.linkedin}
                additionalFields={personalInfo.additionalFields}
                template={template}
                variant="vertical"
              />
            </div>
          </header>
        ) : (
          <PreviewRunningHeader
            fullName={personalInfo.fullName}
            template={template}
            pageNumber={pageNumber}
            totalPages={totalPages}
          />
        )}

        {/* Dual Structured Columns with divider rule */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-8 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          {/* Main Experience Column (60%) */}
          <div className="md:col-span-7 md:pr-6 flex flex-col gap-6">
            {experiences.length > 0 && (
              <section>
                {renderHeading(isPage2 ? 'Executive Experience (Cont.)' : 'Executive Experience')}
                {experiences.map((exp, idx) => (
                  <PreviewExperienceItem key={idx} experience={exp} template={template} />
                ))}
              </section>
            )}
          </div>

          {/* Credentials Column (40%) */}
          <div className="md:col-span-5 md:pl-6 pt-6 md:pt-0 flex flex-col gap-6">
            <div className="sm:hidden">
              {renderHeading('Contact Information')}
              <PreviewContactBlock
                email={personalInfo.email}
                phone={personalInfo.phone}
                location={personalInfo.location}
                website={personalInfo.website}
                linkedin={personalInfo.linkedin}
                additionalFields={personalInfo.additionalFields}
                template={template}
              />
            </div>

            {skills.length > 0 && (
              <section>
                {renderHeading('Key Competencies')}
                <PreviewSkillsBlock skills={skills} template={template} />
              </section>
            )}

            {education.length > 0 && (
              <section>
                {renderHeading('Academic Background')}
                {education.map((edu, idx) => (
                  <PreviewEducationItem key={idx} education={edu} template={template} />
                ))}
              </section>
            )}
          </div>
        </div>

        <PreviewPageFooter
          pageNumber={pageNumber}
          totalPages={totalPages}
          fullName={personalInfo.fullName}
        />
      </div>
    );
  }

  // -------------------------------------------------------------
  // LAYOUT 6: Creative Modular Cards (Block Containers)
  // -------------------------------------------------------------
  if (layoutId === 'creative-blocks') {
    return (
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-8 bg-slate-50/50">
        {!isPage2 ? (
          <header className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs mb-6 flex flex-col sm:flex-row items-center gap-4">
            {profileImageNode}
            <div className="flex-1 text-center sm:text-left">
              <h1
                className="text-2xl font-black tracking-tight"
                style={{ color: template.accentColorHex }}
              >
                {personalInfo.fullName || 'Candidate Name'}
              </h1>
              {personalInfo.professionalTitle && (
                <p className="text-xs font-semibold text-slate-700 mt-0.5">
                  {personalInfo.professionalTitle}
                </p>
              )}
              {personalInfo.summary && (
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {personalInfo.summary}
                </p>
              )}
            </div>
          </header>
        ) : (
          <PreviewRunningHeader
            fullName={personalInfo.fullName}
            template={template}
            pageNumber={pageNumber}
            totalPages={totalPages}
          />
        )}

        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Left Block Cards (40%) */}
          <div className="md:col-span-5 flex flex-col gap-5">
            {!isPage2 && (
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                {renderHeading('Contact Channels')}
                <PreviewContactBlock
                  email={personalInfo.email}
                  phone={personalInfo.phone}
                  location={personalInfo.location}
                  website={personalInfo.website}
                  linkedin={personalInfo.linkedin}
                  additionalFields={personalInfo.additionalFields}
                  template={template}
                />
              </div>
            )}

            {skills.length > 0 && (
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                {renderHeading('Skill Sets')}
                <PreviewSkillsBlock skills={skills} template={template} variant="chips" />
              </div>
            )}

            {education.length > 0 && (
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                {renderHeading('Education')}
                {education.map((edu, idx) => (
                  <PreviewEducationItem key={idx} education={edu} template={template} />
                ))}
              </div>
            )}
          </div>

          {/* Right Experience Cards (60%) */}
          <div className="md:col-span-7 flex flex-col gap-5">
            {experiences.length > 0 && (
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex-1">
                {renderHeading(isPage2 ? 'Career Experience (Cont.)' : 'Career Experience')}
                {experiences.map((exp, idx) => (
                  <PreviewExperienceItem key={idx} experience={exp} template={template} />
                ))}
              </div>
            )}
          </div>
        </div>

        <PreviewPageFooter
          pageNumber={pageNumber}
          totalPages={totalPages}
          fullName={personalInfo.fullName}
        />
      </div>
    );
  }

  // -------------------------------------------------------------
  // LAYOUT 7: Classic ATS Single Column (Default)
  // -------------------------------------------------------------
  return (
    <div className="flex-1 flex flex-col justify-between p-6 sm:p-9">
      {!isPage2 ? (
        <header className="text-center pb-6 border-b border-slate-200 mb-6">
          {profileImageNode && <div className="flex justify-center mb-3">{profileImageNode}</div>}
          <h1
            className="text-2xl sm:text-3xl font-black tracking-tight mb-1"
            style={{ color: template.accentColorHex }}
          >
            {personalInfo.fullName || 'Candidate Name'}
          </h1>
          {personalInfo.professionalTitle && (
            <p className="text-xs sm:text-sm font-semibold text-slate-700 uppercase tracking-wider mb-2.5">
              {personalInfo.professionalTitle}
            </p>
          )}

          <div className="flex justify-center">
            <PreviewContactBlock
              email={personalInfo.email}
              phone={personalInfo.phone}
              location={personalInfo.location}
              website={personalInfo.website}
              linkedin={personalInfo.linkedin}
              additionalFields={personalInfo.additionalFields}
              template={template}
              variant="horizontal"
            />
          </div>
        </header>
      ) : (
        <PreviewRunningHeader
          fullName={personalInfo.fullName}
          template={template}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      )}

      <div className="flex-1 flex flex-col gap-6">
        {!isPage2 && personalInfo.summary && (
          <section>
            {renderHeading('Professional Summary')}
            <p className="text-xs text-slate-700 leading-relaxed text-justify">
              {personalInfo.summary}
            </p>
          </section>
        )}

        {experiences.length > 0 && (
          <section>
            {renderHeading(isPage2 ? 'Professional Experience (Cont.)' : 'Professional Experience')}
            {experiences.map((exp, idx) => (
              <PreviewExperienceItem key={idx} experience={exp} template={template} />
            ))}
          </section>
        )}

        {education.length > 0 && (
          <section>
            {renderHeading('Education')}
            {education.map((edu, idx) => (
              <PreviewEducationItem key={idx} education={edu} template={template} />
            ))}
          </section>
        )}

        {skills.length > 0 && (
          <section>
            {renderHeading('Skills & Competencies')}
            <PreviewSkillsBlock skills={skills} template={template} />
          </section>
        )}
      </div>

      <PreviewPageFooter
        pageNumber={pageNumber}
        totalPages={totalPages}
        fullName={personalInfo.fullName}
      />
    </div>
  );
};

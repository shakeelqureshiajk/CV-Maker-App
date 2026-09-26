import {
  CVFormData,
  CVExperience,
  CVEducation,
  CVSkillCategory,
  LayoutFormatId,
  PageCountMode,
} from '../types';

/**
 * Standard US Letter printable height capacity in typographic points.
 * 11 inches = 792 points.
 * Standard margins (0.5 inch / 36pt top + 36pt bottom) = 72pt.
 * Total printable vertical height = 720 points.
 * We reserve ~45-50pt buffer for breathing room and aesthetic spacing,
 * giving a usable single-page capacity of ~670 points.
 */
export const US_LETTER_PAGE_CAPACITY_PT = 670;

export interface ContentCapacityDetails {
  fitsOnSinglePage: boolean;
  fillPercentage: number;
  contentHeightPt: number;
  pageCapacityPt: number;
  overflowReason?: string;
  isMultiPage: boolean;
  page1Exp: CVExperience[];
  page2Exp: CVExperience[];
  page1Edu: CVEducation[];
  page2Edu: CVEducation[];
  page1Skills: CVSkillCategory[];
  page2Skills: CVSkillCategory[];
}

/**
 * Calculates estimated height in points for an experience entry.
 */
export function estimateExperienceItemHeight(
  exp: CVExperience,
  isTwoColumn: boolean = false
): number {
  const charsPerLine = isTwoColumn ? 56 : 84;
  // Role, Company, Location, Date row + margins
  let height = 34;

  const bullets = exp.bullets || [];
  for (const bullet of bullets) {
    if (!bullet.trim()) continue;
    const lines = Math.max(1, Math.ceil(bullet.length / charsPerLine));
    height += lines * 14 + 4; // 14pt per line + 4pt bullet spacing
  }

  // Margin bottom
  height += 12;
  return height;
}

/**
 * Calculates estimated height in points for an education entry.
 */
export function estimateEducationItemHeight(
  edu: CVEducation,
  isTwoColumn: boolean = false
): number {
  const charsPerLine = isTwoColumn ? 56 : 84;
  // Degree, School, Location, Date row + margins
  let height = 30;

  const bullets = edu.bullets || edu.highlights || [];
  for (const bullet of bullets) {
    if (!bullet.trim()) continue;
    const lines = Math.max(1, Math.ceil(bullet.length / charsPerLine));
    height += lines * 13 + 3;
  }

  // Margin bottom
  height += 10;
  return height;
}

/**
 * Calculates estimated height in points for skill categories.
 */
export function estimateSkillsHeight(
  skills: CVSkillCategory[],
  isTwoColumn: boolean = false
): number {
  if (!skills || skills.length === 0) return 0;
  let height = 26; // Section title

  const itemsPerRow = isTwoColumn ? 2 : 4;
  for (const cat of skills) {
    height += 18; // Category name
    const rows = Math.max(1, Math.ceil(cat.skills.length / itemsPerRow));
    height += rows * 18 + 6;
  }
  return height;
}

/**
 * Calculates total estimated height of all sections for a given layout format.
 */
export function estimateTotalContentHeight(
  cvData: CVFormData,
  layoutId: LayoutFormatId = 'two-column-sidebar'
): {
  totalHeightPt: number;
  sidebarHeightPt: number;
  mainHeightPt: number;
  headerHeightPt: number;
  summaryHeightPt: number;
  isTwoColumn: boolean;
} {
  const { personalInfo, experiences, education, skills } = cvData;
  const isTwoCol =
    layoutId === 'two-column-sidebar' ||
    layoutId === 'two-column-right-sidebar' ||
    layoutId === 'two-column-banner' ||
    layoutId === 'two-column-split' ||
    layoutId === 'executive-grid';

  // 1. Profile photo height
  let photoHeight = 0;
  if (personalInfo.profileImageUrl) {
    if (personalInfo.profileImageSize === 'small') photoHeight = 55;
    else if (personalInfo.profileImageSize === 'large') photoHeight = 105;
    else photoHeight = 80;
  }

  // 2. Contact details count
  const contactFields = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location,
    personalInfo.website,
    personalInfo.linkedin,
  ].filter(Boolean).length;
  const additionalFields = (personalInfo.additionalFields || []).length;
  const totalContactCount = contactFields + additionalFields;

  // 3. Header / Personal Info
  let headerHeightPt = 0;
  if (layoutId === 'single-column') {
    headerHeightPt = 50 + (photoHeight > 0 ? photoHeight + 10 : 0);
    headerHeightPt += Math.ceil(totalContactCount / 3) * 16 + 14;
  } else if (layoutId === 'two-column-banner' || layoutId === 'two-column-split' || layoutId === 'executive-grid') {
    headerHeightPt = 75 + (photoHeight > 0 ? 30 : 0);
    headerHeightPt += Math.ceil(totalContactCount / 3) * 16 + 14;
  } else {
    // Two-column sidebar: Name/title is in main or sidebar
    headerHeightPt = 60;
  }

  // 4. Summary height
  let summaryHeightPt = 0;
  if (personalInfo.summary && personalInfo.summary.trim()) {
    const charsPerLine = isTwoCol ? 56 : 85;
    const lines = Math.max(1, Math.ceil(personalInfo.summary.length / charsPerLine));
    summaryHeightPt = 24 + lines * 14 + 12; // Title + text + margin
  }

  // 5. Experience items height
  let experiencesHeightPt = 0;
  if (experiences && experiences.length > 0) {
    experiencesHeightPt = 26; // Section Title
    for (const exp of experiences) {
      experiencesHeightPt += estimateExperienceItemHeight(exp, isTwoCol);
    }
  }

  // 6. Education items height
  let educationHeightPt = 0;
  if (education && education.length > 0) {
    educationHeightPt = 26; // Section Title
    for (const edu of education) {
      educationHeightPt += estimateEducationItemHeight(edu, isTwoCol);
    }
  }

  // 7. Skills height
  const skillsHeightPt = estimateSkillsHeight(skills, isTwoCol);

  // Layout specific distribution
  let sidebarHeightPt = 0;
  let mainHeightPt = 0;
  let totalHeightPt = 0;

  if (layoutId === 'two-column-sidebar' || layoutId === 'two-column-right-sidebar') {
    // Sidebar holds photo + contact details + skills
    sidebarHeightPt = photoHeight + 20 + totalContactCount * 18 + skillsHeightPt + 24;
    // Main column holds header + summary + experiences + education
    mainHeightPt = headerHeightPt + summaryHeightPt + experiencesHeightPt + educationHeightPt;
    totalHeightPt = Math.max(sidebarHeightPt, mainHeightPt);
  } else if (layoutId === 'two-column-banner') {
    // Banner across top, Column 1 = summary + experiences, Column 2 = education + skills
    const col1 = summaryHeightPt + experiencesHeightPt;
    const col2 = educationHeightPt + skillsHeightPt;
    mainHeightPt = Math.max(col1, col2);
    sidebarHeightPt = col2;
    totalHeightPt = headerHeightPt + mainHeightPt;
  } else if (layoutId === 'two-column-split') {
    // 50/50 split
    const col1 = summaryHeightPt + experiencesHeightPt;
    const col2 = educationHeightPt + skillsHeightPt;
    totalHeightPt = headerHeightPt + Math.max(col1, col2);
  } else if (layoutId === 'executive-grid') {
    const col1 = experiencesHeightPt;
    const col2 = summaryHeightPt + educationHeightPt + skillsHeightPt;
    totalHeightPt = headerHeightPt + Math.max(col1, col2);
  } else {
    // Single column or linear blocks
    totalHeightPt =
      headerHeightPt +
      summaryHeightPt +
      experiencesHeightPt +
      educationHeightPt +
      skillsHeightPt;
  }

  return {
    totalHeightPt,
    sidebarHeightPt,
    mainHeightPt,
    headerHeightPt,
    summaryHeightPt,
    isTwoColumn: isTwoCol,
  };
}

/**
 * Evaluates whether CV content fits on a single page,
 * and if not, accurately partitions it across Page 1 and Page 2.
 *
 * Core Directive: ONLY add a new page when the content is not fitting on the current page.
 */
export function partitionCVContent(
  cvData: CVFormData,
  layoutId: LayoutFormatId = 'two-column-sidebar',
  pageMode: PageCountMode = 'auto'
): ContentCapacityDetails {
  const { experiences = [], education = [], skills = [] } = cvData;
  const capacityPt = US_LETTER_PAGE_CAPACITY_PT;

  const heightMetrics = estimateTotalContentHeight(cvData, layoutId);
  const totalContentHeight = heightMetrics.totalHeightPt;

  // Single page fit determination
  const fitsOnSinglePage = totalContentHeight <= capacityPt;
  const fillPercentage = Math.round((totalContentHeight / capacityPt) * 100);

  // Determine if multi-page should be active:
  // - '1-page': strictly single page (never add page 2)
  // - '2-page': user explicitly requested 2-page extended CV
  // - 'auto': ONLY add new page when the content is NOT fitting on current page!
  let isMultiPage = false;
  if (pageMode === '1-page') {
    isMultiPage = false;
  } else if (pageMode === '2-page') {
    isMultiPage = true;
  } else {
    // 'auto' mode: Strictly single page if it fits! Only add page 2 when content exceeds capacity.
    isMultiPage = !fitsOnSinglePage;
  }

  // If single page: all content is on page 1, page 2 is empty
  if (!isMultiPage) {
    return {
      fitsOnSinglePage: true,
      fillPercentage,
      contentHeightPt: totalContentHeight,
      pageCapacityPt: capacityPt,
      isMultiPage: false,
      page1Exp: experiences,
      page2Exp: [],
      page1Edu: education,
      page2Edu: [],
      page1Skills: skills,
      page2Skills: [],
    };
  }

  // Multi-page partitioning:
  // Pack Page 1 comfortably to capacity, then flow remaining sections onto Page 2.
  let page1Exp: CVExperience[] = [];
  let page2Exp: CVExperience[] = [];
  let page1Edu: CVEducation[] = [];
  let page2Edu: CVEducation[] = [];
  let page1Skills: CVSkillCategory[] = skills;
  let page2Skills: CVSkillCategory[] = [];

  const isTwoCol = heightMetrics.isTwoColumn;

  if (layoutId === 'two-column-sidebar' || layoutId === 'two-column-right-sidebar') {
    // In sidebar layout, main column holds Header + Summary + Experiences + Education
    let currentMainPt = heightMetrics.headerHeightPt + heightMetrics.summaryHeightPt;
    const maxMainP1Pt = capacityPt;

    // Add experiences to Page 1 as long as they fit
    let splitExpAt = experiences.length;
    if (experiences.length > 0) {
      currentMainPt += 26; // Experience Section title
      for (let i = 0; i < experiences.length; i++) {
        const expH = estimateExperienceItemHeight(experiences[i], isTwoCol);
        // Ensure at least 1 experience on page 1, but don't overflow if there are more
        if (i === 0 || currentMainPt + expH <= maxMainP1Pt) {
          page1Exp.push(experiences[i]);
          currentMainPt += expH;
        } else {
          splitExpAt = i;
          break;
        }
      }
      page2Exp = experiences.slice(splitExpAt);
    }

    // Check if Education fits on Page 1
    if (page2Exp.length === 0 && education.length > 0) {
      const eduTitlePt = 26;
      let splitEduAt = education.length;
      if (currentMainPt + eduTitlePt + 40 <= maxMainP1Pt) {
        currentMainPt += eduTitlePt;
        for (let i = 0; i < education.length; i++) {
          const eduH = estimateEducationItemHeight(education[i], isTwoCol);
          if (currentMainPt + eduH <= maxMainP1Pt) {
            page1Edu.push(education[i]);
            currentMainPt += eduH;
          } else {
            splitEduAt = i;
            break;
          }
        }
        page2Edu = education.slice(splitEduAt);
      } else {
        page1Edu = [];
        page2Edu = education;
      }
    } else {
      // If experiences already overflowed to page 2, all education goes to page 2
      page1Edu = [];
      page2Edu = education;
    }

    // If sidebar skills exceed capacity, split skills across page 1 and page 2 sidebars
    if (skills.length > 2 && heightMetrics.sidebarHeightPt > capacityPt) {
      page1Skills = skills.slice(0, 2);
      page2Skills = skills.slice(2);
    } else {
      page1Skills = skills;
      page2Skills = [];
    }
  } else {
    // Linear single-column or banner layouts
    let currentPt = heightMetrics.headerHeightPt + heightMetrics.summaryHeightPt;
    const maxP1Pt = capacityPt;

    // Experiences
    if (experiences.length > 0) {
      currentPt += 26; // Experience Section title
      let splitExpAt = experiences.length;
      for (let i = 0; i < experiences.length; i++) {
        const expH = estimateExperienceItemHeight(experiences[i], false);
        if (i === 0 || currentPt + expH <= maxP1Pt) {
          page1Exp.push(experiences[i]);
          currentPt += expH;
        } else {
          splitExpAt = i;
          break;
        }
      }
      page2Exp = experiences.slice(splitExpAt);
    }

    // Education
    if (page2Exp.length === 0 && education.length > 0) {
      let splitEduAt = education.length;
      if (currentPt + 26 + 40 <= maxP1Pt) {
        currentPt += 26;
        for (let i = 0; i < education.length; i++) {
          const eduH = estimateEducationItemHeight(education[i], false);
          if (currentPt + eduH <= maxP1Pt) {
            page1Edu.push(education[i]);
            currentPt += eduH;
          } else {
            splitEduAt = i;
            break;
          }
        }
        page2Edu = education.slice(splitEduAt);
      } else {
        page1Edu = [];
        page2Edu = education;
      }
    } else {
      page1Edu = [];
      page2Edu = education;
    }

    // Skills
    if (page2Exp.length === 0 && page2Edu.length === 0) {
      const skillsH = estimateSkillsHeight(skills, false);
      if (currentPt + skillsH <= maxP1Pt) {
        page1Skills = skills;
        page2Skills = [];
      } else {
        const splitSkillsAt = Math.max(1, Math.floor(skills.length / 2));
        page1Skills = skills.slice(0, splitSkillsAt);
        page2Skills = skills.slice(splitSkillsAt);
      }
    } else {
      // If previous sections pushed to page 2, keep skills on page 2
      page1Skills = [];
      page2Skills = skills;
    }
  }

  // Overflow explanation for UI tooltips
  const overflowReason = `Content volume (${fillPercentage}%) exceeds single-page capacity (${capacityPt}pt). Page 2 was automatically created.`;

  return {
    fitsOnSinglePage: false,
    fillPercentage,
    contentHeightPt: totalContentHeight,
    pageCapacityPt: capacityPt,
    overflowReason,
    isMultiPage: true,
    page1Exp,
    page2Exp,
    page1Edu,
    page2Edu,
    page1Skills,
    page2Skills,
  };
}

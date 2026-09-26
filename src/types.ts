export type ProfilePictureShape = 'circle' | 'rounded' | 'square';
export type ProfilePictureSize = 'small' | 'medium' | 'large';

export interface AdditionalPersonalField {
  id: string;
  label: string;
  value: string;
  iconType?: string;
}

export interface PersonalInfo {
  fullName: string;
  professionalTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  summary: string;
  profileImageUrl: string;
  profileImageShape?: ProfilePictureShape;
  profileImageSize?: ProfilePictureSize;
  additionalFields?: AdditionalPersonalField[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  location: string;
  startDate: string;
  endDate: string;
  highlights: string[];
  bullets?: string[];
}

export type CVExperience = ExperienceItem;
export type CVEducation = EducationItem;
export type CVSkillCategory = SkillCategory;
export type CustomField = AdditionalPersonalField;

export interface SkillCategory {
  id: string;
  name: string;
  skills: string[];
}

export type LayoutFormatId =
  | 'two-column-sidebar'
  | 'two-column-right-sidebar'
  | 'two-column-banner'
  | 'two-column-split'
  | 'executive-grid'
  | 'creative-blocks'
  | 'single-column';

export type PageCountMode = 'auto' | '1-page' | '2-page';

export interface LayoutFormatConfig {
  id: LayoutFormatId;
  name: string;
  tagline: string;
  badge: string;
  description: string;
  sidebarPosition: 'left' | 'right' | 'none';
  sidebarWidthPt: number;
  mainWidthPt: number;
  hasHeaderBanner: boolean;
  supportsMultiPage: boolean;
}

export type DocumentTemplateId =
  | 'modern-executive'
  | 'classic-academic'
  | 'tech-minimalist'
  | 'creative-elegant'
  | 'nordic-crisp';

export interface DocumentTemplateConfig {
  id: DocumentTemplateId;
  name: string;
  tagline: string;
  fontBadge: string;
  category: 'Executive' | 'Academic' | 'Technical' | 'Creative' | 'Clean';
  bestFor: string;
  primaryFont: string;
  secondaryFont: string;
  fontFamilyCSS: string;
  accentColorHex: string;
  accentColorRGB: { red: number; green: number; blue: number };
  secondaryColorHex: string;
  secondaryColorRGB: { red: number; green: number; blue: number };
  bodyColorHex: string;
  bodyColorRGB: { red: number; green: number; blue: number };
  sidebarBgHex: string;
  sidebarBgRGB: { red: number; green: number; blue: number };
  headerAlignment: 'CENTER' | 'START';
  sectionHeaderUppercase: boolean;
  sectionDivider: 'line' | 'subtle' | 'none';
  titleSize: number;
  subtitleSize: number;
  heading1Size: number;
  heading2Size: number;
  bodySize: number;
  spacingMultiplier: number;
}

export interface CVFormData {
  personalInfo: PersonalInfo;
  experiences: ExperienceItem[];
  education: EducationItem[];
  skills: SkillCategory[];
  templateId?: DocumentTemplateId;
  layoutId?: LayoutFormatId;
  pageCountMode?: PageCountMode;
}

export interface GenerationResult {
  success: boolean;
  documentId?: string;
  docUrl?: string;
  title?: string;
  error?: string;
  imageInserted?: boolean;
  templateUsed?: string;
  layoutUsed?: string;
}

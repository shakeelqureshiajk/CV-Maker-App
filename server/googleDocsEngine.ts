/**
 * Google Docs Generation Engine
 *
 * Implements high-fidelity CV generation using the Google Docs REST API.
 * Supports:
 * - 7 Canva-inspired layouts (sidebar left, sidebar right, banner split, 50/50 dual column, executive grid, creative blocks, ATS single column)
 * - Multi-page document generation (Auto, 1-Page condensed resume, 2-Page extended CV) with native page breaks and running headers
 * - Custom Profile Picture shapes (circle, rounded, square) and sizes (small, medium, large)
 * - Dynamic custom fields in Personal Details
 * - Document styling matching curated typography, palettes, and spacing
 */

import {
  CVFormData,
  CVExperience,
  CVEducation,
  CVSkillCategory,
  DocumentTemplateConfig,
  LayoutFormatConfig,
  DocumentTemplateId,
  LayoutFormatId,
} from '../src/types';
import { getTemplateConfig } from '../src/data/templates';
import { getLayoutConfig } from '../src/data/layouts';
import { partitionCVContent } from '../src/utils/pagination';

export interface GenerationOutput {
  success: boolean;
  documentId: string;
  docUrl: string;
  title: string;
  imageInserted: boolean;
  templateUsed: string;
  layoutUsed: string;
  pageCount?: number;
}

interface StyleSpan {
  startIndex: number;
  endIndex: number;
  bold?: boolean;
  italic?: boolean;
  fontSize?: number;
  textColor?: { red: number; green: number; blue: number };
  fontFamily?: string;
}

interface ParagraphSpan {
  startIndex: number;
  endIndex: number;
  alignment?: 'START' | 'CENTER' | 'END' | 'JUSTIFIED';
  spaceAbove?: number;
  spaceBelow?: number;
  styleType?: string;
  borderBottom?: any;
}

interface BulletSpan {
  startIndex: number;
  endIndex: number;
}

interface CellBuilder {
  fullText: string;
  textStyles: StyleSpan[];
  paragraphStyles: ParagraphSpan[];
  bulletSpans: BulletSpan[];
  appendParagraph: (text: string, tOpt?: any, pOpt?: any) => void;
  appendHeading: (title: string, tOpt?: any, pOpt?: any) => void;
}

function createCellBuilder(tmpl: DocumentTemplateConfig): CellBuilder {
  let text = '';
  const tStyles: StyleSpan[] = [];
  const pStyles: ParagraphSpan[] = [];
  const bSpans: BulletSpan[] = [];

  return {
    get fullText() {
      return text;
    },
    textStyles: tStyles,
    paragraphStyles: pStyles,
    bulletSpans: bSpans,
    appendParagraph(pText: string, tOpt?: any, pOpt?: any) {
      const start = text.length;
      text += pText + '\n';
      const end = text.length;

      tStyles.push({
        startIndex: start,
        endIndex: end,
        bold: tOpt?.bold ?? false,
        italic: tOpt?.italic ?? false,
        fontSize: tOpt?.fontSize ?? tmpl.bodySize,
        textColor: tOpt?.textColor ?? tmpl.bodyColorRGB,
        fontFamily: tOpt?.fontFamily ?? tmpl.primaryFont,
      });

      pStyles.push({
        startIndex: start,
        endIndex: end,
        spaceAbove: pOpt?.spaceAbove ?? 0,
        spaceBelow: pOpt?.spaceBelow ?? Math.round(3 * tmpl.spacingMultiplier),
        alignment: pOpt?.alignment ?? 'START',
      });
    },
    appendHeading(headingTitle: string, tOpt?: any, pOpt?: any) {
      const titleText = tmpl.sectionHeaderUppercase
        ? headingTitle.toUpperCase()
        : headingTitle;
      const start = text.length;
      text += titleText + '\n';
      const end = text.length;

      tStyles.push({
        startIndex: start,
        endIndex: end,
        bold: true,
        fontSize: tOpt?.fontSize ?? tmpl.heading1Size,
        textColor: tOpt?.textColor ?? tmpl.accentColorRGB,
        fontFamily: tOpt?.fontFamily ?? tmpl.primaryFont,
      });

      pStyles.push({
        startIndex: start,
        endIndex: end,
        spaceAbove: pOpt?.spaceAbove ?? 7,
        spaceBelow: pOpt?.spaceBelow ?? 3,
        alignment: pOpt?.alignment ?? 'START',
      });
    },
  };
}

/**
 * Main entry point for generating a Google Doc CV
 */
export async function generateGoogleDocCV(
  cvData: CVFormData,
  accessToken: string,
  profileImageUrl?: string,
  templateId?: string,
  layoutId?: string
): Promise<GenerationOutput> {
  const chosenTemplateId = (templateId || cvData.templateId || 'modern-executive') as DocumentTemplateId;
  const chosenLayoutId = (layoutId || cvData.layoutId || 'two-column-sidebar') as LayoutFormatId;

  const tmpl = getTemplateConfig(chosenTemplateId);
  const layout = getLayoutConfig(chosenLayoutId);

  // If user selected a two-column format, generate two-column layout with table primitives
  if (chosenLayoutId !== 'single-column') {
    try {
      return await generateTwoColumnDoc(cvData, accessToken, profileImageUrl, tmpl, layout);
    } catch (twoColErr) {
      console.warn('Two-column formatting warning, falling back to single-column:', twoColErr);
      return await generateSingleColumnDoc(cvData, accessToken, profileImageUrl, tmpl, layout);
    }
  }

  return await generateSingleColumnDoc(cvData, accessToken, profileImageUrl, tmpl, layout);
}

/**
 * Helper to determine profile image size in points for Google Docs
 */
function getImageSizePt(size?: 'small' | 'medium' | 'large', isBanner = false): number {
  if (isBanner) {
    switch (size) {
      case 'small':
        return 50;
      case 'large':
        return 80;
      case 'medium':
      default:
        return 65;
    }
  }
  switch (size) {
    case 'small':
      return 56;
    case 'large':
      return 92;
    case 'medium':
    default:
      return 72;
  }
}

/**
 * Generates 2-Column layouts in Google Docs using native table primitives
 * Supports multi-page pagination with running headers and synchronized dual tables across pages.
 */
async function generateTwoColumnDoc(
  cvData: CVFormData,
  accessToken: string,
  profileImageUrl: string | undefined,
  tmpl: DocumentTemplateConfig,
  layout: LayoutFormatConfig
): Promise<GenerationOutput> {
  const { personalInfo, experiences, education, skills } = cvData;
  const docTitle = `${personalInfo.fullName || 'Candidate'} - Curriculum Vitae (${layout.name} • ${tmpl.name})`;

  // Determine multi-page status and partition content:
  // Core rule: ONLY add new page when the content is not fitting on current page!
  const pageMode = cvData.pageCountMode || 'auto';
  const partition = partitionCVContent(cvData, layout.id, pageMode);
  const isMultiPage = partition.isMultiPage;

  const page1Exp = partition.page1Exp;
  const page2Exp = partition.page2Exp;
  const page1Edu = partition.page1Edu;
  const page2Edu = partition.page2Edu;
  const page1Skills = partition.page1Skills;
  const page2Skills = partition.page2Skills;

  // 1. Create Document
  const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title: docTitle }),
  });

  if (!createRes.ok) {
    const err = await createRes.text();
    throw new Error(`Failed to create Google Doc: ${createRes.status} ${err}`);
  }

  const createdDoc = await createRes.json();
  const documentId = createdDoc.documentId;
  const docUrl = `https://docs.google.com/document/d/${documentId}/edit`;

  // 2. Setup Step 1: Insert Header Banner (if applicable) & Table 1
  const setupRequests: any[] = [];
  let tableInsertIndex = 1;

  if (layout.hasHeaderBanner) {
    const bannerText = `${personalInfo.fullName || 'Candidate Name'}\n${personalInfo.professionalTitle || ''}\n`;
    setupRequests.push({
      insertText: {
        location: { index: 1 },
        text: bannerText,
      },
    });

    setupRequests.push({
      updateTextStyle: {
        range: { startIndex: 1, endIndex: 1 + (personalInfo.fullName?.length || 14) },
        textStyle: {
          bold: true,
          fontSize: { magnitude: tmpl.titleSize, unit: 'PT' },
          foregroundColor: { color: { rgbColor: tmpl.accentColorRGB } },
          weightedFontFamily: { fontFamily: tmpl.primaryFont, weight: 700 },
        },
        fields: 'bold,fontSize,foregroundColor,weightedFontFamily',
      },
    });

    tableInsertIndex = 1 + bannerText.length;
  }

  // Insert Table 1 (1 row x 2 columns)
  setupRequests.push({
    insertTable: {
      rows: 1,
      columns: 2,
      location: { index: tableInsertIndex },
    },
  });

  const initRes = await fetch(
    `https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requests: setupRequests }),
    }
  );

  if (!initRes.ok) {
    const err = await initRes.text();
    throw new Error(`Failed to initialize Table 1: ${err}`);
  }

  // 3. If Multi-Page: Insert Page Break, Running Header, and Table 2
  if (isMultiPage) {
    // Get doc structure to find table 1 end index
    const getDocForBreakRes = await fetch(
      `https://docs.googleapis.com/v1/documents/${documentId}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );
    const docData1 = await getDocForBreakRes.json();
    const table1Elem = docData1.body?.content?.find((el: any) => el.table);
    const table1EndIndex = table1Elem.endIndex;

    const runningHeaderText = `${personalInfo.fullName || 'Candidate'} • Curriculum Vitae — Page 2 of 2\n`;

    const page2Setup: any[] = [
      {
        insertPageBreak: {
          location: { index: table1EndIndex },
        },
      },
      {
        insertText: {
          location: { index: table1EndIndex + 1 },
          text: runningHeaderText,
        },
      },
      {
        updateTextStyle: {
          range: {
            startIndex: table1EndIndex + 1,
            endIndex: table1EndIndex + 1 + runningHeaderText.length,
          },
          textStyle: {
            bold: true,
            fontSize: { magnitude: 9, unit: 'PT' },
            foregroundColor: { color: { rgbColor: tmpl.secondaryColorRGB } },
            weightedFontFamily: { fontFamily: tmpl.primaryFont, weight: 700 },
          },
          fields: 'bold,fontSize,foregroundColor,weightedFontFamily',
        },
      },
      {
        updateParagraphStyle: {
          range: {
            startIndex: table1EndIndex + 1,
            endIndex: table1EndIndex + 1 + runningHeaderText.length,
          },
          paragraphStyle: {
            spaceAbove: { magnitude: 0, unit: 'PT' },
            spaceBelow: { magnitude: 10, unit: 'PT' },
            alignment: 'START',
          },
          fields: 'spaceAbove,spaceBelow,alignment',
        },
      },
      {
        insertTable: {
          rows: 1,
          columns: 2,
          location: { index: table1EndIndex + 1 + runningHeaderText.length },
        },
      },
    ];

    const page2Res = await fetch(
      `https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requests: page2Setup }),
      }
    );

    if (!page2Res.ok) {
      console.warn('Could not insert Page 2 table, continuing with single table:', await page2Res.text());
    }
  }

  // 4. Fetch document structure to locate exact table and cell positions
  const getDocRes = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!getDocRes.ok) {
    throw new Error('Failed to retrieve document structure after table setup');
  }

  const docStructure = await getDocRes.json();
  const tables = docStructure.body?.content?.filter((el: any) => el.table) || [];

  if (tables.length === 0) {
    throw new Error('No table elements found in document');
  }

  const table1 = tables[0];
  const table2 = isMultiPage && tables.length > 1 ? tables[1] : null;

  // Table 1 Indices
  const t1StartIndex = table1.startIndex;
  const t1Row = table1.table.tableRows[0];
  const t1Cell0 = t1Row.tableCells[0];
  const t1Cell1 = t1Row.tableCells[1];
  const t1Cell0StartIndex = t1Cell0.content?.[0]?.startIndex || t1Cell0.startIndex;
  const t1Cell1StartIndex = t1Cell1.content?.[0]?.startIndex || t1Cell1.startIndex;

  // Table 2 Indices (if multi-page)
  let t2Cell0StartIndex = 0;
  let t2Cell1StartIndex = 0;
  if (table2) {
    const t2Row = table2.table.tableRows[0];
    const t2Cell0 = t2Row.tableCells[0];
    const t2Cell1 = t2Row.tableCells[1];
    t2Cell0StartIndex = t2Cell0.content?.[0]?.startIndex || t2Cell0.startIndex;
    t2Cell1StartIndex = t2Cell1.content?.[0]?.startIndex || t2Cell1.startIndex;
  }

  // 5. Build Formatting Requests for Table 1 (and Table 2)
  const formatTableRequests: any[] = [];

  const applyTableStyling = (tblStartIdx: number) => {
    // Column 0 width
    formatTableRequests.push({
      updateTableColumnProperties: {
        tableStartLocation: { index: tblStartIdx },
        columnIndices: [0],
        tableColumnProperties: {
          widthType: 'FIXED_WIDTH',
          width: { magnitude: layout.sidebarWidthPt, unit: 'PT' },
        },
        fields: 'width,widthType',
      },
    });

    // Column 1 width
    formatTableRequests.push({
      updateTableColumnProperties: {
        tableStartLocation: { index: tblStartIdx },
        columnIndices: [1],
        tableColumnProperties: {
          widthType: 'FIXED_WIDTH',
          width: { magnitude: layout.mainWidthPt, unit: 'PT' },
        },
        fields: 'width,widthType',
      },
    });

    // Clear default borders
    formatTableRequests.push({
      updateTableCellStyle: {
        tableStartLocation: { index: tblStartIdx },
        tableCellStyle: {
          borderBottom: { width: { magnitude: 0, unit: 'PT' } },
          borderTop: { width: { magnitude: 0, unit: 'PT' } },
          borderLeft: { width: { magnitude: 0, unit: 'PT' } },
          borderRight: { width: { magnitude: 0, unit: 'PT' } },
          paddingTop: { magnitude: 8, unit: 'PT' },
          paddingBottom: { magnitude: 8, unit: 'PT' },
          paddingLeft: { magnitude: 10, unit: 'PT' },
          paddingRight: { magnitude: 10, unit: 'PT' },
        },
        fields: 'borderBottom,borderTop,borderLeft,borderRight,paddingTop,paddingBottom,paddingLeft,paddingRight',
      },
    });

    // Sidebar Specific Styles
    if (layout.id === 'two-column-sidebar') {
      // Cell 0 has sidebar background and right divider border
      formatTableRequests.push({
        updateTableCellStyle: {
          tableRange: {
            tableCellLocation: {
              tableStartLocation: { index: tblStartIdx },
              rowIndex: 0,
              columnIndex: 0,
            },
            rowSpan: 1,
            columnSpan: 1,
          },
          tableCellStyle: {
            backgroundColor: { color: { rgbColor: tmpl.sidebarBgRGB } },
            borderRight: {
              width: { magnitude: 0.75, unit: 'PT' },
              dashStyle: 'SOLID',
              color: { rgbColor: { red: 0.82, green: 0.85, blue: 0.9 } },
            },
            paddingTop: { magnitude: 10, unit: 'PT' },
            paddingBottom: { magnitude: 10, unit: 'PT' },
            paddingLeft: { magnitude: 10, unit: 'PT' },
            paddingRight: { magnitude: 10, unit: 'PT' },
          },
          fields: 'backgroundColor,borderRight,paddingTop,paddingBottom,paddingLeft,paddingRight',
        },
      });
    } else if (layout.id === 'two-column-right-sidebar') {
      // Cell 1 has sidebar background and left divider border
      formatTableRequests.push({
        updateTableCellStyle: {
          tableRange: {
            tableCellLocation: {
              tableStartLocation: { index: tblStartIdx },
              rowIndex: 0,
              columnIndex: 1,
            },
            rowSpan: 1,
            columnSpan: 1,
          },
          tableCellStyle: {
            backgroundColor: { color: { rgbColor: tmpl.sidebarBgRGB } },
            borderLeft: {
              width: { magnitude: 0.75, unit: 'PT' },
              dashStyle: 'SOLID',
              color: { rgbColor: { red: 0.82, green: 0.85, blue: 0.9 } },
            },
            paddingTop: { magnitude: 10, unit: 'PT' },
            paddingBottom: { magnitude: 10, unit: 'PT' },
            paddingLeft: { magnitude: 10, unit: 'PT' },
            paddingRight: { magnitude: 10, unit: 'PT' },
          },
          fields: 'backgroundColor,borderLeft,paddingTop,paddingBottom,paddingLeft,paddingRight',
        },
      });
    } else if (layout.id === 'executive-grid') {
      // Cell 0 has subtle right vertical divider
      formatTableRequests.push({
        updateTableCellStyle: {
          tableRange: {
            tableCellLocation: {
              tableStartLocation: { index: tblStartIdx },
              rowIndex: 0,
              columnIndex: 0,
            },
            rowSpan: 1,
            columnSpan: 1,
          },
          tableCellStyle: {
            borderRight: {
              width: { magnitude: 0.75, unit: 'PT' },
              dashStyle: 'SOLID',
              color: { rgbColor: { red: 0.82, green: 0.85, blue: 0.9 } },
            },
          },
          fields: 'borderRight',
        },
      });
    } else if (layout.id === 'creative-blocks') {
      // Cell 0 has soft background tint
      formatTableRequests.push({
        updateTableCellStyle: {
          tableRange: {
            tableCellLocation: {
              tableStartLocation: { index: tblStartIdx },
              rowIndex: 0,
              columnIndex: 0,
            },
            rowSpan: 1,
            columnSpan: 1,
          },
          tableCellStyle: {
            backgroundColor: { color: { rgbColor: tmpl.sidebarBgRGB } },
          },
          fields: 'backgroundColor',
        },
      });
    }
  };

  // Apply to Table 1
  applyTableStyling(t1StartIndex);
  // Apply to Table 2 (if present)
  if (table2) {
    applyTableStyling(table2.startIndex);
  }

  // 6. Content Builders for Table 1 and Table 2
  const t1Col0 = createCellBuilder(tmpl);
  const t1Col1 = createCellBuilder(tmpl);
  const t2Col0 = createCellBuilder(tmpl);
  const t2Col1 = createCellBuilder(tmpl);

  // Helper to populate contact block
  const populateContactBlock = (builder: CellBuilder) => {
    builder.appendHeading('Contact');
    if (personalInfo.email) builder.appendParagraph(`✉ ${personalInfo.email}`, { fontSize: 8.5 });
    if (personalInfo.phone) builder.appendParagraph(`☎ ${personalInfo.phone}`, { fontSize: 8.5 });
    if (personalInfo.location) builder.appendParagraph(`⚲ ${personalInfo.location}`, { fontSize: 8.5 });
    if (personalInfo.website) builder.appendParagraph(`🌐 ${personalInfo.website}`, { fontSize: 8.5 });
    if (personalInfo.linkedin) builder.appendParagraph(`🔗 ${personalInfo.linkedin}`, { fontSize: 8.5 });

    if (personalInfo.additionalFields && personalInfo.additionalFields.length > 0) {
      for (const field of personalInfo.additionalFields) {
        if (field.value && field.value.trim()) {
          const prefix = field.label ? `${field.label}: ` : '';
          builder.appendParagraph(`▪ ${prefix}${field.value}`, { fontSize: 8.5 });
        }
      }
    }
  };

  // Helper to populate skills block
  const populateSkillsBlock = (builder: CellBuilder, skList: CVSkillCategory[], heading = 'Skills') => {
    if (skList.length === 0) return;
    builder.appendHeading(heading);
    for (const cat of skList) {
      builder.appendParagraph(cat.name, {
        bold: true,
        fontSize: 9,
        textColor: tmpl.secondaryColorRGB,
      }, { spaceBelow: 1, spaceAbove: 3 });
      builder.appendParagraph(cat.skills.join(', '), { fontSize: 8.5 }, { spaceBelow: 3 });
    }
  };

  // Helper to populate education block
  const populateEducationBlock = (builder: CellBuilder, eduList: CVEducation[]) => {
    if (eduList.length === 0) return;
    builder.appendHeading('Education');
    for (const edu of eduList) {
      builder.appendParagraph(`${edu.degree || 'Degree'} — ${edu.school || ''}`, {
        bold: true,
        fontSize: 9,
      }, { spaceBelow: 1 });

      builder.appendParagraph(`${edu.startDate} – ${edu.endDate}`, {
        italic: true,
        fontSize: 8.5,
        textColor: tmpl.secondaryColorRGB,
      }, { spaceBelow: 3 });

      if (edu.location) {
        builder.appendParagraph(edu.location, { italic: true, fontSize: 8 });
      }

      if (edu.bullets && edu.bullets.length > 0) {
        for (const b of edu.bullets) {
          if (b.trim()) {
            builder.appendParagraph(`• ${b.trim()}`, { fontSize: 8 });
          }
        }
      }
    }
  };

  // Helper to populate experiences block
  const populateExperienceBlock = (builder: CellBuilder, expList: CVExperience[], heading = 'Experience') => {
    if (expList.length === 0) return;
    builder.appendHeading(heading);
    for (const exp of expList) {
      builder.appendParagraph(`${exp.role || 'Position'} — ${exp.company || ''}`, {
        bold: true,
        fontSize: tmpl.heading2Size,
      }, { spaceBelow: 1, spaceAbove: 4 });

      const dateStr = `${exp.startDate} – ${exp.current ? 'Present' : exp.endDate}`;
      builder.appendParagraph(dateStr, {
        italic: true,
        fontSize: 8.5,
        textColor: tmpl.secondaryColorRGB,
      }, { spaceBelow: 3 });

      if (exp.bullets && exp.bullets.length > 0) {
        for (const bullet of exp.bullets) {
          if (bullet.trim()) {
            builder.appendParagraph(`• ${bullet.trim()}`, { fontSize: tmpl.bodySize }, { spaceBelow: 2 });
          }
        }
      }
    }
  };

  // Layout-specific content distribution
  if (layout.id === 'two-column-sidebar') {
    // -------------------------------------------------------------
    // Canva 2-Column Left Sidebar (35% Left / 65% Right)
    // -------------------------------------------------------------
    // Page 1:
    // Left: Contact & Links, Skills, Education
    populateContactBlock(t1Col0);
    populateSkillsBlock(t1Col0, page1Skills, 'Skills');
    populateEducationBlock(t1Col0, page1Edu);

    // Right: Candidate Name, Title, Summary, Experiences
    t1Col1.appendParagraph(personalInfo.fullName || 'Candidate Name', {
      bold: true,
      fontSize: tmpl.titleSize,
      textColor: tmpl.accentColorRGB,
    }, { spaceBelow: 1 });

    if (personalInfo.professionalTitle) {
      t1Col1.appendParagraph(personalInfo.professionalTitle, {
        italic: true,
        fontSize: tmpl.subtitleSize,
        textColor: tmpl.secondaryColorRGB,
      }, { spaceBelow: 6 });
    }

    if (personalInfo.summary) {
      t1Col1.appendHeading('Professional Summary');
      t1Col1.appendParagraph(personalInfo.summary, { fontSize: tmpl.bodySize }, { spaceBelow: 6 });
    }

    populateExperienceBlock(t1Col1, page1Exp, 'Work Experience');

    // Page 2 (if multi-page):
    if (table2) {
      populateSkillsBlock(t2Col0, page2Skills, 'Additional Skills');
      populateEducationBlock(t2Col0, page2Edu);
      populateExperienceBlock(t2Col1, page2Exp, 'Work Experience (Cont.)');
    }
  } else if (layout.id === 'two-column-right-sidebar') {
    // -------------------------------------------------------------
    // Canva Modern Right Sidebar (65% Left Main / 35% Right)
    // -------------------------------------------------------------
    // Page 1:
    // Left Main (Col 0): Candidate Name, Title, Summary, Experiences
    t1Col0.appendParagraph(personalInfo.fullName || 'Candidate Name', {
      bold: true,
      fontSize: tmpl.titleSize,
      textColor: tmpl.accentColorRGB,
    }, { spaceBelow: 1 });

    if (personalInfo.professionalTitle) {
      t1Col0.appendParagraph(personalInfo.professionalTitle, {
        italic: true,
        fontSize: tmpl.subtitleSize,
        textColor: tmpl.secondaryColorRGB,
      }, { spaceBelow: 6 });
    }

    if (personalInfo.summary) {
      t1Col0.appendHeading('Professional Summary');
      t1Col0.appendParagraph(personalInfo.summary, { fontSize: tmpl.bodySize }, { spaceBelow: 6 });
    }

    populateExperienceBlock(t1Col0, page1Exp, 'Work Experience');

    // Right Sidebar (Col 1): Contact & Links, Skills, Education
    populateContactBlock(t1Col1);
    populateSkillsBlock(t1Col1, page1Skills, 'Skills');
    populateEducationBlock(t1Col1, page1Edu);

    // Page 2 (if multi-page):
    if (table2) {
      populateExperienceBlock(t2Col0, page2Exp, 'Work Experience (Cont.)');
      populateSkillsBlock(t2Col1, page2Skills, 'Additional Skills');
      populateEducationBlock(t2Col1, page2Edu);
    }
  } else if (layout.id === 'executive-grid') {
    // -------------------------------------------------------------
    // Executive Minimalist Grid (60% Main / 40% Credentials)
    // -------------------------------------------------------------
    // Page 1:
    if (personalInfo.summary) {
      t1Col0.appendHeading('Executive Summary');
      t1Col0.appendParagraph(personalInfo.summary, { fontSize: tmpl.bodySize }, { spaceBelow: 6 });
    }
    populateExperienceBlock(t1Col0, page1Exp, 'Executive Experience');

    populateContactBlock(t1Col1);
    populateSkillsBlock(t1Col1, page1Skills, 'Core Competencies');
    populateEducationBlock(t1Col1, page1Edu);

    // Page 2:
    if (table2) {
      populateExperienceBlock(t2Col0, page2Exp, 'Executive Experience (Cont.)');
      populateSkillsBlock(t2Col1, page2Skills, 'Additional Competencies');
      populateEducationBlock(t2Col1, page2Edu);
    }
  } else {
    // -------------------------------------------------------------
    // Balanced Dual Column / Banner Split / Creative Blocks
    // -------------------------------------------------------------
    // Page 1:
    if (personalInfo.summary) {
      t1Col0.appendHeading('Professional Summary');
      t1Col0.appendParagraph(personalInfo.summary, { fontSize: tmpl.bodySize }, { spaceBelow: 6 });
    }
    populateExperienceBlock(t1Col0, page1Exp, 'Work Experience');

    populateContactBlock(t1Col1);
    populateEducationBlock(t1Col1, page1Edu);
    populateSkillsBlock(t1Col1, page1Skills, 'Skills');

    // Page 2:
    if (table2) {
      populateExperienceBlock(t2Col0, page2Exp, 'Work Experience (Cont.)');
      populateEducationBlock(t2Col1, page2Edu);
      populateSkillsBlock(t2Col1, page2Skills, 'Additional Skills');
    }
  }

  // 7. Assemble Content Requests in Reverse Order
  // Inserting into higher indices first avoids shifting earlier indices!
  const contentRequests: any[] = [...formatTableRequests];

  const injectCellContent = (cellStartIndex: number, builder: CellBuilder) => {
    if (builder.fullText.length === 0) return;

    contentRequests.push({
      insertText: {
        location: { index: cellStartIndex },
        text: builder.fullText,
      },
    });

    for (const style of builder.textStyles) {
      contentRequests.push({
        updateTextStyle: {
          range: {
            startIndex: cellStartIndex + style.startIndex,
            endIndex: cellStartIndex + style.endIndex,
          },
          textStyle: {
            bold: style.bold ?? false,
            italic: style.italic ?? false,
            fontSize: { magnitude: style.fontSize ?? tmpl.bodySize, unit: 'PT' },
            foregroundColor: { color: { rgbColor: style.textColor ?? tmpl.bodyColorRGB } },
            weightedFontFamily: {
              fontFamily: style.fontFamily ?? tmpl.primaryFont,
              weight: style.bold ? 700 : 400,
            },
          },
          fields: 'bold,italic,fontSize,foregroundColor,weightedFontFamily',
        },
      });
    }

    for (const p of builder.paragraphStyles) {
      contentRequests.push({
        updateParagraphStyle: {
          range: {
            startIndex: cellStartIndex + p.startIndex,
            endIndex: cellStartIndex + p.endIndex,
          },
          paragraphStyle: {
            alignment: p.alignment ?? 'START',
            spaceAbove: { magnitude: p.spaceAbove ?? 0, unit: 'PT' },
            spaceBelow: { magnitude: p.spaceBelow ?? 3, unit: 'PT' },
          },
          fields: 'alignment,spaceAbove,spaceBelow',
        },
      });
    }
  };

  // Order of insertion:
  // 1. Table 2 Cell 1
  // 2. Table 2 Cell 0
  // 3. Table 1 Cell 1
  // 4. Table 1 Cell 0
  if (table2) {
    injectCellContent(t2Cell1StartIndex, t2Col1);
    injectCellContent(t2Cell0StartIndex, t2Col0);
  }
  injectCellContent(t1Cell1StartIndex, t1Col1);
  injectCellContent(t1Cell0StartIndex, t1Col0);

  // Send batch update with formatting and cell contents
  const batchRes = await fetch(
    `https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requests: contentRequests }),
    }
  );

  if (!batchRes.ok) {
    const errText = await batchRes.text();
    console.error('Google Docs two-column populate error:', errText);
    throw new Error(`Failed to populate two-column CV: ${batchRes.status} ${errText}`);
  }

  // 8. Profile Image Insertion
  let imageInserted = false;
  const targetImageUrl = profileImageUrl || personalInfo.profileImageUrl;

  if (targetImageUrl && targetImageUrl.startsWith('http')) {
    try {
      const imgSizePt = getImageSizePt(
        personalInfo.profileImageSize,
        layout.hasHeaderBanner
      );

      // Determine appropriate insert index:
      // - If right-sidebar: in Table 1 Cell 1
      // - If left-sidebar: in Table 1 Cell 0
      // - If top banner: in document index 1
      let imageInsertIndex = 1;
      if (!layout.hasHeaderBanner) {
        if (layout.id === 'two-column-right-sidebar') {
          imageInsertIndex = t1Cell1StartIndex;
        } else {
          imageInsertIndex = t1Cell0StartIndex;
        }
      }

      const imgReqs: any[] = [
        {
          insertInlineImage: {
            location: { index: imageInsertIndex },
            uri: targetImageUrl,
            objectSize: {
              width: { magnitude: imgSizePt, unit: 'PT' },
              height: { magnitude: imgSizePt, unit: 'PT' },
            },
          },
        },
        {
          insertText: {
            location: { index: imageInsertIndex + 1 },
            text: '\n',
          },
        },
      ];

      const imgRes = await fetch(
        `https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ requests: imgReqs }),
        }
      );

      if (imgRes.ok) imageInserted = true;
    } catch (imgErr) {
      console.warn('Could not insert profile picture into two-column doc:', imgErr);
    }
  }

  return {
    success: true,
    documentId,
    docUrl,
    title: docTitle,
    imageInserted,
    templateUsed: tmpl.name,
    layoutUsed: layout.name,
    pageCount: isMultiPage ? 2 : 1,
  };
}

/**
 * Generates ATS Single-Column Layouts in Google Docs
 * Supports multi-page pagination with native page breaks and running headers
 */
async function generateSingleColumnDoc(
  cvData: CVFormData,
  accessToken: string,
  profileImageUrl: string | undefined,
  tmpl: DocumentTemplateConfig,
  layout: LayoutFormatConfig
): Promise<GenerationOutput> {
  const { personalInfo, experiences, education, skills } = cvData;
  const docTitle = `${personalInfo.fullName || 'Candidate'} - Curriculum Vitae (${tmpl.name})`;

  // Determine multi-page status and partition content:
  // Core rule: ONLY add new page when the content is not fitting on current page!
  const pageMode = cvData.pageCountMode || 'auto';
  const partition = partitionCVContent(cvData, 'single-column', pageMode);
  const isMultiPage = partition.isMultiPage;

  const page1Exp = partition.page1Exp;
  const page2Exp = partition.page2Exp;
  const page1Edu = partition.page1Edu;
  const page2Edu = partition.page2Edu;
  const page1Skills = partition.page1Skills;
  const page2Skills = partition.page2Skills;

  // 1. Create Document
  const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title: docTitle }),
  });

  if (!createRes.ok) {
    const err = await createRes.text();
    throw new Error(`Failed to create Google Doc: ${createRes.status} ${err}`);
  }

  const createdDoc = await createRes.json();
  const documentId = createdDoc.documentId;
  const docUrl = `https://docs.google.com/document/d/${documentId}/edit`;

  // 2. Build Document Text Stream
  let fullText = '';
  let currentIndex = 1;
  const textStyles: StyleSpan[] = [];
  const paragraphStyles: ParagraphSpan[] = [];
  const bulletSpans: BulletSpan[] = [];

  const defaultFont = tmpl.primaryFont;
  const secondaryFont = tmpl.secondaryFont;

  function appendText(str: string, style?: Partial<StyleSpan>) {
    const start = currentIndex;
    fullText += str;
    currentIndex += str.length;
    const end = currentIndex;

    textStyles.push({
      startIndex: start,
      endIndex: end,
      bold: style?.bold ?? false,
      italic: style?.italic ?? false,
      fontSize: style?.fontSize ?? tmpl.bodySize,
      textColor: style?.textColor ?? tmpl.bodyColorRGB,
      fontFamily: style?.fontFamily ?? defaultFont,
    });
  }

  function appendParagraph(
    str: string,
    style?: Partial<StyleSpan>,
    pStyle?: Partial<ParagraphSpan>
  ) {
    const start = currentIndex;
    appendText(str + '\n', style);
    const end = currentIndex;

    paragraphStyles.push({
      startIndex: start,
      endIndex: end,
      alignment: pStyle?.alignment ?? 'START',
      spaceAbove: pStyle?.spaceAbove ?? 0,
      spaceBelow: pStyle?.spaceBelow ?? Math.round(4 * tmpl.spacingMultiplier),
      styleType: pStyle?.styleType ?? 'NORMAL_TEXT',
      borderBottom: pStyle?.borderBottom,
    });
  }

  function appendSectionHeader(title: string) {
    const headerText = tmpl.sectionHeaderUppercase ? title.toUpperCase() : title;
    appendParagraph(
      headerText,
      {
        bold: true,
        fontSize: tmpl.heading1Size,
        textColor: tmpl.accentColorRGB,
        fontFamily: defaultFont,
      },
      {
        styleType: 'HEADING_1',
        spaceAbove: Math.round(12 * tmpl.spacingMultiplier),
        spaceBelow: Math.round(4 * tmpl.spacingMultiplier),
        alignment: tmpl.headerAlignment,
        borderBottom: {
          width: { magnitude: 1, unit: 'PT' },
          padding: { magnitude: 2, unit: 'PT' },
          color: { rgbColor: tmpl.accentColorRGB },
          dashStyle: 'SOLID',
        },
      }
    );
  }

  // --- PAGE 1 CONTENT ---
  // Name
  appendParagraph(
    personalInfo.fullName || 'Candidate Name',
    {
      bold: true,
      fontSize: tmpl.titleSize,
      textColor: tmpl.accentColorRGB,
      fontFamily: defaultFont,
    },
    {
      styleType: 'TITLE',
      spaceAbove: 0,
      spaceBelow: 2,
      alignment: tmpl.headerAlignment,
    }
  );

  // Title
  if (personalInfo.professionalTitle) {
    appendParagraph(
      personalInfo.professionalTitle,
      {
        fontSize: tmpl.subtitleSize,
        textColor: tmpl.secondaryColorRGB,
        fontFamily: secondaryFont,
      },
      {
        styleType: 'SUBTITLE',
        spaceAbove: 0,
        spaceBelow: Math.round(6 * tmpl.spacingMultiplier),
        alignment: tmpl.headerAlignment,
      }
    );
  }

  // Contact
  const contactParts: string[] = [];
  if (personalInfo.email) contactParts.push(personalInfo.email);
  if (personalInfo.phone) contactParts.push(personalInfo.phone);
  if (personalInfo.location) contactParts.push(personalInfo.location);
  if (personalInfo.website) contactParts.push(personalInfo.website);
  if (personalInfo.linkedin) contactParts.push(personalInfo.linkedin);
  if (personalInfo.additionalFields) {
    for (const opt of personalInfo.additionalFields) {
      if (opt.value && opt.value.trim()) {
        contactParts.push(opt.label ? `${opt.label}: ${opt.value}` : opt.value);
      }
    }
  }

  if (contactParts.length > 0) {
    appendParagraph(
      contactParts.join('  •  '),
      {
        fontSize: tmpl.bodySize,
        textColor: tmpl.secondaryColorRGB,
        fontFamily: secondaryFont,
      },
      {
        styleType: 'NORMAL_TEXT',
        spaceAbove: 0,
        spaceBelow: Math.round(10 * tmpl.spacingMultiplier),
        alignment: tmpl.headerAlignment,
      }
    );
  }

  // Summary
  if (personalInfo.summary) {
    appendSectionHeader('Professional Summary');
    appendParagraph(
      personalInfo.summary,
      {
        fontSize: tmpl.bodySize,
        textColor: tmpl.bodyColorRGB,
        fontFamily: secondaryFont,
      },
      {
        spaceAbove: 0,
        spaceBelow: Math.round(6 * tmpl.spacingMultiplier),
        alignment: 'START',
      }
    );
  }

  // Experience (Page 1)
  if (page1Exp.length > 0) {
    appendSectionHeader('Work Experience');
    for (const exp of page1Exp) {
      const fullHeading = `${exp.role || 'Position'}${exp.company ? ` — ${exp.company}` : ''}`;
      appendParagraph(
        fullHeading,
        {
          bold: true,
          fontSize: tmpl.heading2Size,
          textColor: tmpl.bodyColorRGB,
          fontFamily: defaultFont,
        },
        {
          styleType: 'HEADING_2',
          spaceAbove: Math.round(7 * tmpl.spacingMultiplier),
          spaceBelow: 1,
          alignment: 'START',
        }
      );

      const dateRange = `${exp.startDate} – ${exp.current ? 'Present' : exp.endDate}`;
      const dateLoc = exp.location ? `${dateRange} | ${exp.location}` : dateRange;
      appendParagraph(
        dateLoc,
        {
          italic: true,
          fontSize: tmpl.bodySize - 0.5,
          textColor: tmpl.secondaryColorRGB,
          fontFamily: secondaryFont,
        },
        {
          spaceAbove: 0,
          spaceBelow: 3,
          alignment: 'START',
        }
      );

      for (const bullet of exp.bullets) {
        if (bullet.trim()) {
          const bStart = currentIndex;
          appendText(bullet.trim() + '\n', {
            fontSize: tmpl.bodySize,
            textColor: tmpl.bodyColorRGB,
            fontFamily: secondaryFont,
          });
          const bEnd = currentIndex;

          paragraphStyles.push({
            startIndex: bStart,
            endIndex: bEnd,
            spaceAbove: 0,
            spaceBelow: 2,
            alignment: 'START',
          });

          bulletSpans.push({ startIndex: bStart, endIndex: bEnd });
        }
      }
    }
  }

  // Skills on Page 1 (if single page or top skills)
  const skillsToRenderP1 = isMultiPage ? page1Skills : skills;
  if (skillsToRenderP1.length > 0) {
    appendSectionHeader('Skills & Competencies');
    for (const category of skillsToRenderP1) {
      const catStart = currentIndex;
      appendText(`${category.name}: `, {
        bold: true,
        fontSize: tmpl.bodySize,
        textColor: tmpl.bodyColorRGB,
        fontFamily: defaultFont,
      });

      appendText(category.skills.join('  •  ') + '\n', {
        fontSize: tmpl.bodySize,
        textColor: tmpl.secondaryColorRGB,
        fontFamily: secondaryFont,
      });
      const catEnd = currentIndex;

      paragraphStyles.push({
        startIndex: catStart,
        endIndex: catEnd,
        styleType: 'NORMAL_TEXT',
        spaceAbove: 0,
        spaceBelow: Math.round(3 * tmpl.spacingMultiplier),
        alignment: 'START',
      });
    }
  }

  // Education on Page 1 (if single-page or page1Edu has items)
  const eduToRenderP1 = isMultiPage ? page1Edu : education;
  if (eduToRenderP1.length > 0) {
    appendSectionHeader('Education');
    for (const edu of eduToRenderP1) {
      appendParagraph(
        `${edu.degree || 'Degree'}${edu.school ? ` — ${edu.school}` : ''}`,
        {
          bold: true,
          fontSize: tmpl.heading2Size,
          textColor: tmpl.bodyColorRGB,
          fontFamily: defaultFont,
        },
        {
          styleType: 'HEADING_2',
          spaceAbove: Math.round(6 * tmpl.spacingMultiplier),
          spaceBelow: 1,
          alignment: 'START',
        }
      );

      const eduDates = `${edu.startDate} – ${edu.endDate}`;
      appendParagraph(
        edu.location ? `${eduDates} | ${edu.location}` : eduDates,
        {
          italic: true,
          fontSize: tmpl.bodySize - 0.5,
          textColor: tmpl.secondaryColorRGB,
          fontFamily: secondaryFont,
        },
        { spaceAbove: 0, spaceBelow: 3, alignment: 'START' }
      );
    }
  }

  // --- PAGE 2 CONTENT (IF MULTI-PAGE) ---
  let pageBreakLocation = 0;
  if (isMultiPage) {
    pageBreakLocation = currentIndex;

    // Running header for Page 2
    appendParagraph(
      `${personalInfo.fullName || 'Candidate'} • Curriculum Vitae — Page 2 of 2`,
      {
        bold: true,
        fontSize: 9,
        textColor: tmpl.secondaryColorRGB,
        fontFamily: defaultFont,
      },
      {
        spaceAbove: 0,
        spaceBelow: 10,
        alignment: 'START',
      }
    );

    // Page 2 Experiences
    if (page2Exp.length > 0) {
      appendSectionHeader('Work Experience (Continued)');
      for (const exp of page2Exp) {
        const fullHeading = `${exp.role || 'Position'}${exp.company ? ` — ${exp.company}` : ''}`;
        appendParagraph(
          fullHeading,
          {
            bold: true,
            fontSize: tmpl.heading2Size,
            textColor: tmpl.bodyColorRGB,
            fontFamily: defaultFont,
          },
          {
            styleType: 'HEADING_2',
            spaceAbove: Math.round(7 * tmpl.spacingMultiplier),
            spaceBelow: 1,
            alignment: 'START',
          }
        );

        const dateRange = `${exp.startDate} – ${exp.current ? 'Present' : exp.endDate}`;
        appendParagraph(
          exp.location ? `${dateRange} | ${exp.location}` : dateRange,
          {
            italic: true,
            fontSize: tmpl.bodySize - 0.5,
            textColor: tmpl.secondaryColorRGB,
            fontFamily: secondaryFont,
          },
          { spaceAbove: 0, spaceBelow: 3, alignment: 'START' }
        );

        for (const bullet of exp.bullets) {
          if (bullet.trim()) {
            const bStart = currentIndex;
            appendText(bullet.trim() + '\n', {
              fontSize: tmpl.bodySize,
              textColor: tmpl.bodyColorRGB,
              fontFamily: secondaryFont,
            });
            const bEnd = currentIndex;

            paragraphStyles.push({
              startIndex: bStart,
              endIndex: bEnd,
              spaceAbove: 0,
              spaceBelow: 2,
              alignment: 'START',
            });

            bulletSpans.push({ startIndex: bStart, endIndex: bEnd });
          }
        }
      }
    }

    // Page 2 Education
    if (page2Edu.length > 0) {
      appendSectionHeader('Education & Credentials');
      for (const edu of page2Edu) {
        appendParagraph(
          `${edu.degree || 'Degree'}${edu.school ? ` — ${edu.school}` : ''}`,
          {
            bold: true,
            fontSize: tmpl.heading2Size,
            textColor: tmpl.bodyColorRGB,
            fontFamily: defaultFont,
          },
          {
            styleType: 'HEADING_2',
            spaceAbove: Math.round(6 * tmpl.spacingMultiplier),
            spaceBelow: 1,
            alignment: 'START',
          }
        );

        const eduDates = `${edu.startDate} – ${edu.endDate}`;
        appendParagraph(
          edu.location ? `${eduDates} | ${edu.location}` : eduDates,
          {
            italic: true,
            fontSize: tmpl.bodySize - 0.5,
            textColor: tmpl.secondaryColorRGB,
            fontFamily: secondaryFont,
          },
          { spaceAbove: 0, spaceBelow: 3, alignment: 'START' }
        );
      }
    }

    // Page 2 Skills
    if (page2Skills.length > 0) {
      appendSectionHeader('Additional Skills & Certifications');
      for (const category of page2Skills) {
        const catStart = currentIndex;
        appendText(`${category.name}: `, {
          bold: true,
          fontSize: tmpl.bodySize,
          textColor: tmpl.bodyColorRGB,
          fontFamily: defaultFont,
        });

        appendText(category.skills.join('  •  ') + '\n', {
          fontSize: tmpl.bodySize,
          textColor: tmpl.secondaryColorRGB,
          fontFamily: secondaryFont,
        });
        const catEnd = currentIndex;

        paragraphStyles.push({
          startIndex: catStart,
          endIndex: catEnd,
          styleType: 'NORMAL_TEXT',
          spaceAbove: 0,
          spaceBelow: Math.round(3 * tmpl.spacingMultiplier),
          alignment: 'START',
        });
      }
    }
  }

  // 3. Assemble Batch Requests
  const requests: any[] = [
    {
      insertText: {
        location: { index: 1 },
        text: fullText,
      },
    },
  ];

  // Insert page break if multi-page
  if (isMultiPage && pageBreakLocation > 1) {
    requests.push({
      insertPageBreak: {
        location: { index: pageBreakLocation },
      },
    });
  }

  for (const style of textStyles) {
    requests.push({
      updateTextStyle: {
        range: { startIndex: style.startIndex, endIndex: style.endIndex },
        textStyle: {
          bold: style.bold ?? false,
          italic: style.italic ?? false,
          fontSize: { magnitude: style.fontSize ?? tmpl.bodySize, unit: 'PT' },
          foregroundColor: { color: { rgbColor: style.textColor ?? tmpl.bodyColorRGB } },
          weightedFontFamily: {
            fontFamily: style.fontFamily ?? defaultFont,
            weight: style.bold ? 700 : 400,
          },
        },
        fields: 'bold,italic,fontSize,foregroundColor,weightedFontFamily',
      },
    });
  }

  for (const p of paragraphStyles) {
    requests.push({
      updateParagraphStyle: {
        range: { startIndex: p.startIndex, endIndex: p.endIndex },
        paragraphStyle: {
          alignment: p.alignment ?? 'START',
          spaceAbove: { magnitude: p.spaceAbove ?? 0, unit: 'PT' },
          spaceBelow: { magnitude: p.spaceBelow ?? 4, unit: 'PT' },
        },
        fields: 'alignment,spaceAbove,spaceBelow',
      },
    });
  }

  for (const bullet of bulletSpans) {
    requests.push({
      createParagraphBullets: {
        range: { startIndex: bullet.startIndex, endIndex: bullet.endIndex },
        bulletPreset: 'BULLET_DISC_CIRCLE_SQUARE',
      },
    });
  }

  const batchRes = await fetch(
    `https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requests }),
    }
  );

  if (!batchRes.ok) {
    const errText = await batchRes.text();
    console.error('Google Docs single-column formatting error:', errText);
    throw new Error(`Formatting failed: ${batchRes.status} ${errText}`);
  }

  // Profile Image Insertion
  let imageInserted = false;
  const targetImageUrl = profileImageUrl || personalInfo.profileImageUrl;

  if (targetImageUrl && targetImageUrl.startsWith('http')) {
    try {
      const singleColImgSizePt = getImageSizePt(personalInfo.profileImageSize);

      const imgRes = await fetch(
        `https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            requests: [
              {
                insertInlineImage: {
                  location: { index: 1 },
                  uri: targetImageUrl,
                  objectSize: {
                    width: { magnitude: singleColImgSizePt, unit: 'PT' },
                    height: { magnitude: singleColImgSizePt, unit: 'PT' },
                  },
                },
              },
              {
                insertText: { location: { index: 2 }, text: '\n' },
              },
              {
                updateParagraphStyle: {
                  range: { startIndex: 1, endIndex: 3 },
                  paragraphStyle: {
                    alignment: tmpl.headerAlignment,
                    spaceAbove: { magnitude: 6, unit: 'PT' },
                    spaceBelow: { magnitude: 6, unit: 'PT' },
                  },
                  fields: 'alignment,spaceAbove,spaceBelow',
                },
              },
            ],
          }),
        }
      );

      if (imgRes.ok) imageInserted = true;
    } catch (imgError) {
      console.warn('Could not insert profile image into Google Doc:', imgError);
    }
  }

  return {
    success: true,
    documentId,
    docUrl,
    title: docTitle,
    imageInserted,
    templateUsed: tmpl.name,
    layoutUsed: layout.name,
    pageCount: isMultiPage ? 2 : 1,
  };
}

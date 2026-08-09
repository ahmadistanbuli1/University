import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type PDFDocument from 'pdfkit';
import { drawArabicUiText } from './pdf-arabic-text.js';

export const UNIVERSITY_NAME_EN = 'AlShamal Private University';
export const UNIVERSITY_NAME_AR = 'جامعة الشمال الخاصة';
/** English name — kept for existing imports/tests. */
export const UNIVERSITY_NAME = UNIVERSITY_NAME_EN;

export type PdfLanguage = 'ar' | 'en';

type PdfDoc = InstanceType<typeof PDFDocument>;

const moduleDir = path.dirname(fileURLToPath(import.meta.url));

export function universityNameForLanguage(language: PdfLanguage): string {
  return language === 'ar' ? UNIVERSITY_NAME_AR : UNIVERSITY_NAME_EN;
}

export function resolveUniversityLogoPath(): string | null {
  const candidates = [
    path.resolve(moduleDir, '../../assets/spu.png'),
    path.resolve(process.cwd(), 'assets/spu.png'),
    path.resolve(process.cwd(), '../client/src/images/spu.png'),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return null;
}

export function resolveArabicFontPath(): string | null {
  const candidates = [
    path.resolve(moduleDir, '../../assets/fonts/NotoSansArabic-Regular.ttf'),
    path.resolve(process.cwd(), 'assets/fonts/NotoSansArabic-Regular.ttf'),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return null;
}

export const ARABIC_PDF_FONT = 'NotoSansArabic';

export function registerArabicPdfFont(doc: PdfDoc): void {
  const fontPath = resolveArabicFontPath();
  if (!fontPath) {
    throw new Error('Arabic PDF font not found (NotoSansArabic-Regular.ttf)');
  }
  doc.registerFont(ARABIC_PDF_FONT, fontPath);
}

/** Letterhead with logo and university title. Returns Y below the header block. */
export function drawUniversityPdfHeader(
  doc: PdfDoc,
  options: { subtitle: string; margin?: number; language?: PdfLanguage }
): number {
  const margin = options.margin ?? 50;
  const language = options.language ?? 'en';
  const rtl = language === 'ar';
  const logoPath = resolveUniversityLogoPath();
  const logoSize = 58;
  const headerTop = margin;
  const pageWidth = doc.page.width;
  const uniName = universityNameForLanguage(language);

  if (rtl) {
    registerArabicPdfFont(doc);
  }

  if (logoPath) {
    const logoX = rtl ? pageWidth - margin - logoSize : margin;
    doc.image(logoPath, logoX, headerTop, {
      width: logoSize,
      height: logoSize,
      fit: [logoSize, logoSize],
    });
  }

  const textX = rtl ? margin : logoPath ? margin + logoSize + 16 : margin;
  const textWidth = logoPath
    ? pageWidth - margin * 2 - logoSize - 16
    : pageWidth - margin * 2;
  const align = rtl ? ('right' as const) : ('left' as const);

  if (rtl) {
    doc.fontSize(17).fillColor('#025692');
    drawArabicUiText(doc, uniName, textX, headerTop + 6, { width: textWidth, align });
    doc.fontSize(12).fillColor('#334155');
    drawArabicUiText(doc, options.subtitle, textX, headerTop + 30, { width: textWidth, align });
  } else {
    doc
      .fontSize(17)
      .font('Helvetica-Bold')
      .fillColor('#025692')
      .text(uniName, textX, headerTop + 6, { width: textWidth, align });

    doc
      .fontSize(12)
      .fillColor('#334155')
      .font('Helvetica-Bold')
      .text(options.subtitle, textX, headerTop + 30, { width: textWidth, align });
  }

  const headerBottom = headerTop + logoSize + 18;
  doc
    .moveTo(margin, headerBottom)
    .lineTo(pageWidth - margin, headerBottom)
    .strokeColor('#cbd5e1')
    .lineWidth(1)
    .stroke();

  return headerBottom + 16;
}

import type PDFDocument from 'pdfkit';

/** Must match registerFont name in pdf-branding.ts */
const ARABIC_PDF_FONT = 'NotoSansArabic';

type PdfDoc = InstanceType<typeof PDFDocument>;

export function hasArabicScript(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

type DrawOpts = {
  width?: number;
  align?: 'left' | 'center' | 'right' | 'justify';
  lineBreak?: boolean;
  continued?: boolean;
};

/**
 * Draw text for Arabic PDFs without pre-shaping.
 * PDFKit/fontkit shapes Arabic from logical Unicode; bidi-shaper presentation
 * forms break Noto Sans Arabic (reversed letters + missing glyphs).
 * Latin values (e.g. "Omar") use Helvetica so they render as stored.
 */
export function drawLocalizedPdfText(
  doc: PdfDoc,
  text: string,
  x: number,
  y: number,
  options: DrawOpts = {}
): void {
  const value = text ?? '';
  if (hasArabicScript(value)) {
    doc.font(ARABIC_PDF_FONT).text(value, x, y, {
      ...options,
      features: ['rtla'],
    });
    return;
  }

  doc.font('Helvetica').text(value, x, y, options);
}

/** Right-aligned Arabic UI string (labels, titles) using logical Unicode. */
export function drawArabicUiText(
  doc: PdfDoc,
  text: string,
  x: number,
  y: number,
  options: DrawOpts = {}
): void {
  doc.font(ARABIC_PDF_FONT).text(text, x, y, {
    align: 'right',
    ...options,
    features: ['rtla'],
  });
}

import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import { studyYearFromSemester } from '../domains/academic/study-plan.js';
import {
  drawArabicUiText,
  drawLocalizedPdfText,
  hasArabicScript,
} from './pdf-arabic-text.js';
import {
  drawUniversityPdfHeader,
  registerArabicPdfFont,
  universityNameForLanguage,
  ARABIC_PDF_FONT,
  type PdfLanguage,
} from './pdf-branding.js';

type PdfDoc = InstanceType<typeof PDFDocument>;

export type ClearancePdfData = {
  studentName: string;
  academicNumber: string;
  collegeName: string;
  departmentName: string;
  academicYear: string;
  currentSemester: number;
  issuedAt: Date;
};

const MARGIN = 50;
const INFO_ROW_H = 20;
const AR_LABEL_COL_W = 130;

const COPY = {
  en: {
    subtitle: 'Clearance Certificate',
    body: 'This is to certify that the following student has been reviewed by the Student Affairs Office and has no outstanding financial or administrative obligations with the university that would prevent official transactions.',
    labels: {
      name: 'Full name',
      academicNumber: 'Academic number',
      college: 'College',
      department: 'Department',
      academicYear: 'Academic year',
      studyYear: 'Study year',
    },
    issuedPrefix: 'Issued on',
    office: (uni: string) => `Student Affairs Office — ${uni}`,
    studyYear: (n: number) => `Year ${n}`,
  },
  ar: {
    subtitle: 'شهادة براءة ذمة',
    body: 'تشهد شؤون الطلاب بأن الطالب المذكور أدناه قد تمت مراجعته، ولا توجد عليه التزامات مالية أو إدارية معلّقة لدى الجامعة تمنع إنجاز المعاملات الرسمية.',
    labels: {
      name: 'الاسم الكامل',
      academicNumber: 'الرقم الجامعي',
      college: 'الكلية',
      department: 'القسم',
      academicYear: 'العام الدراسي',
      studyYear: 'المستوى الدراسي',
    },
    issuedLabel: 'تاريخ الإصدار',
    office: (uni: string) => `مكتب شؤون الطلاب — ${uni}`,
    studyYear: (n: number) => `السنة ${n}`,
  },
} as const;

function pageRight(doc: PdfDoc): number {
  return doc.page.width - MARGIN;
}

function contentWidth(doc: PdfDoc): number {
  return doc.page.width - MARGIN * 2;
}

function drawEnglishField(doc: PdfDoc, label: string, value: string, y: number): number {
  const labelCol = 140;
  doc.fontSize(11).fillColor('#0f172a');
  doc.font('Helvetica-Bold').text(`${label}:`, MARGIN, y, {
    width: labelCol,
    lineBreak: false,
  });
  doc.font('Helvetica').text(value, MARGIN + labelCol + 8, y, {
    width: contentWidth(doc) - labelCol - 8,
    lineBreak: false,
  });
  return y + INFO_ROW_H;
}

function drawArabicField(doc: PdfDoc, label: string, value: string, y: number): number {
  const right = pageRight(doc);
  const labelText = `${label}:`;
  const labelX = right - AR_LABEL_COL_W;
  const valueWidth = labelX - MARGIN - 8;

  doc.fontSize(11).fillColor('#0f172a');
  drawArabicUiText(doc, labelText, labelX, y, {
    width: AR_LABEL_COL_W,
    align: 'right',
    lineBreak: false,
  });

  drawLocalizedPdfText(doc, value, MARGIN, y, {
    width: valueWidth,
    align: hasArabicScript(value) ? 'right' : 'left',
    lineBreak: false,
  });

  return y + INFO_ROW_H;
}

function drawEnglishClearance(doc: PdfDoc, data: ClearancePdfData): void {
  const copy = COPY.en;
  const uni = universityNameForLanguage('en');
  const studyYear = studyYearFromSemester(data.currentSemester);
  const dateStr = data.issuedAt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const contentTop = drawUniversityPdfHeader(doc, {
    subtitle: copy.subtitle,
    margin: MARGIN,
    language: 'en',
  });

  let y = contentTop;
  doc.fontSize(11).font('Helvetica').fillColor('#1e293b');
  doc.text(copy.body, MARGIN, y, {
    width: contentWidth(doc),
    align: 'left',
    lineGap: 4,
  });
  y = doc.y + 16;

  const rows: Array<[string, string]> = [
    [copy.labels.name, data.studentName],
    [copy.labels.academicNumber, data.academicNumber],
    [copy.labels.college, data.collegeName],
    [copy.labels.department, data.departmentName],
    [copy.labels.academicYear, data.academicYear],
    [copy.labels.studyYear, copy.studyYear(studyYear)],
  ];

  for (const [label, value] of rows) {
    y = drawEnglishField(doc, label, value, y);
  }

  y += 12;
  doc.fontSize(10).font('Helvetica').fillColor('#64748b');
  doc.text(`${copy.issuedPrefix} ${dateStr}`, MARGIN, y, {
    width: contentWidth(doc),
    align: 'left',
    lineBreak: false,
  });
  y += 36;
  doc.text(copy.office(uni), MARGIN, y, {
    width: contentWidth(doc),
    align: 'center',
    lineBreak: false,
  });
}

function drawArabicClearance(doc: PdfDoc, data: ClearancePdfData): void {
  registerArabicPdfFont(doc);
  const copy = COPY.ar;
  const uni = universityNameForLanguage('ar');
  const studyYear = studyYearFromSemester(data.currentSemester);
  const dateStr = data.issuedAt.toISOString().slice(0, 10);

  const contentTop = drawUniversityPdfHeader(doc, {
    subtitle: copy.subtitle,
    margin: MARGIN,
    language: 'ar',
  });

  let y = contentTop;
  doc.font(ARABIC_PDF_FONT).fontSize(11).fillColor('#1e293b');
  const bodyOpts = { width: contentWidth(doc), align: 'right' as const };
  const bodyHeight = doc.heightOfString(copy.body, bodyOpts);
  drawArabicUiText(doc, copy.body, MARGIN, y, {
    ...bodyOpts,
  });
  y += Math.max(bodyHeight, 48) + 16;

  const rows: Array<[string, string]> = [
    [copy.labels.name, data.studentName],
    [copy.labels.academicNumber, data.academicNumber],
    [copy.labels.college, data.collegeName],
    [copy.labels.department, data.departmentName],
    [copy.labels.academicYear, data.academicYear],
    [copy.labels.studyYear, copy.studyYear(studyYear)],
  ];

  for (const [label, value] of rows) {
    y = drawArabicField(doc, label, value, y);
  }

  y += 14;
  y = drawArabicField(doc, copy.issuedLabel, dateStr, y);

  y += 28;
  doc.fontSize(10).fillColor('#64748b');
  drawArabicUiText(doc, copy.office(uni), MARGIN, y, {
    width: contentWidth(doc),
    align: 'center',
    lineBreak: false,
  });
}

export async function generateClearancePdf(
  data: ClearancePdfData,
  outputAbsolutePath: string,
  language: PdfLanguage = 'en'
): Promise<void> {
  await fs.promises.mkdir(path.dirname(outputAbsolutePath), { recursive: true });

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: MARGIN });
    const stream = fs.createWriteStream(outputAbsolutePath);
    doc.pipe(stream);

    if (language === 'ar') {
      drawArabicClearance(doc, data);
    } else {
      drawEnglishClearance(doc, data);
    }

    stream.on('finish', () => resolve());
    stream.on('error', reject);
    doc.on('error', reject);
    doc.end();
  });
}

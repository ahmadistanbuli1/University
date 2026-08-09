import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import {
  drawArabicUiText,
  drawLocalizedPdfText,
  hasArabicScript,
} from './pdf-arabic-text.js';
import {
  drawUniversityPdfHeader,
  registerArabicPdfFont,
  universityNameForLanguage,
  type PdfLanguage,
} from './pdf-branding.js';

type PdfDoc = InstanceType<typeof PDFDocument>;

export type TranscriptPdfRow = {
  studyYear: number;
  termLabel: string;
  courseName: string;
  practical: number;
  theory: number;
  total: number;
  status: string;
};

export type TranscriptPdfData = {
  universityName: string;
  studentName: string;
  academicNumber: string;
  collegeName: string;
  departmentName: string;
  academicYear: string;
  studyYearLabel: string;
  rows: TranscriptPdfRow[];
  gpa: number;
  issuedAt: Date;
  language?: PdfLanguage;
};

const MARGIN = 50;
const ROW_H = 18;
const INFO_ROW_H = 18;
/** LTR: Year, Course, Practical, Theory, Total, Status */
const TABLE_COLS_LTR = [55, 195, 70, 70, 55, 50] as const;
/**
 * RTL from the right edge: Year, Course, Practical, Theory, Total, Status
 * Year is wide enough for "س4 ف1" on one line.
 */
const TABLE_COLS_RTL = [72, 178, 62, 62, 58, 63] as const;
/** Fixed label column so all values share one vertical edge (RTL). */
const AR_LABEL_COL_W = 118;

const COPY = {
  en: {
    subtitle: 'Official Academic Grade Transcript',
    studentInfo: 'Student Information',
    courseGrades: 'Course Grades',
    issued: 'Issued',
    headers: ['Year', 'Course', 'Practical', 'Theory', 'Total', 'Status'] as const,
    labels: {
      name: 'Name',
      academicNumber: 'University ID',
      college: 'College',
      department: 'Department',
      academicYear: 'Academic Year',
      studyLevel: 'Study Level',
      gpa: 'Cumulative GPA',
    },
    passNote:
      'Passing criteria: Practical component (40) + Theoretical component (60) = Total (100). Minimum pass total: 50.',
    generatedBy: (uni: string) => `This document was generated electronically by ${uni}.`,
    yearCell: (year: number, term: string) => {
      const second = /II|Second|الثاني/i.test(term);
      return `Y${year} T${second ? '2' : '1'}`;
    },
  },
  ar: {
    subtitle: 'كشف علامات أكاديمي رسمي',
    studentInfo: 'بيانات الطالب',
    courseGrades: 'درجات المقررات',
    issued: 'تاريخ الإصدار',
    headers: ['السنة', 'المقرر', 'عملي', 'نظري', 'المجموع', 'الحالة'] as const,
    labels: {
      name: 'الاسم',
      academicNumber: 'الرقم الجامعي',
      college: 'الكلية',
      department: 'القسم',
      academicYear: 'العام الدراسي',
      studyLevel: 'المستوى الدراسي',
      gpa: 'المعدل التراكمي',
    },
    // Avoid digits/parentheses inside Arabic runs (Noto + rtla → missing glyphs).
    passNoteAr: 'معايير النجاح: العملي أربعون والنظري ستون والمجموع مئة. الحد الأدنى للنجاح خمسون.',
    generatedBy: (uni: string) => `تم توليد هذا المستند إلكترونياً بواسطة ${uni}.`,
    yearCell: (year: number, term: string) => {
      const second = /II|Second|الثاني/i.test(term);
      return `س${year} ف${second ? '2' : '1'}`;
    },
  },
} as const;

function contentWidth(doc: PdfDoc): number {
  return doc.page.width - MARGIN * 2;
}

function pageRight(doc: PdfDoc): number {
  return doc.page.width - MARGIN;
}

function drawEnglishTableHeader(doc: PdfDoc, y: number) {
  const headers = COPY.en.headers;
  doc.fontSize(9).font('Helvetica-Bold').fillColor('#0f172a');
  let x = MARGIN;
  headers.forEach((h, i) => {
    doc.text(h, x, y, { width: TABLE_COLS_LTR[i]! - 4, align: 'left', lineBreak: false });
    x += TABLE_COLS_LTR[i]!;
  });
  doc
    .moveTo(MARGIN, y + 14)
    .lineTo(pageRight(doc), y + 14)
    .strokeColor('#cccccc')
    .stroke();
}

function drawArabicTableHeader(doc: PdfDoc, y: number) {
  const headers = COPY.ar.headers;
  const right = pageRight(doc);
  doc.fontSize(9).fillColor('#0f172a');

  let x = right;
  headers.forEach((h, i) => {
    const width = TABLE_COLS_RTL[i]!;
    x -= width;
    const align = i <= 1 ? 'right' : 'center';
    drawArabicUiText(doc, h, x, y, {
      width: width - 4,
      align,
      lineBreak: false,
    });
  });

  doc
    .moveTo(MARGIN, y + 14)
    .lineTo(right, y + 14)
    .strokeColor('#cccccc')
    .lineWidth(1)
    .stroke();
}

function drawEnglishInfo(doc: PdfDoc, data: TranscriptPdfData) {
  const copy = COPY.en;
  doc.fontSize(10).fillColor('#0f172a').font('Helvetica-Bold').text(copy.studentInfo);
  doc.moveDown(0.3);
  doc.fontSize(10);
  const info: Array<[string, string]> = [
    [copy.labels.name, data.studentName],
    [copy.labels.academicNumber, data.academicNumber],
    [copy.labels.college, data.collegeName],
    [copy.labels.department, data.departmentName],
    [copy.labels.academicYear, data.academicYear],
    [copy.labels.studyLevel, data.studyYearLabel],
    [copy.labels.gpa, String(data.gpa)],
  ];
  info.forEach(([label, value]) => {
    doc.font('Helvetica-Bold').text(`${label}: `, { continued: true });
    doc.font('Helvetica').text(value);
  });
}

/**
 * One info row: fixed-width Arabic label on the right, value column to its left
 * so every value shares the same right edge (even lines).
 */
function drawArabicField(doc: PdfDoc, label: string, value: string, y: number): number {
  const right = pageRight(doc);
  const labelText = `${label}:`;
  const labelX = right - AR_LABEL_COL_W;
  const valueRight = labelX - 8;
  const valueWidth = valueRight - MARGIN;

  doc.fontSize(10).fillColor('#0f172a');
  drawArabicUiText(doc, labelText, labelX, y, {
    width: AR_LABEL_COL_W,
    align: 'right',
    lineBreak: false,
  });

  const valueIsArabic = hasArabicScript(value);
  drawLocalizedPdfText(doc, value, MARGIN, y, {
    width: valueWidth,
    align: valueIsArabic ? 'right' : 'left',
    lineBreak: false,
  });

  return y + INFO_ROW_H;
}

function drawArabicInfo(doc: PdfDoc, data: TranscriptPdfData) {
  const copy = COPY.ar;
  let y = doc.y;

  doc.fontSize(10).fillColor('#0f172a');
  drawArabicUiText(doc, copy.studentInfo, MARGIN, y, {
    width: contentWidth(doc),
    align: 'right',
    lineBreak: false,
  });
  y += INFO_ROW_H + 4;

  const info: Array<[string, string]> = [
    [copy.labels.name, data.studentName],
    [copy.labels.academicNumber, data.academicNumber],
    [copy.labels.college, data.collegeName],
    [copy.labels.department, data.departmentName],
    [copy.labels.academicYear, data.academicYear],
    [copy.labels.studyLevel, data.studyYearLabel],
    [copy.labels.gpa, String(data.gpa)],
  ];

  for (const [label, value] of info) {
    y = drawArabicField(doc, label, value, y);
  }

  doc.y = y;
}

function drawEnglishRows(doc: PdfDoc, data: TranscriptPdfData, startY: number) {
  let y = startY;
  drawEnglishTableHeader(doc, y);
  y += 20;
  doc.font('Helvetica').fontSize(8).fillColor('#0f172a');

  for (const row of data.rows) {
    if (y > 720) {
      doc.addPage();
      y = MARGIN;
      drawEnglishTableHeader(doc, y);
      y += 20;
      doc.font('Helvetica').fontSize(8).fillColor('#0f172a');
    }
    const values = [
      COPY.en.yearCell(row.studyYear, row.termLabel),
      row.courseName,
      `${row.practical}/40`,
      `${row.theory}/60`,
      String(row.total),
      row.status,
    ];
    let x = MARGIN;
    values.forEach((v, i) => {
      doc.text(v, x, y, {
        width: TABLE_COLS_LTR[i]! - 4,
        align: i >= 2 ? 'center' : 'left',
        lineBreak: false,
      });
      x += TABLE_COLS_LTR[i]!;
    });
    y += ROW_H;
  }
  doc.y = y;
}

function drawArabicCell(
  doc: PdfDoc,
  text: string,
  x: number,
  y: number,
  width: number,
  align: 'left' | 'center' | 'right'
) {
  doc.fontSize(8).fillColor('#0f172a');
  if (hasArabicScript(text)) {
    drawArabicUiText(doc, text, x, y, { width, align, lineBreak: false });
  } else {
    doc.font('Helvetica').text(text, x, y, { width, align, lineBreak: false });
  }
}

function drawArabicRows(doc: PdfDoc, data: TranscriptPdfData, startY: number) {
  let y = startY;
  const right = pageRight(doc);
  drawArabicTableHeader(doc, y);
  y += 20;

  for (const row of data.rows) {
    if (y > 720) {
      doc.addPage();
      y = MARGIN;
      drawArabicTableHeader(doc, y);
      y += 20;
    }

    const values = [
      COPY.ar.yearCell(row.studyYear, row.termLabel),
      row.courseName,
      `${row.practical}/40`,
      `${row.theory}/60`,
      String(row.total),
      row.status,
    ];

    let x = right;
    values.forEach((v, i) => {
      const width = TABLE_COLS_RTL[i]!;
      x -= width;
      const align: 'left' | 'center' | 'right' =
        i === 0 ? 'right' : i === 1 ? (hasArabicScript(v) ? 'right' : 'left') : i === 5 ? 'center' : 'center';
      drawArabicCell(doc, v, x, y, width - 4, align);
    });
    y += ROW_H;
  }
  doc.y = y;
}

export async function generateTranscriptPdf(
  data: TranscriptPdfData,
  outputAbsolutePath: string,
  language: PdfLanguage = data.language ?? 'en'
): Promise<void> {
  await fs.promises.mkdir(path.dirname(outputAbsolutePath), { recursive: true });

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: MARGIN });
    const stream = fs.createWriteStream(outputAbsolutePath);
    doc.pipe(stream);

    const rtl = language === 'ar';
    if (rtl) {
      registerArabicPdfFont(doc);
    }

    const copy = COPY[language];
    const uniName = universityNameForLanguage(language);
    const contentTop = drawUniversityPdfHeader(doc, {
      subtitle: copy.subtitle,
      margin: MARGIN,
      language,
    });

    doc.y = contentTop;
    const issuedDate = data.issuedAt.toISOString().slice(0, 10);
    if (rtl) {
      doc.y = drawArabicField(doc, COPY.ar.issued, issuedDate, doc.y);
      doc.y += 8;
    } else {
      doc
        .fontSize(9)
        .fillColor('#64748b')
        .font('Helvetica')
        .text(`${copy.issued}: ${issuedDate}`, { align: 'right' });
      doc.moveDown(0.8);
    }

    if (rtl) {
      drawArabicInfo(doc, data);
      doc.y += 10;
      doc.fontSize(10).fillColor('#0f172a');
      drawArabicUiText(doc, COPY.ar.courseGrades, MARGIN, doc.y, {
        width: contentWidth(doc),
        align: 'right',
        lineBreak: false,
      });
      doc.y += INFO_ROW_H + 4;
      drawArabicRows(doc, data, doc.y);
    } else {
      drawEnglishInfo(doc, data);
      doc.moveDown(1);
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#0f172a').text(COPY.en.courseGrades);
      doc.moveDown(0.4);
      drawEnglishRows(doc, data, doc.y);
    }

    doc.y += 24;
    if (rtl) {
      doc.fontSize(8).fillColor('#64748b');
      drawArabicUiText(doc, COPY.ar.passNoteAr, MARGIN, doc.y, {
        width: contentWidth(doc),
        align: 'right',
      });
      doc.y += 28;
      drawArabicUiText(doc, COPY.ar.generatedBy(uniName), MARGIN, doc.y, {
        width: contentWidth(doc),
        align: 'center',
        lineBreak: false,
      });
    } else {
      doc
        .fontSize(8)
        .fillColor('#64748b')
        .font('Helvetica')
        .text(COPY.en.passNote, { align: 'left' });
      doc.moveDown(0.5);
      doc.text(COPY.en.generatedBy(uniName), { align: 'center' });
    }

    doc.end();
    stream.on('finish', () => resolve());
    stream.on('error', reject);
    doc.on('error', reject);
  });
}

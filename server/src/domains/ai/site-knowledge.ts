import type { PrismaClient } from '@prisma/client';
import {
  ensureCollegeTuitionConfigs,
  getServiceFees,
} from '../../lib/financial-settings.js';
import { LIBRARY_BOOK_CATEGORIES } from '../library/library-categories.js';

const RECENT_NEWS_LIMIT = 8;

export type SiteKnowledgeLanguage = 'ar' | 'en';

type PortalPage = {
  path: string;
  ar: string;
  en: string;
};

/** Static map of public + student portal pages the assistant may describe. */
export const PORTAL_PAGES: PortalPage[] = [
  {
    path: '/',
    ar: 'الصفحة الرئيسية: تعريف بالجامعة، أخبار مختصرة، تقييمات الطلاب، وروابط سريعة للأخبار والمكتبة وتسجيل الدخول.',
    en: 'Home: university overview, short news, student testimonials, and quick links to news, library, and login.',
  },
  {
    path: '/login',
    ar: 'تسجيل الدخول بالبريد الجامعي وكلمة المرور. لا يوجد تسجيل عام — حسابات الطلاب تُنشأ من شؤون الطلاب أو الإدارة.',
    en: 'Login with university email and password. No public self-registration — Student Affairs or Admin creates student accounts.',
  },
  {
    path: '/forgot-password',
    ar: 'نسيت كلمة المرور: أرسل طلباً مع صورة الهوية الجامعية والوطنية؛ شؤون الطلاب تراجع ثم ترسل رمز إعادة التعيين.',
    en: 'Forgot password: submit a request with university ID and national ID photos; Student Affairs reviews then issues a reset code.',
  },
  {
    path: '/reset-password',
    ar: 'إعادة تعيين كلمة المرور بعد الموافقة باستخدام رمز التحقق وكلمة مرور جديدة.',
    en: 'Reset password after approval using the verification code and a new password.',
  },
  {
    path: '/news',
    ar: 'الأخبار العامة: إعلانات وورش ودورات وأخبار أقساط. يمكن فتح الخبر وقراءة ملخص ذكي.',
    en: 'Public news: announcements, workshops, training, and tuition posts. Open an article for details or an AI summary.',
  },
  {
    path: '/library',
    ar: 'المكتبة الرقمية العامة: تصفّح الكتب حسب القسم والبحث؛ الزوار يتصفحون، والطلاب المسجّلون يقرأون/ينزّلون ويحفظون.',
    en: 'Public digital library: browse by category and search; visitors browse, signed-in students read/download and save favorites.',
  },
  {
    path: '/student',
    ar: 'بوابة الطالب: الملف الشخصي، المقررات، الدرجات والمعدل، الخطة الدراسية، التظلمات، الكشوفات، براءة الذمة، الأقساط، الخصومات، المكتبة، المفضلة، الأخبار، الأمان.',
    en: 'Student portal: profile, courses, grades & GPA, study plan, appeals, transcripts, clearance, tuition, discounts, library, favorites, news, security.',
  },
  {
    path: '/student/courses',
    ar: 'مقرراتي: مواد السنة الحالية حسب الفصل الأول والثاني.',
    en: 'My courses: current study-year subjects for first and second term.',
  },
  {
    path: '/student/grades',
    ar: 'الدرجات والمعدل: تظهر بعد نشر علامات الفصل (عملي ثم نظري). المعدل قد يبقى فارغاً حتى اكتمال الفصل.',
    en: 'Grades & GPA: shown after term scores are published (practical then theory). GPA may stay empty until the term is complete.',
  },
  {
    path: '/student/study-plan',
    ar: 'الخطة الدراسية: مواد كل سنة وفصل مع درجات العملي والنظري ومعدلات السنة/الفصل.',
    en: 'Study plan: courses by year and term with practical/theory scores and year/term GPA.',
  },
  {
    path: '/student/appeals',
    ar: 'تظلمات الدرجات: اختر نتيجة امتحان، اكتب السبب (يمكن تحسين الصياغة بالذكاء الاصطناعي)، تظلم واحد لكل نتيجة.',
    en: 'Grade appeals: pick an exam result, write a reason (optional AI wording helper), one appeal per result.',
  },
  {
    path: '/student/transcripts',
    ar: 'طلب كشف علامات رسمي: ادفع الرسوم المعتمدة، شؤون الطلاب توافق، موظف الامتحانات يولّد PDF للتحميل.',
    en: 'Official transcript request: pay the configured fee, Student Affairs approves, Exam Officer generates a downloadable PDF.',
  },
  {
    path: '/student/clearances',
    ar: 'براءة الذمة: ادفع الرسوم المعتمدة وقدّم الطلب؛ بعد موافقة الشؤون تُسلَّم الشهادة للتحميل.',
    en: 'Clearance certificate: pay the configured fee and submit; after Affairs approval the certificate is delivered for download.',
  },
  {
    path: '/student/tuition',
    ar: 'الأقساط والرسوم: عرض المستحق والمدفوع، دفع قسط الفصل المفتوح عبر «ادفع الآن». بعض أخبار الأقساط قد تفعّل زر الدفع.',
    en: 'Tuition & fees: see due/paid amounts, pay an open semester installment via Pay now. Some tuition news posts may enable payment.',
  },
  {
    path: '/student/discounts',
    ar: 'طلبات الخصم: قدّم طلباً مع مستند إثبات (شهداء، تفوق، إنساني)؛ الإدارة تراجع وتوافق أو ترفض.',
    en: 'Discount requests: submit with proof (martyr relative, academic excellence, humanitarian); Admin reviews approve/reject.',
  },
  {
    path: '/student/security',
    ar: 'أمان الحساب: تغيير كلمة المرور وأنت مسجّل الدخول، أو رابط لطلب إعادة التعيين إن نسيتها.',
    en: 'Account security: change password while signed in, or follow forgot-password if you cannot log in.',
  },
  {
    path: '/faculty',
    ar: 'بوابة أعضاء التدريس: الشعب، إدخال الدرجات (عملي ثم نظري)، التحليلات، سجل النشاط، الأخبار.',
    en: 'Faculty portal: classes, grade entry (practical then theory), analytics, activity log, news.',
  },
];

const LIBRARY_CATEGORY_LABELS: Record<string, { ar: string; en: string }> = {
  MEDICAL: { ar: 'كتب طبية', en: 'Medical' },
  ADMINISTRATIVE: { ar: 'إدارية', en: 'Administrative' },
  SCIENTIFIC: { ar: 'علمية', en: 'Scientific' },
  PROGRAMMING: { ar: 'برمجة', en: 'Programming' },
  FRONTEND_WEB: { ar: 'Front-end Web', en: 'Front-end Web' },
  BACKEND_WEB: { ar: 'Backend Web', en: 'Backend Web' },
  ARTIFICIAL_INTELLIGENCE: { ar: 'ذكاء اصطناعي', en: 'Artificial intelligence' },
  GRADUATION_PROJECT: { ar: 'مشاريع تخرج', en: 'Graduation projects' },
};

export type RecentNewsSnippet = {
  title: string;
  summary: string | null;
  category: string;
  createdAt: Date;
  collegeName: string | null;
};

export type DynamicSiteFacts = {
  recentNews: RecentNewsSnippet[];
  transcriptFee: number;
  clearanceFee: number;
  collegeTuition: Array<{ collegeName: string; annualAmount: number; semesterAmount: number }>;
};

function formatPortalPages(language: SiteKnowledgeLanguage): string {
  return PORTAL_PAGES.map((page, index) => {
    const text = language === 'en' ? page.en : page.ar;
    return `${index + 1}. [${page.path}] ${text}`;
  }).join('\n');
}

function formatLibraryCategories(language: SiteKnowledgeLanguage): string {
  return LIBRARY_BOOK_CATEGORIES.map((slug) => {
    const label = LIBRARY_CATEGORY_LABELS[slug];
    const text = language === 'en' ? label.en : label.ar;
    return `- ${slug}: ${text}`;
  }).join('\n');
}

function formatRecentNews(
  items: RecentNewsSnippet[],
  language: SiteKnowledgeLanguage
): string {
  if (!items.length) {
    return language === 'en'
      ? 'No published news articles are available right now.'
      : 'لا توجد أخبار منشورة حالياً.';
  }

  return items
    .map((item, index) => {
      const date = item.createdAt.toISOString().slice(0, 10);
      const scope =
        item.collegeName ??
        (language === 'en' ? 'University-wide' : 'عام — كل الجامعة');
      const summary = item.summary?.trim()
        ? ` — ${item.summary.trim().slice(0, 160)}`
        : '';
      return `${index + 1}. [${item.category}] ${item.title}${summary} (${scope}, ${date})`;
    })
    .join('\n');
}

function formatFeesAndTuition(
  facts: DynamicSiteFacts,
  language: SiteKnowledgeLanguage
): string {
  const feeLines =
    language === 'en'
      ? [
          `- Official transcript fee: $${facts.transcriptFee} (configured in the portal).`,
          `- Clearance certificate fee: $${facts.clearanceFee} (configured in the portal).`,
          `- Tuition is set per college (annual amount split into two semester installments). Payment in the portal is simulated for demo.`,
        ]
      : [
          `- رسوم كشف العلامات الرسمي: $${facts.transcriptFee} (حسب إعدادات البوابة).`,
          `- رسوم براءة الذمة: $${facts.clearanceFee} (حسب إعدادات البوابة).`,
          `- القسط السنوي يُحدَّد لكل كلية ويُقسَّم على فصلين. الدفع داخل البوابة محاكى للعرض.`,
        ];

  const tuitionLines = facts.collegeTuition.length
    ? facts.collegeTuition.map((c) =>
        language === 'en'
          ? `- ${c.collegeName}: annual $${c.annualAmount} ($${c.semesterAmount} per semester)`
          : `- ${c.collegeName}: سنوي $${c.annualAmount} ($${c.semesterAmount} لكل فصل)`
      )
    : [
        language === 'en'
          ? '- College tuition amounts are not loaded yet.'
          : '- مبالغ أقساط الكليات غير محمّلة حالياً.',
      ];

  return [...feeLines, ...tuitionLines].join('\n');
}

/** Builds the live + static site context block injected into the FAQ prompt. */
export function formatSiteKnowledgeForPrompt(
  language: SiteKnowledgeLanguage,
  facts: DynamicSiteFacts
): string {
  const headings =
    language === 'en'
      ? {
          pages: 'Portal pages and features',
          library: 'Digital library categories',
          fees: 'Configured fees and college tuition (live from database)',
          news: 'Recent published news (titles/summaries only)',
        }
      : {
          pages: 'صفحات البوابة وخدماتها',
          library: 'أقسام المكتبة الرقمية',
          fees: 'الرسوم والأقساط المعتمدة (مباشرة من قاعدة البيانات)',
          news: 'آخر الأخبار المنشورة (عناوين وملخصات فقط)',
        };

  return [
    `${headings.pages}:`,
    formatPortalPages(language),
    '',
    `${headings.library}:`,
    formatLibraryCategories(language),
    '',
    `${headings.fees}:`,
    formatFeesAndTuition(facts, language),
    '',
    `${headings.news}:`,
    formatRecentNews(facts.recentNews, language),
  ].join('\n');
}

/** Loads live portal facts used to answer website-related questions. */
export async function loadDynamicSiteFacts(prisma: PrismaClient): Promise<DynamicSiteFacts> {
  await ensureCollegeTuitionConfigs(prisma);

  const [fees, newsRows, tuitionRows] = await Promise.all([
    getServiceFees(prisma),
    prisma.news.findMany({
      orderBy: { createdAt: 'desc' },
      take: RECENT_NEWS_LIMIT,
      select: {
        title: true,
        summary: true,
        category: true,
        createdAt: true,
        college: { select: { name: true } },
      },
    }),
    prisma.collegeTuitionConfig.findMany({
      include: { college: { select: { name: true } } },
      orderBy: { college: { name: 'asc' } },
    }),
  ]);

  return {
    transcriptFee: fees.transcriptFee,
    clearanceFee: fees.clearanceFee,
    recentNews: newsRows.map((row) => ({
      title: row.title,
      summary: row.summary,
      category: row.category,
      createdAt: row.createdAt,
      collegeName: row.college?.name ?? null,
    })),
    collegeTuition: tuitionRows.map((row) => ({
      collegeName: row.college.name,
      annualAmount: Number(row.totalAmount),
      semesterAmount: Number(row.semesterAmount),
    })),
  };
}

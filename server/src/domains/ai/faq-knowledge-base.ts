export type FaqEntry = {
  id: string;
  ar: string;
  en: string;
};

/** Fixed university FAQ knowledge — AI must answer only from this content. */
export const FAQ_KNOWLEDGE_BASE: FaqEntry[] = [
  {
    id: 'login',
    ar: 'تسجيل الدخول: استخدم البريد الجامعي وكلمة المرور من صفحة «تسجيل الدخول». حسابات الطلاب تُنشأ من قبل شؤون الطلاب أو الإدارة. عند نسيان كلمة المرور استخدم «نسيت كلمة المرور» وارفق صورة الهوية الجامعية والوطنية.',
    en: 'Login: use your university email and password on the Login page. Student accounts are created by Student Affairs or the administrator. If you forgot your password, use Forgot password and attach your university ID and national ID photos.',
  },
  {
    id: 'appeals',
    ar: 'تظلم الدرجات: من بوابة الطالب → «تظلمات الدرجات»، اختر نتيجة الامتحان واكتب سبب التظلم ثم أرسل. تظلم واحد لكل نتيجة. الإدارة تراجع الطلب وترد بالقبول أو الرفض.',
    en: 'Grade appeals: Student portal → Grade appeals, select the exam result, write your reason, and submit. One appeal per result. Administration reviews and responds with approve or reject.',
  },
  {
    id: 'transcripts',
    ar: 'كشف العلامات: من «الكشوفات» في بوابة الطالب، أكّد دفع الرسوم المطلوبة ثم قدّم الطلب. شؤون الطلاب توافق، ثم موظف الامتحانات يولّد PDF ويُتاح للتحميل.',
    en: 'Transcripts: Student portal → Transcripts, confirm required fees are paid, then submit. Student Affairs approves; the exam officer generates the PDF for download.',
  },
  {
    id: 'tuition',
    ar: 'الأقساط والرسوم: من «الأقساط والرسوم» يمكنك رؤية المبلغ المستحق والأقساط. ادفع عبر «ادفع الآن» للقسط المفتوح. بعض الإعلانات في الأخبار قد تتضمن رابط دفع مرتبط بفصل دراسي.',
    en: 'Tuition: open Tuition & fees to see amounts and installments. Pay via Pay now on an open installment. Some news posts may link payment to a semester.',
  },
  {
    id: 'library',
    ar: 'المكتبة الرقمية: من «مكتبة الجامعة» تصفّح الكتب واقرأ PDF أو نزّله. يمكن حفظ الكتب في «كتبي المحفوظة». الزوار يمكنهم تصفح قائمة الكتب العامة.',
    en: 'Digital library: University library lets you browse books, read or download PDFs. Save titles under Saved books. Visitors can browse the public catalog.',
  },
  {
    id: 'clearance',
    ar: 'براءة الذمة: من «براءة الذمة» في بوابة الطالب، أكّد دفع الرسوم ثم قدّم الطلب. شؤون الطلاب تعالج الطلب وتصدر الشهادة عند الموافقة.',
    en: 'Clearance certificate: Student portal → Clearance, confirm fees, then submit. Student Affairs processes the request and issues the certificate when approved.',
  },
  {
    id: 'gpa',
    ar: 'المعدل التراكمي: يظهر في «الدرجات والمعدل» بعد نشر جميع علامات الفصل (عملي + نظري). قبل اكتمال الفصل قد يظهر المعدل فارغاً أو «—».',
    en: 'GPA: shown under Grades & GPA after all term scores (practical + theory) are published. Before the term is complete, GPA may show as empty or "—".',
  },
  {
    id: 'discounts',
    ar: 'طلبات الخصم: من «طلبات الخخص» يمكن للطالب تقديم طلب خصم مع المستندات. الإدارة تراجع وتوافق أو ترفض.',
    en: 'Discount requests: Student portal → Discount requests, submit with supporting documents. Administration reviews and approves or rejects.',
  },
  {
    id: 'news',
    ar: 'الأخبار: آخر إعلانات الجامعة في «الأخبار» (عام) أو من القائمة الجانبية داخل حسابك. يمكنك قراءة التفاصيل والحصول على ملخص ذكي للخبر.',
    en: 'News: latest announcements under News (public) or from the sidebar inside your account. Open any item for details and an optional AI summary.',
  },
  {
    id: 'contact',
    ar: 'للاستفسارات غير المغطاة هنا: راجع مكتب شؤون الطلاب في الحرم أو البريد الرسمي للجامعة. هذا المساعد يجيب فقط عن الخدمات المذكورة في النظام.',
    en: 'For questions not covered here: visit the Student Affairs office on campus or the official university email. This assistant only answers about services listed in the portal.',
  },
];

export const FAQ_SUGGESTED_QUESTION_KEYS = [
  'faqQLogin',
  'faqQAppeals',
  'faqQTranscripts',
  'faqQTuition',
  'faqQLibrary',
] as const;

export function formatKnowledgeBaseForPrompt(language: 'ar' | 'en'): string {
  return FAQ_KNOWLEDGE_BASE.map((entry, index) => {
    const text = language === 'en' ? entry.en : entry.ar;
    return `${index + 1}. [${entry.id}] ${text}`;
  }).join('\n');
}

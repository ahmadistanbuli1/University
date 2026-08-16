export type FaqEntry = {
  id: string;
  ar: string;
  en: string;
};

/** Fixed university FAQ knowledge — primary how-to answers for portal services. */
export const FAQ_KNOWLEDGE_BASE: FaqEntry[] = [
  {
    id: 'login',
    ar: 'تسجيل الدخول: استخدم البريد الجامعي وكلمة المرور من صفحة «تسجيل الدخول». حسابات الطلاب تُنشأ من قبل شؤون الطلاب أو الإدارة فقط — لا يوجد تسجيل ذاتي للعامة.',
    en: 'Login: use your university email and password on the Login page. Student accounts are created only by Student Affairs or the administrator — there is no public self-registration.',
  },
  {
    id: 'password_reset',
    ar: 'نسيت كلمة المرور: من صفحة «نسيت كلمة المرور» أدخل بريدك وارفق صورة الهوية الجامعية والوطنية. شؤون الطلاب تراجع الطلب؛ عند الموافقة تحصل على رمز لتعيين كلمة مرور جديدة في صفحة إعادة التعيين. وأنت مسجّل الدخول يمكن تغيير كلمة المرور من «الأمان».',
    en: 'Forgot password: on Forgot password enter your email and attach university ID and national ID photos. Student Affairs reviews the request; when approved you get a code to set a new password on Reset password. While signed in, change password under Security.',
  },
  {
    id: 'appeals',
    ar: 'تظلم الدرجات: من بوابة الطالب → «تظلمات الدرجات»، اختر نتيجة الامتحان واكتب سبب التظلم ثم أرسل. تظلم واحد لكل نتيجة. يمكن استخدام «تحسين صياغة التظلم». الإدارة تراجع الطلب وترد بالقبول أو الرفض.',
    en: 'Grade appeals: Student portal → Grade appeals, select the exam result, write your reason, and submit. One appeal per result. Optional Improve appeal wording helper. Administration reviews and responds with approve or reject.',
  },
  {
    id: 'transcripts',
    ar: 'كشف العلامات: من «الكشوفات» في بوابة الطالب، ادفع الرسوم المعتمدة في النظام ثم قدّم الطلب. شؤون الطلاب توافق، ثم موظف الامتحانات يولّد PDF ويُتاح للتحميل.',
    en: 'Transcripts: Student portal → Transcripts, pay the portal-configured fee, then submit. Student Affairs approves; the exam officer generates the PDF for download.',
  },
  {
    id: 'clearance',
    ar: 'براءة الذمة: من «براءة الذمة» في بوابة الطالب، ادفع الرسوم المعتمدة ثم قدّم الطلب. شؤون الطلاب تعالج الطلب وتصدر الشهادة عند الموافقة.',
    en: 'Clearance certificate: Student portal → Clearance, pay the configured fee, then submit. Student Affairs processes the request and issues the certificate when approved.',
  },
  {
    id: 'tuition',
    ar: 'الأقساط والرسوم: من «الأقساط والرسوم» ترى المبلغ المستحق والأقساط حسب كليتك. ادفع عبر «ادفع الآن» للقسط المفتوح. بعض إعلانات الأقساط في الأخبار قد تفعّل زر الدفع لفصل معيّن. الدفع داخل البوابة محاكى للعرض.',
    en: 'Tuition: open Tuition & fees to see amounts and installments for your college. Pay via Pay now on an open installment. Some tuition news posts may enable payment for a semester. Portal payment is simulated for demo.',
  },
  {
    id: 'discounts',
    ar: 'طلبات الخصم: من «طلبات الخصم» قدّم طلباً مع مستند إثبات (أبناء الشهداء، التفوق الدراسي، أو حالة إنسانية). الإدارة تراجع وتوافق أو ترفض.',
    en: 'Discount requests: Student portal → Discount requests, submit with supporting documents (martyr relative, academic excellence, or humanitarian). Administration reviews and approves or rejects.',
  },
  {
    id: 'library',
    ar: 'المكتبة الرقمية: من «مكتبة الجامعة» (عامة أو داخل حساب الطالب) تصفّح حسب القسم وابحث بالعنوان أو المؤلف. اقرأ PDF أو نزّله واحفظ الكتب في «كتبي المحفوظة». الزوار يتصفحون القائمة العامة.',
    en: 'Digital library: University library (public or student account) — browse by category and search by title or author. Read or download PDFs and save titles under Saved books. Visitors can browse the public catalog.',
  },
  {
    id: 'gpa',
    ar: 'المعدل التراكمي: يظهر في «الدرجات والمعدل» بعد نشر جميع علامات الفصل (عملي + نظري). قبل اكتمال الفصل قد يظهر المعدل فارغاً أو «—». حد نجاح العملي 16 من 40.',
    en: 'GPA: shown under Grades & GPA after all term scores (practical + theory) are published. Before the term is complete, GPA may show as empty or "—". Practical pass mark is 16 out of 40.',
  },
  {
    id: 'study_plan',
    ar: 'الخطة الدراسية: من «الخطة الدراسية» تعرض مواد كل سنة حسب الفصل الأول والثاني مع درجات العملي والنظري ومعدل السنة/الفصل عند توفرها. يمكن استخدام «اشرح وضعي الدراسي» لملخص ذكي مبني على بياناتك في النظام فقط.',
    en: 'Study plan: under Study plan you see courses by year for first and second term, with practical/theory scores and year/term GPA when available. Use Explain my academic standing for an AI summary based only on your portal data.',
  },
  {
    id: 'academic_standing_ai',
    ar: 'مساعد الوضع الدراسي: من «الخطة الدراسية» أو «الدرجات والمعدل» اضغط «اشرح وضعي الدراسي» للحصول على ملخص عن تقدمك والمواد المكتملة/المعلّقة. الملخص يعتمد على بيانات حسابك فقط ولا يغيّر أي درجات.',
    en: 'Academic standing assistant: on Study plan or Grades & GPA, tap Explain my academic standing for a short progress summary. It uses only your account data and never changes grades.',
  },
  {
    id: 'courses',
    ar: 'مقرراتي: من «مقرراتي» تظهر مواد سنتك الدراسية الحالية للفصلين. إن كانت القائمة فارغة فتواصل مع شؤون الطلاب للتحقق من التسجيل.',
    en: 'My courses: under My courses you see subjects for your current study year (both terms). If the list is empty, contact Student Affairs to check enrollment.',
  },
  {
    id: 'news',
    ar: 'الأخبار: آخر إعلانات الجامعة في «الأخبار» العامة أو من القائمة الجانبية داخل حسابك. افتح أي خبر للتفاصيل ويمكن طلب ملخص ذكي للمقال.',
    en: 'News: latest announcements under public News or from the sidebar inside your account. Open any item for details and an optional AI article summary.',
  },
  {
    id: 'security',
    ar: 'أمان الحساب: من بوابة الطالب → «الأمان» غيّر كلمة المرور وأنت مسجّل الدخول. إن نسيت كلمة المرور استخدم صفحة نسيت كلمة المرور قبل الدخول.',
    en: 'Account security: Student portal → Security to change password while signed in. If you forgot the password, use Forgot password before logging in.',
  },
  {
    id: 'faculty',
    ar: 'أعضاء التدريس: من بوابة هيئة التدريس يدخل الأستاذ علامات العملي ثم النظري بعد نشر العملي، ويراجع الشعب والتحليلات والأخبار. علامات الفصل الأول مكتملة؛ الإدخال الحالي للفصل الثاني وفق قواعد النظام.',
    en: 'Faculty: in the faculty portal instructors enter practical then theory grades after practical is published, and review classes, analytics, and news. First-term grades are closed; current entry follows second-term rules in the system.',
  },
  {
    id: 'testimonials',
    ar: 'تقييم الجامعة: يمكن للطلاب تقييم تجربتهم بالنجوم ونص قصير؛ بعد النشر يظهر التقييم في الصفحة الرئيسية. الإدارة تدير التقييمات المنشورة.',
    en: 'University reviews: students can rate their experience with stars and a short comment; published reviews appear on the home page. Administration manages published testimonials.',
  },
  {
    id: 'contact',
    ar: 'للاستفسارات خارج خدمات البوابة (مثل مواعيد الحضور أو أرقام هواتف غير مذكورة في النظام): راجع مكتب شؤون الطلاب في الحرم أو القنوات الرسمية للجامعة. هذا المساعد يشرح خدمات وصفحات الموقع والرسوم المعتمدة فيه فقط.',
    en: 'For questions outside portal services (e.g. campus appointment times or phone numbers not listed in the system): visit Student Affairs on campus or official university channels. This assistant only explains website services, pages, and configured portal fees.',
  },
];

export const FAQ_SUGGESTED_QUESTION_KEYS = [
  'faqQLogin',
  'faqQAppeals',
  'faqQTranscripts',
  'faqQTuition',
  'faqQLibrary',
  'faqQPassword',
  'faqQStudyPlan',
] as const;

export function formatKnowledgeBaseForPrompt(language: 'ar' | 'en'): string {
  return FAQ_KNOWLEDGE_BASE.map((entry, index) => {
    const text = language === 'en' ? entry.en : entry.ar;
    return `${index + 1}. [${entry.id}] ${text}`;
  }).join('\n');
}

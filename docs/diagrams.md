# مخططات النظام — بوابة SPU

> **الاستخدام:** انسخ الكود إلى [mermaid.live](https://mermaid.live) لرسم المخطط وتصديره.

---

## 1) DFD — المستوى 0 (Context Diagram)

### الكود

```
flowchart TB
    subgraph external["الكيانات الخارجية"]
        V([زائر / Visitor])
        ST([طالب / Student])
        FC([عضو هيئة تدريس / Faculty])
        AF([موظف شؤون / Affairs])
        AD([مدير نظام / Admin])
        MG([مدير كلية / Manager])
        LB([أمين مكتبة / Librarian])
        EO([ضابط امتحانات / Exam Officer])
        AI([Gemini API])
    end

    P0((P0: بوابة SPU))

    V -->|"أخبار، مكتبة، FAQ"| P0
    P0 -->|"محتوى عام"| V

    ST -->|"دخول، درجات، أقساط، طلبات"| P0
    P0 -->|"نتائج، إشعارات، PDF"| ST

    FC -->|"إدخال علامات"| P0
    P0 -->|"شعب، حالة الدفعات"| FC

    AF -->|"إنشاء طلاب، مراجعة طلبات"| P0
    P0 -->|"قوائم، PDF، سجلات"| AF

    AD -->|"إدارة مستخدمين وإعدادات"| P0
    P0 -->|"تقارير، سجلات تدقيق"| AD

    MG -->|"أخبار كلية، طلاب"| P0
    P0 -->|"إحصائيات"| MG

    LB -->|"رفع كتب"| P0
    P0 -->|"إحصائيات مكتبة"| LB

    EO -->|"كشوف، نشر درجات"| P0
    P0 -->|"طلبات معتمدة"| EO

    P0 <-->|"AI: تلخيص، FAQ"| AI
```

### شرح المخطط

مخطط السياق يُمثّل **حدود النظام** ككل. كل ما يقع داخل العملية المركزية **P0 (بوابة SPU)** يُعتبر جزءاً من المشروع: الواجهة، الخادم، قاعدة البيانات، الملفات المرفوعة، والمنطق البرمجي. ما يقع خارج الحدود هم **الكيانات الخارجية** التي تتعامل مع البوابة دون أن تكون جزءاً منها.

الهدف من هذا المستوى ليس شرح *كيف* يعمل النظام داخلياً، بل الإجابة عن سؤالين: **من يستخدم البوابة؟** و**ما نوع البيانات المتبادلة مع كل جهة؟**

### الكيانات الخارجية

| الكيان | علاقته بالنظام |
|--------|----------------|
| **زائر** | يصل لمحتوى عام دون حساب: تصفح الأخبار، المكتبة العامة، ومساعد الأسئلة الشائعة. |
| **طالب** | المستخدم الرئيسي للخدمات اليومية بعد تسجيل الدخول: درجات، أقساط، طلبات، مكتبة، أمان الحساب. |
| **عضو هيئة تدريس** | يُدخل ويتابع العلامات والتحليلات ضمن المقررات المسندة إليه. |
| **موظف شؤون** | ينشئ حسابات الطلاب ويراجع الطلبات التي تحتاج تحققاً إدارياً (كشوف، براءة ذمة، إعادة كلمة مرور). |
| **مدير نظام** | يدير المستخدمين والإعدادات العامة والخصومات ويراجع سجل النشاط على مستوى الجامعة. |
| **مدير كلية** | يتابع وينشر ضمن نطاق كليته: أخبار، طلاب، طلبات للإدارة. |
| **أمين مكتبة** | يدير المحتوى الرقمي للكتب ويتابع إحصائيات القراءة والتنزيل. |
| **ضابط امتحانات** | يعالج الكشوف المعتمدة ودفعات العلامات الجاهزة للنشر. |
| **Gemini API** | خدمة خارجية للمساعدة النصية (تلخيص، FAQ، اقتراح صياغة) — لا تتخذ قرارات أكاديمية. |

### تدفقات المعطيات

**من الزائر إلى النظام:** طلبات قراءة للمحتوى العام (أخبار، فهرس مكتبة، أسئلة FAQ). لا تمر بصلاحيات حساب كاملة.

**من النظام إلى الزائر:** صفحات ومحتوى عام للعرض في المتصفح.

**من الطالب إلى النظام:** بيانات اعتماد الدخول، استعلامات عن الدرجات والأقساط، نماذج طلبات (تظلم، كشف، براءة، خصم)، ملفات إثبات أو هوية عند الحاجة.

**من النظام إلى الطالب:** نتائج أكاديمية، حالة كل طلب، إشعارات، مستندات PDF (كشف، براءة)، وردود واجهة المستخدم.

**من التدريس إلى النظام:** علامات ومسودات وطلبات متابعة الشعب.

**من النظام إلى التدريس:** قوائم الطلاب المسجلين، حالة إرسال ونشر الدفعات.

**من الشؤون إلى النظام:** إنشاء طلاب، موافقة أو رفض طلبات، تحديث سجلات.

**من النظام إلى الشؤون:** قوائم الطلبات المعلّقة، ملفات الطلاب، مستندات للمراجعة.

**من الإدارة إلى النظام:** إدارة مستخدمين، مراجعة خصومات، ضبط إعدادات.

**من النظام إلى الإدارة:** تقارير لوحة التحكم، سجلات تدقيق، حالة النظام.

**من مدير الكلية / المكتبة / ضابط الامتحانات:** عمليات ضمن صلاحيات كل دور (أخبار، كتب، كشوف، علامات).

**من النظام إليهم:** إحصائيات، طلبات معتمدة، حالة المعاملات.

**مع Gemini (ثنائي الاتجاه):** النظام يرسل نصوصاً (خبر، سؤال، مسودة تظلم) ويتلقى اقتراحات أو إجابات للعرض على المستخدم — دون تحديث مباشر للسجلات الأكاديمية دون تأكيد بشري.

### ملاحظة

قاعدة البيانات ونظام الملفات **لا يظهران** في المستوى 0 لأنهما داخل حدود P0. يُفصَّلان في المستوى 1.

---

## 2) DFD — المستوى 1 (Level 1)

### الكود

```
flowchart TB
    subgraph actors["كيانات خارجية"]
        V([زائر])
        ST([طالب])
        FC([تدريس])
        AF([شؤون])
        AD([إدارة])
        EO([ضابط امتحانات])
        AI([Gemini])
    end

    P1((P1 مصادقة))
    P2((P2 أكاديمي))
    P3((P3 خدمات طلابية))
    P4((P4 أقساط))
    P5((P5 مكتبة))
    P6((P6 أخبار))
    P7((P7 إدارة))
    P8((P8 إشعارات))

    D1[(D1 مستخدمون)]
    D2[(D2 أكاديمي)]
    D3[(D3 طلبات)]
    D4[(D4 مكتبة)]
    D5[(D5 أخبار)]
    D6[(D6 مالي)]
    D7[(D7 تدقيق)]
    D8[(D8 ملفات)]

    V --> P5
    V --> P6
    P5 --> V
    P6 --> V

    ST --> P1
    ST --> P2
    ST --> P3
    ST --> P4
    ST --> P5
    ST --> P6
    P1 --> ST
    P2 --> ST
    P3 --> ST
    P4 --> ST
    P5 --> ST
    P6 --> ST
    P8 --> ST

    FC --> P1
    FC --> P2
    P1 --> FC
    P2 --> FC

    AF --> P1
    AF --> P3
    AF --> P7
    P3 --> AF
    P7 --> AF

    AD --> P4
    AD --> P7
    P4 --> AD
    P7 --> AD

    EO --> P2
    EO --> P3
    P2 --> EO
    P3 --> EO

    P1 <-->|جلسة| D1
    P1 <-->|إعادة كلمة مرور| D3
    P1 --> D8

    P2 <-->|درجات GPA| D2
    P2 <-->|تظلمات| D3

    P3 <-->|كشوف براءة| D3
    P3 --> D8
    P3 --> P8

    P4 <-->|أقساط خصومات| D6
    P4 --> D8
    P4 --> P8

    P5 <-->|كتب| D4
    P5 --> D8

    P6 <-->|مقالات| D5
    P6 --> D8
    P6 --> P8

    P7 <-->|مستخدمون| D1
    P7 --> D7

    P8 --> D3
```

### الكود (PlantUML)

> **الاستخدام:** انسخ الكود إلى [plantuml.com](https://www.plantuml.com/plantuml) أو [planttext.com](https://www.planttext.com).

```
@startuml SPU_DFD_Level_1
title DFD Level 1 — بوابة جامعة الشمال الخاصة (SPU Portal)

skinparam shadowing false
skinparam linetype ortho
skinparam defaultFontName Arial

skinparam rectangle<<entity>> {
  BackgroundColor #E3F2FD
  BorderColor #1565C0
}
skinparam usecase<<process>> {
  BackgroundColor #FFF8E1
  BorderColor #F9A825
  BorderThickness 2
}
skinparam database<<store>> {
  BackgroundColor #E8F5E9
  BorderColor #2E7D32
}

package "كيانات خارجية" {
  rectangle "زائر" as V <<entity>>
  rectangle "طالب" as ST <<entity>>
  rectangle "تدريس" as FC <<entity>>
  rectangle "شؤون" as AF <<entity>>
  rectangle "إدارة" as AD <<entity>>
  rectangle "ضابط امتحانات" as EO <<entity>>
}

package "عمليات النظام" {
  usecase "P1\nمصادقة" as P1 <<process>>
  usecase "P2\nأكاديمي" as P2 <<process>>
  usecase "P3\nخدمات طلابية" as P3 <<process>>
  usecase "P4\nأقساط" as P4 <<process>>
  usecase "P5\nمكتبة" as P5 <<process>>
  usecase "P6\nأخبار" as P6 <<process>>
  usecase "P7\nإدارة" as P7 <<process>>
  usecase "P8\nإشعارات" as P8 <<process>>
}

package "مخازن البيانات" {
  database "D1\nمستخدمون" as D1 <<store>>
  database "D2\nأكاديمي" as D2 <<store>>
  database "D3\nطلبات" as D3 <<store>>
  database "D4\nمكتبة" as D4 <<store>>
  database "D5\nأخبار" as D5 <<store>>
  database "D6\nمالي" as D6 <<store>>
  database "D7\nتدقيق" as D7 <<store>>
  database "D8\nملفات" as D8 <<store>>
}

' --- زائر
V --> P5
V --> P6
P5 --> V
P6 --> V

' --- طالب
ST --> P1
ST --> P2
ST --> P3
ST --> P4
ST --> P5
ST --> P6
P1 --> ST
P2 --> ST
P3 --> ST
P4 --> ST
P5 --> ST
P6 --> ST
P8 --> ST

' --- تدريس
FC --> P1
FC --> P2
P1 --> FC
P2 --> FC

' --- شؤون
AF --> P1
AF --> P3
AF --> P7
P3 --> AF
P7 --> AF

' --- إدارة
AD --> P4
AD --> P7
P4 --> AD
P7 --> AD

' --- ضابط امتحانات
EO --> P2
EO --> P3
P2 --> EO
P3 --> EO

' --- عمليات ↔ مخازن
P1 <--> D1 : جلسة
P1 <--> D3 : إعادة كلمة مرور
P1 --> D8 : صور هوية

P2 <--> D2 : درجات / GPA
P2 <--> D3 : تظلمات

P3 <--> D3 : كشوف / براءة
P3 --> D8 : PDF
P3 --> P8 : حدث إشعار

P4 <--> D6 : أقساط / خصومات
P4 --> D8 : إثبات
P4 --> P8 : حدث إشعار

P5 <--> D4 : كتب
P5 --> D8 : PDF كتاب

P6 <--> D5 : مقالات
P6 --> D8 : صور
P6 --> P8 : حدث إشعار

P7 <--> D1 : مستخدمون
P7 --> D7 : سجل تدقيق

P8 --> D3 : إشعارات

@enduml
```

### شرح المخطط

المستوى 1 يُفكّك **P0** إلى **عمليات فرعية** تمثل مجالات النظام الرئيسية، و**مخازن بيانات** تمثل أماكن التخزين الدائم. الكيانات الخارجية تبقى كما في المستوى 0، لكن يظهر الآن **مسار المعطيات داخل النظام**: أي عملية تستقبل ماذا، وأين تُحفظ النتائج، ومن أين تُقرأ لاحقاً.

العملية **P8 (إشعارات)** ليست خدمة يطلبها المستخدم مباشرة دائماً؛ بل تُفعَّل عندما تتغير حالة مهمة في عمليات أخرى (موافقة طلب، نشر درجة، …) لتبليغ المستخدم المعني.

### العمليات

| العملية | ماذا تفعل في النظام |
|---------|---------------------|
| **P1 — مصادقة وأمان** | تسجيل الدخول والخروج، التحقق من الهوية، تغيير كلمة المرور، طلب إعادة التعيين مع صور الهوية. |
| **P2 — أكاديمي** | المقررات، الدرجات، المعدل، التظلمات، إرسال ونشر العلامات (عملي/نظري). |
| **P3 — خدمات طلابية** | طلبات الكشوف وبراءة الذمة، إدارة سجل الطالب من جهة الشؤون، توليد PDF. |
| **P4 — أقساط** | ملخص الأقساط، محاكاة الدفع، طلبات الخصم مع إثبات. |
| **P5 — مكتبة** | فهرس الكتب، قراءة/تنزيل، المفضلة. |
| **P6 — أخبار** | نشر وعرض الأخبار والإعلانات (عام أو حسب الكلية). |
| **P7 — إدارة** | إدارة المستخدمين والأدوار، الهيكل الجامعي، الإعدادات، التقييمات. |
| **P8 — إشعارات** | إنشاء وإرسال إشعارات للمستخدمين عند أحداث النظام. |

### مخازن البيانات

| المخزن | محتوى المخزن |
|--------|---------------|
| **D1 — مستخدمون** | حسابات، أدوار، ربط الطالب بالقسم والكلية، كلمات مرور مشفّرة. |
| **D2 — أكاديمي** | تسجيل مقررات، نتائج امتحانات، معدل، دفعات علامات. |
| **D3 — طلبات** | كشوف، براءة ذمة، تظلمات، خصومات، إعادة كلمة مرور، إشعارات مرتبطة. |
| **D4 — مكتبة** | بيانات الكتب، المفضلة، عدادات الاستخدام. |
| **D5 — أخبار** | مقالات، فئات، نطاق كلية، ملخصات. |
| **D6 — مالي** | أقساط، حالة الدفع، تفاصيل الخصومات. |
| **D7 — تدقيق** | سجل من فعل ماذا ومتى — للمراجعة الإدارية. |
| **D8 — ملفات** | PDF كتب، إثباتات، صور هوية، أغلفة أخبار، كشوف وبراءة مولّدة. |

D1–D7 في PostgreSQL. D8 على نظام الملفات (`uploads/`).

### تدفقات المعطيات بين العمليات والمخازن

**P1 ↔ D1:** عند الدخول تُقرأ بيانات المستخدم وتُتحقق كلمة المرور؛ تُنشأ جلسة. عند تغيير كلمة المرور تُحدَّث D1.

**P1 ↔ D3 و P1 → D8:** طلب إعادة كلمة المرور يُسجَّل في D3؛ صور الهوية تُخزَّن في D8.

**P2 ↔ D2:** قراءة وكتابة الدرجات والتسجيل والمعدل.

**P2 ↔ D3:** التظلمات ودفعات العلامات كطلبات/سجلات عمل.

**P3 ↔ D3:** دورة حياة طلبات الكشف وبراءة الذمة (معلّق → معتمد → مرفوض → مُسلَّم).

**P3 → D8:** توليد PDF أو حفظ مستندات مرتبطة بالطلب.

**P3 → P8:** عند تقديم أو تغيير حالة طلب، يُبلَّغ الطالب أو الشؤون.

**P4 ↔ D6:** أقساط الطالب وحالة الدفع.

**P4 ↔ D3 و P4 → D8:** طلبات الخصم وملفات الإثبات.

**P4 → P8:** إبلاغ الطالب بنتيجة مراجعة الخصم.

**P5 ↔ D4 و P5 → D8:** بيانات الكتب وملفات PDF.

**P6 ↔ D5 و P6 → D8:** مقالات الأخبار والصور.

**P6 → P8:** إشعار عند نشر خبر جديد.

**P7 ↔ D1 و P7 → D7:** إدارة المستخدمين وتسجيل كل عملية إدارية.

**P8 → D3:** تخزين الإشعارات المرتبطة بالطلبات والأحداث.

### سينarios تدفق (أمثلة عملية)

**1. تسجيل دخول طالب**  
الطالب يرسل بيانات الدخول → P1 تتحقق من D1 → تُعاد جلسة ودور المستخدم → الطالب يصل للوحة المناسبة.

**2. طلب كشف رسمي**  
الطالب يقدّم الطلب → P3 تحفظ في D3 (معلّق) → P8 تُشعر الشؤون → موظف الشؤون يوافق → P3 تولّد PDF في D8 → P8 تُشعر الطالب → ضابط الامتحانات يكمل المعالجة عبر P2/P3.

**3. إدخال ونشر علامات**  
التدريس يرسل العلامات → P2 تحفظ دفعة في D3 → ضابط الامتحانات ينشر → P2 تحدّث D2 → P8 تُشعر الطالب.

**4. طلب خصم**  
الطالب يرفع إثباتاً → P4 تحفظ الطلب في D3 والملف في D8 → الإدارة تراجع → P4 تحدّث D6 → P8 تُبلّغ الطالب.

**5. إعادة كلمة مرور**  
الطالب يرسل بريداً وصورتي هوية → P1 تحفظ الطلب في D3 والصور في D8 → الشؤون توافق → الطالب يعيّن كلمة مرور جديدة → P1 تحدّث D1.

### العلاقة بين المستويين 0 و 1

المستوى 0: **P0 = النظام كصندوق واحد**.  
المستوى 1: **P0 = P1 + P2 + … + P8 + D1 + … + D8** — نفس الحدود، لكن بتفصيل داخلي.

---

## 3) مخطط Use Case (حالات الاستخدام)

### الكود (Mermaid)

> Mermaid لا يدعم Use Case رسمياً؛ هذا التمثيل بـ `flowchart` مع تجميع حسب المجال.

```
flowchart TB
    subgraph actors["الممثلون"]
        V([زائر])
        ST([طالب])
        FC([تدريس])
        AF([شؤون])
        AD([إدارة])
        MG([مدير كلية])
        LB([مكتبة])
        EO([ضابط امتحانات])
    end

    subgraph publicUC["محتوى عام"]
        UC1([تصفح الأخبار])
        UC2([تصفح المكتبة])
        UC3([مساعد FAQ])
    end

    subgraph authUC["مصادقة وأمان"]
        UC4([تسجيل الدخول])
        UC5([تغيير كلمة المرور])
        UC6([طلب إعادة كلمة المرور])
        UC7([مراجعة إعادة كلمة المرور])
        UC8([تعيين كلمة مرور جديدة])
    end

    subgraph academicUC["أكاديمي"]
        UC9([عرض الدرجات والمعدل])
        UC10([تقديم تظلم])
        UC11([إدخال علامات])
        UC12([نشر علامات])
        UC13([مراجعة تظلم])
    end

    subgraph servicesUC["خدمات طلابية"]
        UC14([طلب كشف])
        UC15([موافقة كشف])
        UC16([توليد PDF كشف])
        UC17([طلب براءة ذمة])
        UC18([إنشاء حساب طالب])
    end

    subgraph financeUC["مالي"]
        UC19([عرض الأقساط])
        UC20([دفع محاكى])
        UC21([طلب خصم])
        UC22([مراجعة خصم])
    end

    subgraph libNewsUC["مكتبة وأخبار"]
        UC23([رفع كتاب])
        UC24([قراءة/تنزيل كتاب])
        UC25([نشر خبر])
    end

    subgraph adminUC["إدارة"]
        UC26([إدارة مستخدمين])
        UC27([سجل تدقيق])
        UC28([إعدادات مالية])
    end

    V --> UC1
    V --> UC2
    V --> UC3
    ST --> UC4
    ST --> UC5
    ST --> UC6
    ST --> UC9
    ST --> UC10
    ST --> UC14
    ST --> UC17
    ST --> UC19
    ST --> UC20
    ST --> UC21
    ST --> UC24
    ST --> UC8
    FC --> UC4
    FC --> UC11
    AF --> UC4
    AF --> UC7
    AF --> UC15
    AF --> UC18
    AD --> UC4
    AD --> UC13
    AD --> UC22
    AD --> UC26
    AD --> UC27
    AD --> UC28
    MG --> UC4
    MG --> UC25
    LB --> UC4
    LB --> UC23
    EO --> UC4
    EO --> UC12
    EO --> UC16
    UC6 -.-> UC7
    UC7 -.-> UC8
    UC14 -.-> UC15
    UC15 -.-> UC16
    UC11 -.-> UC12
```

### الكود (PlantUML)

```
@startuml SPU_UseCase
left to right direction
skinparam packageStyle rectangle

actor "زائر" as V
actor "طالب" as ST
actor "تدريس" as FC
actor "شؤون" as AF
actor "إدارة" as AD
actor "مدير كلية" as MG
actor "مكتبة" as LB
actor "ضابط امتحانات" as EO

rectangle "بوابة SPU" {

  package "عام" {
    usecase "تصفح الأخبار" as UC1
    usecase "تصفح المكتبة" as UC2
    usecase "مساعد FAQ" as UC3
  }

  package "مصادقة" {
    usecase "تسجيل الدخول" as UC4
    usecase "تغيير كلمة المرور" as UC5
    usecase "طلب إعادة كلمة مرور" as UC6
    usecase "مراجعة إعادة كلمة مرور" as UC7
    usecase "تعيين كلمة مرور جديدة" as UC8
  }

  package "أكاديمي" {
    usecase "عرض الدرجات" as UC9
    usecase "تقديم تظلم" as UC10
    usecase "إدخال علامات" as UC11
    usecase "نشر علامات" as UC12
    usecase "مراجعة تظلم" as UC13
  }

  package "خدمات طلابية" {
    usecase "طلب كشف" as UC14
    usecase "موافقة كشف" as UC15
    usecase "توليد PDF كشف" as UC16
    usecase "طلب براءة ذمة" as UC17
    usecase "إنشاء حساب طالب" as UC18
  }

  package "مالي" {
    usecase "عرض الأقساط" as UC19
    usecase "دفع محاكى" as UC20
    usecase "طلب خصم" as UC21
    usecase "مراجعة خصم" as UC22
  }

  package "مكتبة وأخبار" {
    usecase "رفع كتاب" as UC23
    usecase "قراءة/تنزيل" as UC24
    usecase "نشر خبر" as UC25
  }

  package "إدارة" {
    usecase "إدارة مستخدمين" as UC26
    usecase "سجل تدقيق" as UC27
    usecase "إعدادات مالية" as UC28
  }
}

V --> UC1
V --> UC2
V --> UC3
ST --> UC4
ST --> UC5
ST --> UC6
ST --> UC8
ST --> UC9
ST --> UC10
ST --> UC14
ST --> UC17
ST --> UC19
ST --> UC20
ST --> UC21
ST --> UC24
FC --> UC4
FC --> UC11
AF --> UC4
AF --> UC7
AF --> UC15
AF --> UC18
AD --> UC4
AD --> UC13
AD --> UC22
AD --> UC26
AD --> UC27
AD --> UC28
MG --> UC4
MG --> UC25
LB --> UC4
LB --> UC23
EO --> UC4
EO --> UC12
EO --> UC16

UC6 ..> UC7 : <<include>>
UC7 ..> UC8 : <<include>>
UC14 ..> UC15 : <<extend>>
UC15 ..> UC16 : <<include>>
UC11 ..> UC12 : <<extend>>

@enduml
```

### شرح المخطط

مخطط حالات الاستخدام يُجيب: **من يفعل ماذا داخل النظام؟** دون الدخول في تفاصيل الشاشات أو قاعدة البيانات.

**الممثلون (Actors):** ثمانية أدوار + زائر. كل ممثل ليس بالضرورة «شخصاً واحداً» بل **فئة مستخدمين** بصلاحيات مشتركة.

**حالات الاستخدام:** دوائر/عُقد تمثل وظيفة يستفيد منها ممثل — مثل «طلب كشف» أو «نشر علامات».

**العلاقات بين الحالات (في PlantUML):**
- `..>` متقطع: ترتيب أو اعتماد (طلب إعادة كلمة مرور يتبعه مراجعة ثم تعيين جديد).
- طلب الكشف → موافقة الشؤون → توليد PDF: سلسلة عمل متعددة الأدوار.

**ملاحظة مهمة للمشروع:** لا يوجد «تسجيل ذاتي للطالب» — إنشاء الحساب عبر **شؤون** أو **إدارة** (UC18).

| المجموعة | أهم الحالات | الممثلون الرئيسيون |
|----------|-------------|---------------------|
| عام | أخبار، مكتبة، FAQ | زائر، طالب |
| مصادقة | دخول، كلمة مرور، إعادة تعيين | الجميع (حسب الحاجة) |
| أكاديمي | درجات، تظلم، إدخال/نشر علامات | طالب، تدريس، إدارة، ضابط |
| خدمات طلابية | كشف، براءة، إنشاء طالب | طالب، شؤون، ضابط |
| مالي | أقساط، خصم | طالب، إدارة |
| مكتبة وأخبار | كتب، نشر | مكتبة، مدير كلية |
| إدارة | مستخدمون، تدقيق، إعدادات | إدارة |

---

## 4) مخطط Class Diagram (مخطط الأصناف)

يُقدَّم على مستويين: **أصناف المجال (Domain)** و**طبقة الخادم (MVCS)**.

### 4أ) أصناف المجال — الكود (Mermaid)

```
classDiagram
    direction TB

  class User {
    +UUID id
    +String name
    +String email
    +UserRole role
    +Boolean active
  }

  class Student {
    +UUID id
    +String academicNumber
    +Int currentSemester
    +String academicYear
  }

  class College {
    +UUID id
    +String name
  }

  class Department {
    +UUID id
    +String code
    +String name
  }

  class Course {
    +UUID id
    +String code
    +String name
  }

  class FacultyCourse {
    +String semester
    +String academicYear
  }

  class ExamResult {
    +Decimal score
    +Decimal practicalScore
    +Decimal theoryScore
  }

  class GradeAppeal {
    +String reason
    +GradeAppealStatus status
  }

  class TranscriptRequest {
    +TranscriptRequestStatus status
    +Boolean feePaid
  }

  class Book {
    +String title
    +String filePath
    +Int downloadsCount
  }

  class News {
    +String title
    +NewsCategory category
  }

  class StudentTuitionInstallment {
    +Decimal amountDue
    +TuitionInstallmentStatus status
  }

  class DiscountRequest {
    +DiscountRequestType type
    +DiscountRequestStatus status
  }

  class PasswordResetRequest {
    +PasswordResetRequestStatus status
  }

  class Notification {
    +NotificationKind kind
    +Boolean read
  }

  User "1" --> "0..1" Student : studentProfile
  College "1" --> "*" Department
  College "1" --> "*" User
  Department "1" --> "*" Student
  Department "1" --> "*" Course
  Student "1" --> "*" Enrollment
  Course "1" --> "*" Enrollment
  Student "1" --> "*" ExamResult
  FacultyCourse "1" --> "*" ExamResult
  Course "1" --> "*" FacultyCourse
  User "1" --> "*" FacultyCourse : teaches
  ExamResult "1" --> "*" GradeAppeal
  Student "1" --> "*" GradeAppeal
  Student "1" --> "*" TranscriptRequest
  Student "1" --> "*" StudentTuitionInstallment
  Student "1" --> "*" DiscountRequest
  User "1" --> "*" PasswordResetRequest
  User "1" --> "*" Notification
  User "1" --> "*" News : authors
  Department "0..1" --> "*" Book
  College "0..1" --> "*" News
```

### 4أ) أصناف المجال — الكود (PlantUML)

```
@startuml SPU_Domain_Classes
skinparam classAttributeIconSize 0

class User {
  +id: UUID
  +name: String
  +email: String
  +role: UserRole
  +active: Boolean
}

class Student {
  +id: UUID
  +academicNumber: String
  +currentSemester: Int
  +academicYear: String
}

class College {
  +id: UUID
  +name: String
}

class Department {
  +id: UUID
  +code: String
  +name: String
}

class Course {
  +id: UUID
  +code: String
  +name: String
}

class FacultyCourse {
  +semester: String
  +academicYear: String
}

class ExamResult {
  +score: Decimal
  +practicalScore: Decimal
  +theoryScore: Decimal
}

class GradeAppeal {
  +reason: String
  +status: GradeAppealStatus
}

class TranscriptRequest {
  +status: TranscriptRequestStatus
  +feePaid: Boolean
}

class Book {
  +title: String
  +filePath: String
}

class News {
  +title: String
  +category: NewsCategory
}

class StudentTuitionInstallment {
  +amountDue: Decimal
  +status: TuitionInstallmentStatus
}

class DiscountRequest {
  +type: DiscountRequestType
  +status: DiscountRequestStatus
}

class PasswordResetRequest {
  +status: PasswordResetRequestStatus
}

class Notification {
  +kind: NotificationKind
  +read: Boolean
}

User "1" -- "0..1" Student : profile
College "1" -- "*" Department
Department "1" -- "*" Student
Department "1" -- "*" Course
Student "1" -- "*" ExamResult
FacultyCourse "1" -- "*" ExamResult
Course "1" -- "*" FacultyCourse
User "1" -- "*" FacultyCourse
ExamResult "1" -- "*" GradeAppeal
Student "1" -- "*" TranscriptRequest
Student "1" -- "*" StudentTuitionInstallment
Student "1" -- "*" DiscountRequest
User "1" -- "*" PasswordResetRequest
User "1" -- "*" Notification
User "1" -- "*" News
Department "0..1" -- "*" Book

@enduml
```

### 4ب) طبقة الخادم MVCS — الكود (Mermaid)

```
classDiagram
    direction LR

  class AuthController {
    +login()
    +logout()
    +changePassword()
  }

  class AuthService {
    +login()
    +changePassword()
  }

  class AuthRepository {
    +findByEmail()
    +updatePassword()
  }

  class StudentServicesController {
    +createStudent()
    +listTranscripts()
    +reviewTranscript()
  }

  class StudentServicesService {
    +createStudent()
    +approveTranscript()
  }

  class StudentServicesRepository {
    +createStudentUser()
    +findTranscript()
  }

  class PrismaClient {
    +user
    +student
    +transcriptRequest
  }

  AuthController --> AuthService : يستدعي
  AuthService --> AuthRepository : يستدعي
  AuthRepository --> PrismaClient : ORM

  StudentServicesController --> StudentServicesService
  StudentServicesService --> StudentServicesRepository
  StudentServicesRepository --> PrismaClient

  note for AuthController "طبقة Controller\nHTTP فقط"
  note for AuthService "طبقة Service\nقواعد العمل"
  note for AuthRepository "طبقة Repository\nوصول البيانات"
```

### 4ب) طبقة الخادم MVCS — الكود (PlantUML)

```
@startuml SPU_MVCS_Classes
skinparam classAttributeIconSize 0

package "Controller" {
  class AuthController {
    +login()
    +logout()
    +changePassword()
  }
  class StudentServicesController {
    +createStudent()
    +reviewTranscript()
  }
  class TuitionController {
    +submitDiscount()
    +simulatePayment()
  }
}

package "Service" {
  class AuthService {
    +login()
    +changePassword()
  }
  class StudentServicesService {
    +createStudent()
    +approveTranscript()
  }
  class TuitionService {
    +submitDiscountRequest()
  }
}

package "Repository" {
  class AuthRepository {
    +findByEmail()
    +updatePassword()
  }
  class StudentServicesRepository {
    +createStudentUser()
  }
  class TuitionRepository {
    +createDiscountRequest()
  }
}

class PrismaClient <<ORM>>

AuthController --> AuthService
AuthService --> AuthRepository
AuthRepository --> PrismaClient

StudentServicesController --> StudentServicesService
StudentServicesService --> StudentServicesRepository
StudentServicesRepository --> PrismaClient

TuitionController --> TuitionService
TuitionService --> TuitionRepository
TuitionRepository --> PrismaClient

@enduml
```

### شرح مخطط الأصناف

**مخطط المجال** يصف **الكيانات الأساسية** في النظام وعلاقاتها (تركيب، ارتباط، تعددية). مصدره `schema.prisma`.

- **User** صنف مركزي: كل مستخدم له دور. الطالب **تخصيص** (specialization) عبر `Student` بعلاقة 1:0..1.
- **College → Department → Course** يمثل الهيكل الجامعي.
- **Student** يرتبط بالطلبات والنتائج: `ExamResult`, `TranscriptRequest`, `DiscountRequest`, …
- **FacultyCourse** يربط عضو التدريس بالمقرر في فصل معين — أساس إدخال العلامات.

**مخطط MVCS** يصف **البنية البرمجية** لا البيانات:
- **Controller:** استقبال HTTP والتحقق من المدخلات.
- **Service:** منطق العمل (من يجوز؟ ما الحالة التالية؟).
- **Repository:** استعلامات Prisma فقط.
- **PrismaClient:** جسر إلى PostgreSQL.

كل مجال (`auth`, `studentServices`, `tuition`, …) يكرر هذا النمط — محاكاة تنظيم NestJS على Express.

---

## 5) مخطط Database (ERD)

### الكود (Mermaid)

```
erDiagram
    USER ||--o| STUDENT : has_profile
    COLLEGE ||--o{ USER : has_users
    COLLEGE ||--|{ DEPARTMENT : contains
    DEPARTMENT ||--|{ STUDENT : has_students
    DEPARTMENT ||--|{ COURSE : offers
    STUDENT ||--|{ ENROLLMENT : has
    COURSE ||--|{ ENROLLMENT : includes
    USER ||--|{ FACULTY_COURSE : teaches
    COURSE ||--|{ FACULTY_COURSE : section
    FACULTY_COURSE ||--|{ EXAM_RESULT : grades
    STUDENT ||--|{ EXAM_RESULT : receives
    EXAM_RESULT ||--o{ GRADE_APPEAL : appealed
    STUDENT ||--|{ TRANSCRIPT_REQUEST : requests
    STUDENT ||--|{ CLEARANCE_REQUEST : requests
    STUDENT ||--|{ TUITION_INSTALLMENT : owes
    TUITION_INSTALLMENT ||--o{ TUITION_PAYMENT : paid_by
    STUDENT ||--|{ DISCOUNT_REQUEST : submits
    USER ||--|{ PASSWORD_RESET : requests
    USER ||--|{ NOTIFICATION : receives
    USER ||--|{ NEWS : authors
    COLLEGE ||--o{ NEWS : scopes
    DEPARTMENT ||--o{ BOOK : tags
    USER ||--|{ BOOK : adds
    USER ||--o{ BOOK_FAVORITE : favorites
    BOOK ||--|{ BOOK_FAVORITE : saved_in
    USER ||--|{ AUDIT_LOG : performs

    USER {
        string id PK
        string email
        string password
        string role
        boolean active
        string college_id FK
    }

    STUDENT {
        string id PK
        string user_id FK
        string department_id FK
        string academic_number
        int current_semester
    }

    COLLEGE {
        string id PK
        string name
    }

    DEPARTMENT {
        string id PK
        string code
        string college_id FK
    }

    COURSE {
        string id PK
        string code
        string department_id FK
    }

    ENROLLMENT {
        string id PK
        string student_id FK
        string course_id FK
    }

    FACULTY_COURSE {
        string id PK
        string faculty_id FK
        string course_id FK
    }

    EXAM_RESULT {
        string id PK
        string student_id FK
        string faculty_course_id FK
        float score
    }

    GRADE_APPEAL {
        string id PK
        string student_id FK
        string exam_result_id FK
        string status
    }

    TRANSCRIPT_REQUEST {
        string id PK
        string student_id FK
        string status
        boolean fee_paid
    }

    CLEARANCE_REQUEST {
        string id PK
        string student_id FK
        string status
    }

    TUITION_INSTALLMENT {
        string id PK
        string student_id FK
        float amount_due
        string status
    }

    TUITION_PAYMENT {
        string id PK
        string installment_id FK
        float amount
    }

    DISCOUNT_REQUEST {
        string id PK
        string student_id FK
        string status
    }

    PASSWORD_RESET {
        string id PK
        string user_id FK
        string status
    }

    BOOK {
        string id PK
        string title
        string file_path
        string added_by FK
    }

    BOOK_FAVORITE {
        string id PK
        string user_id FK
        string book_id FK
    }

    NEWS {
        string id PK
        string title
        string author_id FK
        string college_id FK
    }

    NOTIFICATION {
        string id PK
        string user_id FK
        string kind
        boolean read
    }

    AUDIT_LOG {
        string id PK
        string user_id FK
        string action
        string entity
    }
```

### الكود (PlantUML)

```
@startuml SPU_ERD
!define Table(name,desc) class name as "desc" << (T,#FFAAAA) >>
hide methods
hide stereotypes

entity "users" as users {
  * id : UUID <<PK>>
  --
  * email : VARCHAR <<UK>>
  * password : VARCHAR
  * role : UserRole
  active : BOOLEAN
  college_id : UUID <<FK>>
}

entity "students" as students {
  * id : UUID <<PK>>
  --
  * user_id : UUID <<FK,UK>>
  * department_id : UUID <<FK>>
  * academic_number : VARCHAR <<UK>>
  current_semester : INT
  academic_year : VARCHAR
}

entity "colleges" as colleges {
  * id : UUID <<PK>>
  --
  * name : VARCHAR
}

entity "departments" as departments {
  * id : UUID <<PK>>
  --
  * code : VARCHAR <<UK>>
  * college_id : UUID <<FK>>
  * name : VARCHAR
}

entity "courses" as courses {
  * id : UUID <<PK>>
  --
  * code : VARCHAR <<UK>>
  * department_id : UUID <<FK>>
  * name : VARCHAR
}

entity "faculty_courses" as faculty_courses {
  * id : UUID <<PK>>
  --
  * faculty_id : UUID <<FK>>
  * course_id : UUID <<FK>>
  semester : VARCHAR
  academic_year : VARCHAR
}

entity "exam_results" as exam_results {
  * id : UUID <<PK>>
  --
  * student_id : UUID <<FK>>
  * faculty_course_id : UUID <<FK>>
  score : DECIMAL
  practical_score : DECIMAL
  theory_score : DECIMAL
}

entity "grade_appeals" as grade_appeals {
  * id : UUID <<PK>>
  --
  * student_id : UUID <<FK>>
  * exam_result_id : UUID <<FK>>
  status : GradeAppealStatus
}

entity "transcript_requests" as transcript_requests {
  * id : UUID <<PK>>
  --
  * student_id : UUID <<FK>>
  status : TranscriptRequestStatus
  fee_paid : BOOLEAN
  file_path : TEXT
}

entity "clearance_certificate_requests" as clearances {
  * id : UUID <<PK>>
  --
  * student_id : UUID <<FK>>
  status : ClearanceRequestStatus
}

entity "books" as books {
  * id : UUID <<PK>>
  --
  * title : VARCHAR
  * file_path : TEXT
  added_by : UUID <<FK>>
}

entity "news" as news {
  * id : UUID <<PK>>
  --
  * title : VARCHAR
  * author_id : UUID <<FK>>
  college_id : UUID <<FK>>
  category : NewsCategory
}

entity "student_tuition_installments" as installments {
  * id : UUID <<PK>>
  --
  * student_id : UUID <<FK>>
  amount_due : DECIMAL
  status : TuitionInstallmentStatus
}

entity "discount_requests" as discounts {
  * id : UUID <<PK>>
  --
  * student_id : UUID <<FK>>
  status : DiscountRequestStatus
}

entity "password_reset_requests" as pwd_reset {
  * id : UUID <<PK>>
  --
  * user_id : UUID <<FK>>
  status : PasswordResetRequestStatus
}

entity "notifications" as notifications {
  * id : UUID <<PK>>
  --
  * user_id : UUID <<FK>>
  kind : NotificationKind
  read : BOOLEAN
}

entity "audit_logs" as audit_logs {
  * id : UUID <<PK>>
  --
  * user_id : UUID <<FK>>
  action : VARCHAR
  entity : VARCHAR
}

users ||--o| students
colleges ||--|{ departments
departments ||--|{ students
departments ||--|{ courses
users ||--|{ faculty_courses
courses ||--|{ faculty_courses
students ||--|{ exam_results
faculty_courses ||--|{ exam_results
exam_results ||--o{ grade_appeals
students ||--|{ transcript_requests
students ||--|{ clearances
students ||--|{ installments
students ||--|{ discounts
users ||--|{ pwd_reset
users ||--|{ notifications
users ||--|{ news
colleges ||--o{ news
users ||--|{ books
users ||--|{ audit_logs

@enduml
```

### شرح مخطط قاعدة البيانات

مخطط ERD يُظهر **الجداول** (كيانات التخزين)، **الحقول الأساسية**، و**العلاقات** (مفتاح أجنبي FK، تعددية).

**النواة المركزية:**
- `users` ← كل حساب في النظام.
- `students` ← توسعة 1:1 للمستخدم بدور طالب (رقم جامعي، قسم، سنة).
- `colleges` → `departments` → `courses` ← الهيكل التنظيمي.

**المسار الأكاديمي:**
- `faculty_courses` يربط أستاذاً بمقرر في فصل.
- `exam_results` يخزن نتيجة طالب في شعبة.
- `grade_appeals` مرتبط بنتيجة محددة.

**الطلبات الإدارية (جدول لكل نوع):**
- `transcript_requests`, `clearance_certificate_requests`, `discount_requests`, `password_reset_requests` — كلها مرتبطة بـ `students` أو `users` مع حقل `status` لدورة الحياة.

**المالية:**
- `student_tuition_installments` + `tuition_payments` (علاقة قسط ← دفعات).

**المحتوى والتتبع:**
- `books`, `news` للمكتبة والإعلانات.
- `notifications` لإبلاغ المستخدمين.
- `audit_logs` لتتبع الإجراءات الإدارية.

**رموز العلاقات:**
- `||--||` واحد لواحد
- `||--|{` واحد لكثير
- `}o--o{` اختياري/كثير

المخطط يختصر جداول ثانوية (`book_keywords`, `news_images`, `grade_submissions`, …) للوضوح؛ التفاصيل الكاملة في `server/prisma/schema.prisma`.

---

## فهرس المخططات

| # | النوع | Mermaid | PlantUML | الحالة |
|---|--------|---------|----------|--------|
| 1 | DFD Level 0 | ✅ | — | ✅ |
| 2 | DFD Level 1 | ✅ | ✅ | ✅ |
| 3 | Use Case | ✅ | ✅ | ✅ |
| 4 | Class (Domain + MVCS) | ✅ | ✅ | ✅ |
| 5 | Database ERD | ✅ | ✅ | ✅ |
| 6 | DFD Level 2 | ⏳ | ⏳ | ⏳ |

---

*المراجع: [1-requirements-and-actors.md](1-requirements-and-actors.md) · [2-database-schema.md](2-database-schema.md) · [3-architecture.md](3-architecture.md) · `server/prisma/schema.prisma`*

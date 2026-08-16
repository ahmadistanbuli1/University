# مخططات مختصرة للمناقشة — A4 Friendly

> **الهدف:** مخططات **واضحة وغير متشابكة** تناسب ورق **A4** في Word.  
> **الاستخدام:** انسخ الكود فقط إلى [mermaid.live](https://mermaid.live) أو [plantuml.com](https://www.plantuml.com/plantuml) → Export **SVG/PNG** → إدراج في Word بعرض الصفحة.

### إعداد التصدير المقترح
| الأداة | إعداد الحجم |
|--------|-------------|
| mermaid.live | Theme: default · Export SVG · في Word: عرض ≈ 15–16 سم |
| PlantUML | استخدم `scale 0.85` الموجود في الكود |

---

## 1) DFD Level 1

### 1-أ) Mermaid (موصى به لـ A4)

```mermaid
flowchart LR
  subgraph E["Actors"]
    V([Visitor])
    ST([Student])
    FC([Faculty])
    AF([Affairs])
    AD([Admin])
    EO([ExamOff])
  end

  subgraph P["Processes"]
    P1((P1 Auth))
    P2((P2 Academic))
    P3((P3 Services))
    P4((P4 Tuition))
    P5((P5 Library))
    P6((P6 News))
    P7((P7 Admin))
    P8((P8 Notify))
  end

  subgraph D["Data Stores"]
    D1[(D1 Users)]
    D2[(D2 Grades)]
    D3[(D3 Requests)]
    D4[(D4 Books)]
    D5[(D5 News)]
    D6[(D6 Finance)]
  end

  V --> P5 & P6
  ST --> P1 & P2 & P3 & P4
  FC --> P1 & P2
  AF --> P1 & P3 & P4 & P7
  AD --> P4 & P7
  EO --> P2 & P3

  P1 <--> D1
  P2 <--> D2
  P2 & P3 <--> D3
  P4 <--> D6
  P5 <--> D4
  P6 <--> D5
  P7 <--> D1
  P3 & P4 & P6 --> P8
  P8 --> ST
```

### 1-ب) PlantUML (بديل مرتب)

```plantuml
@startuml DFD_L1_A4
scale 0.8
skinparam shadowing false
skinparam linetype ortho
left to right direction

rectangle "Actors" {
  actor Visitor as V
  actor Student as ST
  actor Faculty as FC
  actor Affairs as AF
  actor Admin as AD
  actor ExamOfficer as EO
}

rectangle "Processes" {
  usecase "P1 Auth" as P1
  usecase "P2 Academic" as P2
  usecase "P3 Services" as P3
  usecase "P4 Tuition" as P4
  usecase "P5 Library" as P5
  usecase "P6 News" as P6
  usecase "P7 Admin" as P7
  usecase "P8 Notify" as P8
}

database "D1 Users" as D1
database "D2 Grades" as D2
database "D3 Requests" as D3
database "D4 Books" as D4
database "D5 News" as D5
database "D6 Finance" as D6

V --> P5
V --> P6
ST --> P1
ST --> P2
ST --> P3
ST --> P4
FC --> P1
FC --> P2
AF --> P1
AF --> P3
AF --> P4
AF --> P7
AD --> P4
AD --> P7
EO --> P2
EO --> P3

P1 --> D1
P2 --> D2
P2 --> D3
P3 --> D3
P4 --> D6
P5 --> D4
P6 --> D5
P7 --> D1
P3 --> P8
P4 --> P8
P8 --> ST
@enduml
```

### ملخص سريع
| رمز | المعنى |
|-----|--------|
| P1–P8 | العمليات الأساسية للبوابة |
| D1–D6 | المخازن (مستخدمون، درجات، طلبات، كتب، أخبار، مالي) |
| ←→ | قراءة/كتابة |

---

## 2) Use Case

### 2-أ) PlantUML (الأفضل لحالات الاستخدام على A4)

```plantuml
@startuml UC_A4
scale 0.75
left to right direction
skinparam packageStyle rectangle
skinparam shadowing false
skinparam actorsStyle awesome

actor Visitor as V
actor Student as ST
actor Faculty as FC
actor Affairs as AF
actor Admin as AD
actor ExamOfficer as EO

rectangle "SPU Portal" {
  package "Public" {
    usecase "Browse News" as UC1
    usecase "Browse Library" as UC2
    usecase "FAQ Assistant" as UC3
  }
  package "Auth" {
    usecase "Login" as UC4
    usecase "Reset Password" as UC5
  }
  package "Academic" {
    usecase "View Grades" as UC6
    usecase "Submit Appeal" as UC7
    usecase "Enter Grades" as UC8
    usecase "Publish Grades" as UC9
  }
  package "Services" {
    usecase "Request Transcript" as UC10
    usecase "Request Clearance" as UC11
    usecase "Create Student" as UC12
  }
  package "Finance" {
    usecase "View Tuition" as UC13
    usecase "Pay Tuition" as UC14
    usecase "Discount Request" as UC15
    usecase "View Student Tuition Status" as UC16
    usecase "Enable Semester Payment" as UC17
  }
}

V --> UC1
V --> UC2
V --> UC3
ST --> UC4
ST --> UC5
ST --> UC6
ST --> UC7
ST --> UC10
ST --> UC11
ST --> UC13
ST --> UC14
ST --> UC15
FC --> UC4
FC --> UC8
AF --> UC4
AF --> UC5
AF --> UC10
AF --> UC11
AF --> UC12
AF --> UC16
AD --> UC4
AD --> UC7
AD --> UC15
AD --> UC17
EO --> UC4
EO --> UC9
EO --> UC10
@enduml
```

### 2-ب) Mermaid (نسخة مبسّطة)

```mermaid
flowchart TB
  subgraph A["Actors"]
    V([Visitor])
    ST([Student])
    FC([Faculty])
    AF([Affairs])
    AD([Admin])
    EO([ExamOff])
  end

  subgraph S["SPU System"]
    UC1([Browse News/Library/FAQ])
    UC2([Login / Password Reset])
    UC3([Grades + Appeal])
    UC4([Enter / Publish Grades])
    UC5([Transcript + Clearance])
    UC6([Tuition + Discount])
    UC7([Create Student Account])
    UC8([View Tuition Status / Payment Gates])
  end

  V --> UC1
  ST --> UC2 & UC3 & UC5 & UC6
  FC --> UC2 & UC4
  AF --> UC2 & UC5 & UC7 & UC8
  AD --> UC2 & UC3 & UC6 & UC8
  EO --> UC2 & UC4 & UC5
```

### ملاحظة للمناقشة
لا يوجد تسجيل ذاتي للطالب — إنشاء الحساب عبر **Affairs/Admin** فقط.  
الطالب يدفع الأقساط فقط عندما تفعّل الإدارة الدفع للفصل؛ موظف الشؤون يطلع على حالة الدفع لكل طالب.

---

## 3) Class Diagram (Domain)

### 3-أ) Mermaid (مضغوط — مناسب لـ A4)

```mermaid
classDiagram
  direction LR

  class User {
    +id
    +email
    +role
  }
  class Student {
    +academicNumber
    +semester
  }
  class College {
    +name
  }
  class Department {
    +code
    +name
  }
  class Course {
    +code
    +name
  }
  class FacultyCourse {
    +semester
    +year
  }
  class ExamResult {
    +practical
    +theory
    +total
  }
  class GradeAppeal {
    +status
  }
  class TranscriptReq {
    +status
  }
  class ClearanceReq {
    +status
  }
  class TuitionInst {
    +amount
    +status
  }
  class Book {
    +title
  }
  class News {
    +title
  }

  User "1" --> "0..1" Student
  College "1" --> "*" Department
  Department "1" --> "*" Student
  Department "1" --> "*" Course
  User "1" --> "*" FacultyCourse : teaches
  Course "1" --> "*" FacultyCourse
  Student "1" --> "*" ExamResult
  FacultyCourse "1" --> "*" ExamResult
  ExamResult "1" --> "*" GradeAppeal
  Student "1" --> "*" TranscriptReq
  Student "1" --> "*" ClearanceReq
  Student "1" --> "*" TuitionInst
  User "1" --> "*" News : authors
  User "1" --> "*" Book : uploads
```

### 3-ب) PlantUML

```plantuml
@startuml Class_Domain_A4
scale 0.85
skinparam classAttributeIconSize 0
skinparam shadowing false
left to right direction

class User {
  +id
  +email
  +role
}
class Student {
  +academicNumber
  +semester
}
class College {
  +name
}
class Department {
  +code
}
class Course {
  +code
}
class FacultyCourse {
  +semester
}
class ExamResult {
  +practical
  +theory
}
class GradeAppeal {
  +status
}
class TranscriptReq {
  +status
}
class ClearanceReq {
  +status
}
class TuitionInst {
  +amount
  +status
}

User "1" -- "0..1" Student
College "1" -- "*" Department
Department "1" -- "*" Student
Department "1" -- "*" Course
User "1" -- "*" FacultyCourse
Course "1" -- "*" FacultyCourse
Student "1" -- "*" ExamResult
FacultyCourse "1" -- "*" ExamResult
ExamResult "1" -- "0..*" GradeAppeal
Student "1" -- "*" TranscriptReq
Student "1" -- "*" ClearanceReq
Student "1" -- "*" TuitionInst
@enduml
```

---

## 4) Database ERD

> **نصيحة A4:** علاقات فقط + أسماء الجداول = أوضح داخل Word.  
> التفاصيل الكاملة تبقى في `schema.prisma`.

### 4-أ) Mermaid — علاقات (مضغوط جداً — الأفضل للورقة)

```mermaid
erDiagram
  USER ||--o| STUDENT : profile
  COLLEGE ||--|{ DEPARTMENT : has
  DEPARTMENT ||--|{ STUDENT : enrolls
  DEPARTMENT ||--|{ COURSE : offers
  USER ||--|{ FACULTY_COURSE : teaches
  COURSE ||--|{ FACULTY_COURSE : section
  STUDENT ||--|{ EXAM_RESULT : gets
  FACULTY_COURSE ||--|{ EXAM_RESULT : produces
  EXAM_RESULT ||--o{ GRADE_APPEAL : appeal
  STUDENT ||--|{ TRANSCRIPT_REQ : requests
  STUDENT ||--|{ CLEARANCE_REQ : requests
  STUDENT ||--|{ TUITION_INST : owes
  TUITION_INST ||--o{ TUITION_PAY : payment
  STUDENT ||--|{ DISCOUNT_REQ : submits
  USER ||--|{ NEWS : authors
  USER ||--|{ BOOK : uploads
  USER ||--|{ NOTIFICATION : receives
  USER ||--|{ AUDIT_LOG : logs
```

### 4-ب) Mermaid — نواة أكاديمية بمفاتيح فقط (إن طُلبت حقول)

```mermaid
erDiagram
  USER {
    uuid id PK
    string email
    string role
  }
  STUDENT {
    uuid id PK
    uuid user_id FK
    string academic_number
  }
  COLLEGE {
    uuid id PK
    string name
  }
  DEPARTMENT {
    uuid id PK
    uuid college_id FK
  }
  COURSE {
    uuid id PK
    uuid department_id FK
  }
  FACULTY_COURSE {
    uuid id PK
    uuid faculty_id FK
    uuid course_id FK
  }
  EXAM_RESULT {
    uuid id PK
    uuid student_id FK
    uuid faculty_course_id FK
  }
  TRANSCRIPT_REQ {
    uuid id PK
    uuid student_id FK
    string status
  }
  CLEARANCE_REQ {
    uuid id PK
    uuid student_id FK
    string status
  }
  TUITION_INST {
    uuid id PK
    uuid student_id FK
    decimal amount
  }

  USER ||--o| STUDENT : profile
  COLLEGE ||--|{ DEPARTMENT : has
  DEPARTMENT ||--|{ STUDENT : has
  DEPARTMENT ||--|{ COURSE : offers
  USER ||--|{ FACULTY_COURSE : teaches
  COURSE ||--|{ FACULTY_COURSE : section
  STUDENT ||--|{ EXAM_RESULT : gets
  FACULTY_COURSE ||--|{ EXAM_RESULT : grades
  STUDENT ||--|{ TRANSCRIPT_REQ : requests
  STUDENT ||--|{ CLEARANCE_REQ : requests
  STUDENT ||--|{ TUITION_INST : owes
```

### 4-ج) PlantUML ERD

```plantuml
@startuml ERD_A4
scale 0.8
hide circle
skinparam linetype ortho
skinparam shadowing false

entity USER {
  * id : UUID <<PK>>
  --
  email
  role
}
entity STUDENT {
  * id : UUID <<PK>>
  --
  * user_id <<FK>>
  academic_number
}
entity COLLEGE {
  * id : UUID <<PK>>
  --
  name
}
entity DEPARTMENT {
  * id : UUID <<PK>>
  --
  * college_id <<FK>>
}
entity COURSE {
  * id : UUID <<PK>>
  --
  * department_id <<FK>>
}
entity FACULTY_COURSE {
  * id : UUID <<PK>>
  --
  * faculty_id <<FK>>
  * course_id <<FK>>
}
entity EXAM_RESULT {
  * id : UUID <<PK>>
  --
  * student_id <<FK>>
  * faculty_course_id <<FK>>
}
entity TRANSCRIPT_REQ {
  * id : UUID <<PK>>
  --
  * student_id <<FK>>
  status
}
entity CLEARANCE_REQ {
  * id : UUID <<PK>>
  --
  * student_id <<FK>>
  status
}
entity TUITION_INST {
  * id : UUID <<PK>>
  --
  * student_id <<FK>>
  amount
}

USER ||--o| STUDENT
COLLEGE ||--|{ DEPARTMENT
DEPARTMENT ||--|{ STUDENT
DEPARTMENT ||--|{ COURSE
USER ||--|{ FACULTY_COURSE
COURSE ||--|{ FACULTY_COURSE
STUDENT ||--|{ EXAM_RESULT
FACULTY_COURSE ||--|{ EXAM_RESULT
STUDENT ||--|{ TRANSCRIPT_REQ
STUDENT ||--|{ CLEARANCE_REQ
STUDENT ||--|{ TUITION_INST
@enduml
```

---

## ترتيب مقترح في ملف Word (مناقشة)

| الترتيب | المخطط | الكود المفضل |
|---------|--------|---------------|
| 1 | DFD Level 1 | §1-أ Mermaid |
| 2 | Use Case | §2-أ PlantUML |
| 3 | Class | §3-أ Mermaid |
| 4 | ERD | §4-أ Mermaid (علاقات فقط) |

### خطوات سريعة (5 دقائق)
1. افتح [mermaid.live](https://mermaid.live) أو [plantuml.com](https://www.plantuml.com/plantuml).  
2. الصق الكود → **Download SVG** (أو PNG عالي الدقة).  
3. في Word: إدراج صورة → اضبط العرض ≈ **15.5 cm**.  
4. أضف عنواناً تحت كل مخطط: «DFD Level 1 — SPU Portal» …

---

# تفسير تصميمي للمخططات التحليلية — بوابة SPU

> يشرح هذا الجزء **دلالة كل مخطط** داخل بوابة جامعة الشمال الخاصة (SPU Portal)، بصياغة سردية وقوائم.  
> العناوين مختلفة عن وثائق مشاريع أخرى لتفادي التشابه الشكلي مع الحفاظ على المحتوى العلمي السليم.

---

## أولاً — مخطط تدفقات النظام الداخلي (DFD من المستوى الأول)

### الفكرة العامة لهذا الشكل

يُستخدم مخطط تدفقات البيانات من المستوى الأول لإظهار **ما يجري داخل حدود البوابة** بعد أن كان النظام في المستوى صفر يُعامل كصندوق واحد. هنا تظهر العمليات التي تعالج بيانات الجامعة، والمخازن التي تحتفظ بها، والأطراف التي تتبادل المعلومات مع المنصة.

الغرض من الشكل: توضيح مسار المعطيات الأكاديمية والإدارية (درجات، طلبات، أقساط، مكتبة، أخبار…) دون الانشغال بتفاصيل الشاشات أو لغة البرمجة.

### الأطراف خارج الحدود

- **الزائر:** يصل للمحتوى العام (أخبار، مكتبة عامة) دون امتلاك صلاحيات حساب كامل.
- **الطالب:** محور الخدمات اليومية بعد الدخول: درجات، طلبات رسمية، أقساط، مكتبة، إشعارات.
- **عضو هيئة التدريس:** يتعامل مع المسار الأكاديمي المرتبط بالمقررات والعلامات.
- **شؤون الطلاب:** تنشئ حسابات الطلاب وتراجع الطلبات، وتطلع على حالة دفع الأقساط.
- **الإدارة:** تدير المستخدمين والإعدادات والجوانب المالية العليا والمراجعات.
- **موظف الامتحانات:** يكمل مسارات الكشوف ونشر النتائج بعد الاعتمادات اللازمة.

### العمليات الظاهرة في الشكل المختصر

- **P1 Auth:** الدخول والأمان وإدارة الهوية داخل البوابة.
- **P2 Academic:** المقررات والدرجات والمعدل والتظلمات ومسار إدخال/نشر العلامات.
- **P3 Services:** الخدمات الطلابية الرسمية مثل الكشوف وبراءة الذمة وما يرتبط بها من طلبات.
- **P4 Tuition:** الأقساط والدفع المحاكى وطلبات الخصم؛ تفعيل/تعطيل الدفع لكل فصل من الإدارة.
- **P5 Library:** فهرس الكتب والقراءة والتنزيل والمفضلة.
- **P6 News:** نشر وعرض الإعلانات والأخبار.
- **P7 Admin:** الإدارة المركزية للمستخدمين والهيكل والإعدادات.
- **P8 Notify:** تبليغ المستخدمين عند تغيّر حالات الطلبات أو النتائج.

### المخازن المرتبطة بالعمليات

- **D1 Users:** الحسابات والأدوار.
- **D2 Grades:** السجل الأكاديمي والنتائج.
- **D3 Requests:** الطلبات الإدارية/الطلابية قيد المعالجة.
- **D4 Books:** بيانات المكتبة الرقمية.
- **D5 News:** المقالات والإعلانات.
- **D6 Finance:** الأقساط والحالة المالية المرتبطة بالطالب وإعدادات تفعيل الدفع.

### قراءة الأسهم باختصار

- من طرف خارجي إلى عملية = إدخال بيانات أو طلب خدمة.
- من عملية إلى مخزن = تسجيل أو تحديث.
- من مخزن إلى عملية = استرجاع معلومات.
- من عملية إلى طرف خارجي = نتيجة أو إشعار أو مستند.
- انتقال بعض العمليات نحو **P8** يعني أن الإشعار نتيجة حدث تشغيلي وليس خدمة يطلبها المستخدم دائماً بشكل مباشر.

### القيمة العلمية في الأطروحة

يثبت الشكل أن بوابة الجامعة **منظومة خدمات متعددة المجالات** لا مجرد صفحة تسجيل دخول. كما يفصل المسارات (أكاديمي، خدمات، مالي، محتوى) ويُظهر أن الصلاحيات والأدوار تنعكس على تدفقات مختلفة. ويمهّد لاحقاً لفهم الجداول في مخطط القاعدة لأن كل مخزن يقابله كيانات تخزين فعلية.

### أسئلة متوقعة وردود مختصرة

- *لمَ المستوى الأول بعد السياق؟*  
  لأن السياق يحدد الحدود، والمستوى الأول يشرح الداخل التشغيلي.

- *هل المخازن هي قاعدة البيانات؟*  
  هي تمثيل منطقي للتخزين المستمر؛ التفاصيل التقنية تظهر في ERD.

- *أين الذكاء الاصطناعي هنا؟*  
  في النسخة المختصرة رُكّز على العمليات الأساسية للبوابة؛ مساعد FAQ/التلخيص خدمة مساندة يمكن ذكرها نصياً ضمن المصادقة/الأخبار دون إثقال الشكل.

---

## ثانياً — خريطة التفاعلات الوظيفية (حالات الاستخدام)

### دلالة الشكل

خريطة حالات الاستخدام تبيّن **العلاقة بين أدوار الجامعة والوظائف التي يقدّمها النظام**. السؤال المحوري: من يحق له تنفيذ أي خدمة داخل بوابة SPU؟ دون الغوص في ترتيب الرسائل أو تفاصيل الجداول.

### الأدوار الوظيفية

- **الزائر:** تصفح عام ومساعدة أسئلة شائعة عند الحاجة.
- **الطالب:** الدخول، الدرجات، التظلمات، الطلبات الرسمية، الأقساط، المكتبة.
- **التدريس:** الدخول وإدخال العلامات ضمن مقرراته.
- **الشؤون:** مراجعة الطلبات وإنشاء حسابات الطلاب ومتابعة حالة دفع الأقساط.
- **الإدارة:** إدارة المستخدمين والمالية (بما فيها تفعيل دفع الأقساط) والمراجعات العليا.
- **موظف الامتحانات:** نشر العلامات وتوليد/تسليم الكشوف المعتمدة.

### حزم الوظائف في النسخة المبسّطة

1. محتوى عام (أخبار/مكتبة/مساعدة).
2. مصادقة وأمان الحساب.
3. المسار الأكاديمي (عرض درجات، تظلم، إدخال/نشر علامات).
4. الخدمات الرسمية (كشف، براءة ذمة، إنشاء طالب).
5. المسار المالي (أقساط، خصومات، تفعيل الدفع، متابعة حالة الدفع).

### ما يؤكده الشكل للمناقشة

- لا يوجد تسجيل ذاتي للطالب؛ الحساب يُنشأ عبر الشؤون/الإدارة.
- فصل واضح بين إدخال العلامة ونشرها، وبين طلب الكشف واعتماده وتوليد الملف.
- تقسيم البوابات حسب الدور مبرَّر وظيفياً وليس عشوائياً.

### ردود سريعة للجنة

- *هل Use Case يغني عن Sequence؟*  
  لا؛ الأول يحدد الوظائف والأدوار، والثاني يوضح التسلسل الزمني للرسائل إن لزم.

- *لماذا اختصار الحالات؟*  
  للوضوح على ورق A4؛ الحالات الفرعية مذكورة في التوثيق الكامل.

---

## ثالثاً — النموذج المفاهيمي للكيانات (مخطط الأصناف)

### ماذا يقدّم هذا النموذج؟

يعرض **مفاهيم مجال البوابة الجامعية** كأصناف وعلاقات: المستخدم، الطالب، الكلية، المقرر، النتيجة، الطلبات…  
هو تمثيل منطقي للأعمال الأكاديمية، لا رسم لمكوّنات الواجهة.

### المحور: الطالب والمستخدم

- **User** يمثل أي حساب بدور محدد.
- **Student** توسعة مرتبطة بالطالب (رقم جامعي، فصل/سنة…).
- من هذه النواة تتفرع علاقات النتائج والطلبات والأقساط.

### مفاهيم أخرى أساسية

- **College / Department / Course:** الهيكل التنظيمي والأكاديمي.
- **FacultyCourse:** ربط التدريس بمقرر في فصل.
- **ExamResult:** نتيجة عملية/نظرية ومجموع.
- **GradeAppeal / TranscriptReq / ClearanceReq:** مسارات الاعتراض والوثائق الرسمية.
- **TuitionInst:** التزام مالي فصلي/قسطي.
- **Book / News:** المحتوى المكتبي والإعلامي.

### قرارات علاقات مهمة

- علاقة واحد-إلى-صفر أو واحد بين User وStudent تفسّر أن ليس كل مستخدم طالباً.
- النتائج ترتبط بالطالب وبشعبة التدريس؛ التظلم يرتبط بنتيجة محددة.
- الطلبات الرسمية مرتبطة بالطالب مع حالة تتبّع.

### فائدة الشكل للأطروحة

يبرهن أن التصميم كائني ومتسق مع الواقع الجامعي، وأن قواعد مثل «النتيجة لمقرر محدد» و«الطلب لطالب محدد» ظاهرة في العلاقات قبل الحديث عن الجداول.

### ردود مختصرة

- *الفرق عن ERD؟*  
  الأصناف مفاهيم مجال؛ ERD تحقيق تخزيني بمفاتيح.

- *لمَ حقول قليلة في النسخة المختصرة؟*  
  لإبراز البنية والعلاقات على مساحة الصفحة؛ الحقول التفصيلية في المخطط الكامل والـ schema.

---

## رابعاً — البنية العلائقية للتخزين (مخطط قاعدة البيانات)

### دلالة الشكل

يصف كيف تُحفظ بيانات البوابة في نموذج علائقي: كيانات، مفاتيح، وتعدديات.  
السؤال: كيف نضمن سلامة المرجع وقابلية الاستعلام عن الدرجات والطلبات والأقساط؟

### النواة التخزينية

- **USER** و**STUDENT** نواة الهوية الأكاديمية.
- **COLLEGE → DEPARTMENT → COURSE** الهيكل.
- **FACULTY_COURSE** و**EXAM_RESULT** المسار التدريسي والنتائج.
- **TRANSCRIPT_REQ / CLEARANCE_REQ / TUITION_INST** الطلبات والمالية.

### قراءة التعدديات باختصار

- كلية تضم أقساماً كثيرة، والقسم يضم طلاباً ومقررات.
- الطالب يحصل على نتائج متعددة ويرفع طلبات متعددة.
- شعبة التدريس تنتج نتائج لعدة طلاب.
- القسط قد يرتبط بمدفوعات لاحقة في النموذج الكامل.

### قرارات تصميمية بارزة

- فصل هوية المستخدم عن ملف الطالب يحافظ على مرونة الأدوار.
- الطلبات ككيانات مستقلة بحالة Status تدعم دورة حياة واضحة (معلّق، معتمد، مرفوض، مسلَّم…).
- الربط بالمفاتيح الأجنبية يمنع نتائج أو طلبات بلا مرجع أكاديمي صحيح.

### ما يدافع عنه الشكل

سلامة البيانات الجامعية، قابلية التقارير (حسب كلية/قسم/فصل)، واتساق الخدمات الرقمية مع السجل الأكاديمي الحقيقي.

### ردود متوقعة

- *هل كل الجداول ظاهرة؟*  
  النسخة المختصرة تركّز على النواة؛ الجداول المساعدة في التوثيق الكامل.

- *لماذا ERD بعد Class؟*  
  لأن المجال يُفهم أولاً مفاهيمياً ثم يُترجم إلى تخزين علائقي قابل للتنفيذ.

---

## خامساً — تكامل الأشكال التحليلية في مشروع البوابة

- خريطة التفاعلات تحدد **من يفعل ماذا**.
- مخطط التدفقات يوضح **كيف تتحرك البيانات بين العمليات**.
- النموذج المفاهيمي يثبّت **مفاهيم المجال**.
- البنية العلائقية تثبّت **آلية الحفظ والاسترجاع**.

**عبارة جاهزة للمناقشة:**  
«انتقلنا من الوظائف حسب الدور، إلى تدفقات المعالجة، ثم إلى نموذج المجال، وأخيراً إلى التخزين العلائقي؛ وكل مستوى يدعم الذي يليه في بناء بوابة SPU.»

---

## سادساً — نصوص قصيرة أسفل الصور

### أسفل DFD Level 1

«يبين الشكل تفكيك بوابة جامعة الشمال الخاصة إلى عمليات أساسية (مصادقة، أكاديمي، خدمات طلابية، أقساط، مكتبة، أخبار، إدارة، إشعارات) مع مخازن بيانات مقابلة. يوضح تبادل المعلومات بين أدوار الجامعة وهذه العمليات بما يعكس طبيعة النظام كمنصة خدمات مترابطة.»

### أسفل Use Case

«يعرض الشكل الأدوار الرئيسية داخل البوابة والوظائف المرتبطة بكل دور. يبرز فصل المسارات الأكاديمية والرسمية والمالية، ويؤكد أن إنشاء حساب الطالب يتم عبر الشؤون أو الإدارة وليس عبر تسجيل عام.»

### أسفل Class

«يقدّم الشكل نموذج أصناف المجال لبوابة SPU، ويتمحور حول المستخدم والطالب والهيكل الأكاديمي والنتائج والطلبات. تظهر العلاقات كيف تُربط الخدمات الرقمية بالواقع التنظيمي للجامعة.»

### أسفل ERD

«يوضح الشكل البنية العلائقية الأساسية لتخزين بيانات البوابة: المستخدمون والطلاب والكليات والأقسام والمقررات والنتائج والطلبات والأقساط. العلاقات تضمن سلامة المرجع وقابلية الاستعلام الأكاديمي والإداري.»

---

# منهجية البناء البرمجي للمشروع (إطار SDLC ونموذج الشلال)

> صياغة مستقلة العنوان والأسلوب عن مشاريع أخرى، مع ارتباط مباشر بـ **بوابة إدارة الجامعة (SPU)**.

---

## أ) الإطار العام لتطوير البرمجيات

### مفهوم الإطار

يُقصد بإطار تطوير البرمجيات مجموعة مراحل مترابطة تقود المنتج من تحديد الحاجة إلى تشغيل مستقر ثم تحسين لاحق.  
ليس الهدف «كتابة كود فقط»، بل ضمان أن كل خطوة لها مخرج يمكن مراجعته: متطلبات، تصميم، بناء، تحقق، إطلاق، ومتابعة.

### لماذا يُعتمد في المشاريع الجامعية؟

- يضبط العمل ضمن زمن التخرج المحدود.
- يربط التوثيق العلمي بما نُفّذ فعلياً.
- يقلّل مخاطر بناء شاشات دون أساس تحليلي.
- يسهّل شرح التقدم للمشرف واللجنة عبر مراحل معروفة.

في بوابة الجامعة تتعاظم الحاجة لهذا الإطار لأن النظام يخدم **مجتمعاً جامعياً متعدد الأدوار** وبياناتاً أكاديمية ومالية حساسة.

---

## ب) اختيار أسلوب الشلال كمسار تنفيذي

### طبيعة الأسلوب

أسلوب الشلال يعتمد انتقالاً مرحلياً شبه متسلسل: تُنجز مرحلة التحليل بما يكفي، ثم التصميم، ثم البناء، ثم التحقق، ثم الإطلاق، ثم المتابعة.  
كل مرحلة تُغذي التالية بمخرجات واضحة.

### مسوغات الاعتماد في بوابة SPU

1. **ثبات نطاق الخدمات نسبياً**  
   الخدمات معروفة مسبقاً: دخول حسب الدور، درجات، تظلمات، كشوف، براءة ذمة، أقساط، مكتبة، أخبار، إدارة.

2. **حاجة المشروع إلى تصميم موثَّق قبل البرمجة**  
   وجود DFD وحالات استخدام ونموذج أصناف وERD يقلّل إعادة الهيكلة الجذرية أثناء التنفيذ.

3. **ملاءمة الأطروحة**  
   فصول التحليل والتصميم والتنفيذ والاختبار تتماهى مع تتابع الشلال بسهولة.

4. **فريق وزمن محدودان**  
   التسلسل الواضح أنسب من دورات مرنة تتطلب إدارة منتج مستمرة على نطاق مؤسسي كبير.

5. **حساسية قواعد الأعمال الجامعية**  
   الصلاحيات ودورة الطلبات والنتائج تحتاج تثبيتاً مبكراً قبل التوسع في الواجهات.

### ملاءمة الأسلوب لبوابة إدارة الجامعة

البوابة نظام **مؤسسي أكاديمي–إداري**: قواعد الأدوار ثابتة، ومسارات الخدمات قابلة للتعريف مسبقاً، والبيانات لا تحتمل غموضاً في الصلاحيات.  
لذلك يناسبها مسار شلالي منضبط، مع الإقرار بإمكانية تحسينات طفيفة أثناء البناء (تحقق إدخال، تحسين واجهة، ضبط رسائل) دون هدم الإطار العام.

---

## ج) مراحل المسار الشلالي كما طُبّقت مفاهيمياً

### مرحلة استخلاص المتطلبات

جُمعت احتياجات الأدوار الجامعية وحُدّد النطاق: ماذا داخل البوابة وماذا خارجها.  
شملت المخرجات تصور الخدمات الأساسية وقائمة الصلاحيات الأولية وحالات الاستخدام المرجعية.

### مرحلة الصياغة التصميمية

تُرجمت المتطلبات إلى مخططات تحليلية ومعمارية:

- تدفقات البيانات بين العمليات والمخازن.
- وظائف كل دور.
- مفاهيم المجال وعلاقاتها.
- بنية التخزين العلائقية.
- قرارات تقنية للواجهة والخادم وقاعدة البيانات.

### مرحلة البناء البرمجي

نُفّذت الوحدات وفق التصميم: بوابات الأدوار، واجهات البرمجة، منطق الطلبات والدرجات والأقساط، والتخزين، مع احترام قواعد الصلاحية المصمّمة مسبقاً.

### مرحلة التحقق والفحص

شملت التحقق الوظيفي من المسارات الأساسية، وفحص الصلاحيات بين الأدوار، وحالات الرفض/القبول، وتكامل الواجهة مع الخادم والقاعدة قبل الاعتماد النهائي للعرض.

### مرحلة الإتاحة والتشغيل

تجهيز بيئة التشغيل وربط الإعدادات اللازمة ليعمل النظام بشكل قابل للعرض والاستخدام التجريبي أو النشر حسب خطة المشروع.

### مرحلة المتابعة بعد التشغيل

معالجة ملاحظات الاستخدام، إصلاح العيوب المكتشفة لاحقاً، وتحسينات محدودة لا تخرج عن النطاق المتفق عليه، مع إبقاء النظام قابلاً للتطوير المستقبلي.

---

## د) خاتمة منهجية موجزة

- إطار SDLC يضمن منهجية كاملة من الفكرة إلى المتابعة.
- أسلوب الشلال اختير لتوافقه مع نطاق جامعي واضح وتوثيق أطروحة متسلسل.
- المخططات التحليلية مخرجات مرحلة التصميم داخل هذا المسار، وهي مرجع الدفاع العلمي عن التنفيذ.

**جملة ختامية للمناقشة:**  
«بُنيت بوابة SPU وفق دورة تطوير منظّمة بأسلوب شلالي: ثُبّتت المتطلبات الجامعية أولاً، ثم صُمّمت التدفقات والوظائف والبيانات، ثم نُفّذت وفُحصت وأُتيحت، مع إبقاء باب الصيانة مفتوحاً للتحسين المنضبط.»

---

*مرجع التفاصيل الكاملة: [diagrams.md](diagrams.md) · `server/prisma/schema.prisma`*

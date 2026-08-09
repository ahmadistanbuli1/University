# مخططات مشروع بلاغ (Balagh / SISMS)

**المنتج:** SISMS — Smart Incident & Service Management System  
**الاسم التجاري:** بلاغ (Balagh)  
**الغرض من الملف:** أكواد جاهزة للتحويل إلى صور (PlantUML / Mermaid) مع شرح نصي مناسب لمناقشة الأطروحة.

> **كيف تستخدم الملف:** انسخ كتلة الكود إلى محرّر يدعم الصيغة (PlantUML Server، VS Code، Mermaid Live Editor، Draw.io، …) ثم صدّر الصورة وضعها في الأطروحة مع فقرة الشرح المرفقة بكل مخطط.

---

## فهرس المخططات

1. [DFD Level 0 — مخطط سياق النظام](#1-dfd-level-0--مخطط-سياق-النظام)
2. [DFD Level 1 — تفصيل عمليات النظام](#2-dfd-level-1--تفصيل-عمليات-النظام)
3. [Class Diagram — مخطط الأصناف](#3-class-diagram--مخطط-الأصناف)
4. [Database Diagram — مخطط قاعدة البيانات](#4-database-diagram--مخطط-قاعدة-البيانات)
5. [Use Case Diagram — مخطط حالات الاستخدام](#5-use-case-diagram--مخطط-حالات-الاستخدام)
6. [Sequence Diagram — مخطط التتابع](#6-sequence-diagram--مخطط-التتابع)

---

## 1. DFD Level 0 — مخطط سياق النظام

### PlantUML

```plantuml
@startuml DFD_Level_0_Balagh
title SISMS / Balagh — DFD Level 0 (Context Diagram)
skinparam backgroundColor #FEFEFE
skinparam shadowing false
skinparam defaultFontName Arial
skinparam rectangle {
  BackgroundColor #E8F1FB
  BorderColor #1D5A94
  RoundCorner 8
}
skinparam actor {
  BackgroundColor #FFF8E7
  BorderColor #B45309
}

actor "Citizen\n(Reporter)" as Citizen
actor "Staff Approver\n(موظف الاعتماد)" as Staff
actor "Technician / Agency\n(الجهة المختصة)" as Tech
actor "System Admin\n(مدير النظام)" as Admin
actor "AI Provider\n(Optional)" as AI
actor "Email Service" as Mail

rectangle "0\nSISMS / Balagh\nSmart Incident & Service\nManagement System" as SYS

Citizen --> SYS : Incident reports,\ncity, tracking requests
SYS --> Citizen : Status updates,\nnotifications, KB results

Staff --> SYS : Approve & forward,\npriority, comments
SYS --> Staff : New incidents queue,\nnotifications

Tech --> SYS : Status updates,\nresolution, KB drafts
SYS --> Tech : Assigned incidents,\nSLA warnings

Admin --> SYS : Users, cities,\ndepartments, SLA policies
SYS --> Admin : Analytics, audit logs,\ncity requests

SYS --> AI : Incident text\nfor classification
AI --> SYS : Category, priority,\nconfidence score

SYS --> Mail : Verification &\npassword-reset links
Mail --> Citizen : Email messages

@enduml
```

### Mermaid

```mermaid
flowchart TB
  Citizen(["Citizen / Reporter"])
  Staff(["Staff Approver"])
  Tech(["Technician / Agency"])
  Admin(["System Admin"])
  AI(["AI Provider optional"])
  Mail(["Email Service"])

  SYS["0 — SISMS / Balagh\nSmart Incident & Service Management System"]

  Citizen -->|"Incident reports, tracking"| SYS
  SYS -->|"Status, notifications, KB"| Citizen

  Staff -->|"Approve, forward, comments"| SYS
  SYS -->|"Incident queue, alerts"| Staff

  Tech -->|"Status, resolution, KB drafts"| SYS
  SYS -->|"Assigned work, SLA warnings"| Tech

  Admin -->|"Users, cities, depts, SLA"| SYS
  SYS -->|"Analytics, audit, city requests"| Admin

  SYS -->|"Classify incident text"| AI
  AI -->|"Category, priority, confidence"| SYS

  SYS -->|"Verify / reset links"| Mail
  Mail -->|"Email delivery"| Citizen
```

### شرح المخطط

يمثّل مخطط سياق البيانات (DFD Level 0) النظام كعلبة سوداء واحدةحدة اسمها **بلاغ / SISMS**، ويوضّح علاقته بالعالم الخارجي دون الدخول في تفاصيل العمليات الداخلية. حول النظام تظهر الكيانات الخارجية الأساسية: **المواطن** الذي يقدّم البلاغ ويتابع حالته، و**موظف الاعتماد** الذي يراجع البلاغات الجديدة ويحوّلها للجهة المختصة، و**الفني / الجهة المعنية** التي تنفّذ المعالجة وتغلق البلاغ، و**مدير النظام** الذي يدير المدن والأقسام والمستخدمين وسياسات SLA. كما يظهر مكوّنان داعمات: **مزوّد الذكاء الاصطناعي** (اختياري) لتصنيف البلاغ وتحديد الأولوية، و**خدمة البريد الإلكتروني** لإرسال روابط التحقق وإعادة تعيين كلمة المرور.

أهمية هذا المخطط في الأطروحة أنه يثبت حدود النظام (System Boundary): ما يدخل إليه من بيانات وما يخرج منه من معلومات، دون خلط مع تفاصيل الواجهة أو قاعدة البيانات. عند مناقشة اللجنة يمكن القول إن النظام ليس مجرد نموذج إدخال بلاغ، بل منصة تتبادل تدفقات بيانات منظّمة مع أربعة أدوار بشرية ومكوّنين آليين، وهذا يمهّد منطقياً لمخطط Level 1 الذي يفتح العلبة السوداء إلى عمليات فرعية.

---

## 2. DFD Level 1 — تفصيل عمليات النظام

### PlantUML

```plantuml
@startuml DFD_Level_1_Balagh
title SISMS / Balagh — DFD Level 1
skinparam backgroundColor #FEFEFE
skinparam shadowing false
skinparam defaultFontName Arial

actor "Citizen" as C
actor "Staff Approver" as S
actor "Technician" as T
actor "System Admin" as A
actor "AI Provider" as AI
actor "Email Service" as Mail

rectangle "1.0\nAuthentication\n& Accounts" as P1
rectangle "2.0\nIncident\nLifecycle" as P2
rectangle "3.0\nApprove &\nRoute to Agency" as P3
rectangle "4.0\nSLA Monitor\n& Escalation" as P4
rectangle "5.0\nKnowledge\nBase" as P5
rectangle "6.0\nNotifications\n& Realtime" as P6
rectangle "7.0\nAdministration\n& Analytics" as P7
rectangle "8.0\nAI\nClassification" as P8

database "D1 Users\n& Auth Tokens" as D1
database "D2 Incidents\nComments Attachments" as D2
database "D3 Cities &\nService Departments" as D3
database "D4 SLA Policy\n& SLA Management" as D4
database "D5 Knowledge\nBase & Categories" as D5
database "D6 Audit Logs &\nNotifications" as D6
database "D7 AI Analysis" as D7

C --> P1 : Register / Login
P1 --> Mail : Verification email
P1 --> D1 : Store / verify user
C --> P2 : Create / cancel incident
P2 --> D2 : Persist incident
P2 --> D3 : Read city scope
P2 --> P8 : Request classification
P8 --> AI : Text analysis
AI --> P8 : Category + priority
P8 --> D7 : Save AI result
P8 --> P2 : Apply classification
P2 --> P6 : Incident created event

S --> P3 : Approve + choose department
P3 --> D2 : Update status / assignee
P3 --> D3 : Read default technician
P3 --> P6 : Assignment event

T --> P2 : Update status / close
P2 --> D2 : Status transition
P2 --> P6 : Status changed

P4 --> D4 : Read due dates / policies
P4 --> D2 : Find overdue incidents
P4 --> P6 : SLA warning / escalation

C --> P5 : Search articles
T --> P5 : Submit KB draft
A --> P5 : Publish article
P5 --> D5 : Read / write KB

A --> P7 : Manage users / cities / depts / SLA
P7 --> D1
P7 --> D3
P7 --> D4
P7 --> D6 : Write audit
P6 --> D6 : Store notification
P6 --> C
P6 --> S
P6 --> T

@enduml
```

### Mermaid

```mermaid
flowchart TB
  C(["Citizen"])
  S(["Staff Approver"])
  T(["Technician"])
  A(["System Admin"])
  AI(["AI Provider"])
  Mail(["Email Service"])

  P1["1.0 Authentication & Accounts"]
  P2["2.0 Incident Lifecycle"]
  P3["3.0 Approve & Route to Agency"]
  P4["4.0 SLA Monitor & Escalation"]
  P5["5.0 Knowledge Base"]
  P6["6.0 Notifications & Realtime"]
  P7["7.0 Administration & Analytics"]
  P8["8.0 AI Classification"]

  D1[("D1 Users & Auth Tokens")]
  D2[("D2 Incidents / Comments / Attachments")]
  D3[("D3 Cities & Service Departments")]
  D4[("D4 SLA Policy & Management")]
  D5[("D5 Knowledge Base & Categories")]
  D6[("D6 Audit Logs & Notifications")]
  D7[("D7 AI Analysis")]

  C --> P1
  P1 --> Mail
  P1 --> D1
  C --> P2
  P2 --> D2
  P2 --> D3
  P2 --> P8
  P8 --> AI
  AI --> P8
  P8 --> D7
  P8 --> P2
  P2 --> P6

  S --> P3
  P3 --> D2
  P3 --> D3
  P3 --> P6

  T --> P2
  P2 --> P6

  P4 --> D4
  P4 --> D2
  P4 --> P6

  C --> P5
  T --> P5
  A --> P5
  P5 --> D5

  A --> P7
  P7 --> D1
  P7 --> D3
  P7 --> D4
  P7 --> D6
  P6 --> D6
  P6 --> C
  P6 --> S
  P6 --> T
```

### شرح المخطط

يفتّت مخطط Level 1 النظام إلى **ثماني عمليات منطقية** مترابطة، مع سبعة مخازن بيانات تمثّل استمرارية المعلومات داخل المنصة. العملية **1.0** تدير التسجيل وتسجيل الدخول والتحقق عبر البريد. العملية **2.0** هي قلب دورة حياة البلاغ: الإنشاء، الإلغاء من المواطن، وتحديث الحالة من الفني. العملية **3.0** تمثّل مسار الاعتماد والتحويل إلى قسم خدمي مع ربط الفني الافتراضي للقسم. العملية **4.0** تراقب مواعيد SLA وتطلق تحذيرات أو تصعيداً. العملية **5.0** تغطي قاعدة المعرفة بحثاً ومسودات ونشراً. العملية **6.0** توحّد الإشعارات والتحديثات الفورية (مثل Socket.IO). العملية **7.0** تخصّ إدارة النظام والتحليلات. العملية **8.0** تستدعي الذكاء الاصطناعي عند إنشاء البلاغ وتخزّن نتيجة التصنيف.

عند مناقشة اللجنة، يوضح هذا المستوى أن التصميم ليس شاشة واحدة مرتبطة بجدول واحد، بل **تدفق بيانات منضبط**: البلاغ يُحفظ، يُصنَّف، يُعتمد، يُتابع زمنياً، ويُغلق مع أثر تدقيقي وإشعارات. المخازن D1–D7 تربط التحليل لاحقاً بمخطط قاعدة البيانات، لأن كل مخزن هنا يقابله جدول أو مجموعة جداول فعلية في PostgreSQL.

---

## 3. Class Diagram — مخطط الأصناف

### PlantUML

```plantuml
@startuml Class_Diagram_Balagh
title SISMS Domain Class Diagram
skinparam classAttributeIconSize 0
skinparam class {
  BackgroundColor #F8FBFF
  BorderColor #1D5A94
}
hide empty methods

enum Role {
  EMPLOYEE
  TECHNICIAN
  ADMIN
}

enum IncidentPriority {
  LOW
  MEDIUM
  HIGH
}

enum IncidentStatus {
  NEW
  IN_PROGRESS
  CLOSED
  CANCELLED_BY_CITIZEN
  NEEDS_INFO
  WAITING_PARTS
}

class City {
  +id: int
  +code: string
  +nameAr: string
  +nameEn: string
  +isActive: boolean
}

class User {
  +id: uuid
  +fullName: string
  +email: string
  +passwordHash: string
  +role: Role
  +department: string
  +cityId: int?
  +emailVerifiedAt: datetime?
}

class ServiceDepartment {
  +id: int
  +code: string
  +nameAr: string
  +nameEn: string
  +cityId: int
  +defaultTechnicianId: uuid?
  +isActive: boolean
}

class Category {
  +id: int
  +name: string
  +description: string
}

class Incident {
  +id: int
  +title: string
  +description: string
  +location: string
  +priority: IncidentPriority
  +status: IncidentStatus
  +creatorId: uuid
  +technicianId: uuid?
  +serviceDepartmentId: int?
  +categoryId: int
  +cityId: int
  +resolutionSummary: string?
  +resolvedAt: datetime?
}

class Comment {
  +id: int
  +incidentId: int
  +userId: uuid
  +commentText: string
  +createdAt: datetime
}

class Attachment {
  +id: int
  +incidentId: int
  +filePath: string
  +fileType: string
}

class KnowledgeBase {
  +id: int
  +title: string
  +content: string
  +categoryId: int
  +authorId: uuid
  +isPublished: boolean
}

class SlaPolicy {
  +id: int
  +cityId: int
  +highPriorityDays: int
  +mediumPriorityDays: int
  +lowPriorityDays: int
}

class SlaManagement {
  +id: int
  +incidentId: int
  +dueDate: datetime
  +escalationLevel: int
  +isEscalated: boolean
}

class AiAnalysis {
  +id: int
  +incidentId: int
  +predictedCategoryId: int
  +confidenceScore: float
}

class Notification {
  +id: int
  +userId: uuid
  +incidentId: int?
  +type: string
  +isRead: boolean
}

class AuditLog {
  +id: int
  +incidentId: int?
  +actorId: uuid?
  +action: string
  +createdAt: datetime
}

User "0..1" --> "0..1" City : belongs to
City "1" --> "*" ServiceDepartment : has
City "1" --> "0..1" SlaPolicy : defines
ServiceDepartment "0..1" --> "0..1" User : defaultTechnician
User "1" --> "*" Incident : creates
User "0..1" --> "*" Incident : assigned as technician
Incident "*" --> "1" City
Incident "*" --> "1" Category
Incident "*" --> "0..1" ServiceDepartment
Incident "1" --> "*" Comment
Incident "1" --> "*" Attachment
Incident "1" --> "0..1" SlaManagement
Incident "1" --> "0..1" AiAnalysis
User "1" --> "*" Comment
User "1" --> "*" KnowledgeBase : authors
Category "1" --> "*" KnowledgeBase
User "1" --> "*" Notification
Incident "0..1" --> "*" Notification
Incident "0..1" --> "*" AuditLog
User --> Role
Incident --> IncidentPriority
Incident --> IncidentStatus

@enduml
```

### Mermaid

```mermaid
classDiagram
  direction TB

  class Role {
    <<enumeration>>
    EMPLOYEE
    TECHNICIAN
    ADMIN
  }

  class IncidentPriority {
    <<enumeration>>
    LOW
    MEDIUM
    HIGH
  }

  class IncidentStatus {
    <<enumeration>>
    NEW
    IN_PROGRESS
    CLOSED
    CANCELLED_BY_CITIZEN
    NEEDS_INFO
    WAITING_PARTS
  }

  class City {
    +int id
    +string code
    +string nameAr
    +string nameEn
    +boolean isActive
  }

  class User {
    +uuid id
    +string fullName
    +string email
    +string passwordHash
    +Role role
    +string department
    +int cityId
  }

  class ServiceDepartment {
    +int id
    +string code
    +string nameAr
    +string nameEn
    +int cityId
    +uuid defaultTechnicianId
  }

  class Category {
    +int id
    +string name
    +string description
  }

  class Incident {
    +int id
    +string title
    +string description
    +string location
    +IncidentPriority priority
    +IncidentStatus status
    +uuid creatorId
    +uuid technicianId
    +int serviceDepartmentId
    +int categoryId
    +int cityId
  }

  class Comment {
    +int id
    +int incidentId
    +uuid userId
    +string commentText
  }

  class Attachment {
    +int id
    +int incidentId
    +string filePath
    +string fileType
  }

  class KnowledgeBase {
    +int id
    +string title
    +string content
    +int categoryId
    +uuid authorId
    +boolean isPublished
  }

  class SlaPolicy {
    +int id
    +int cityId
    +int highPriorityDays
    +int mediumPriorityDays
    +int lowPriorityDays
  }

  class SlaManagement {
    +int id
    +int incidentId
    +datetime dueDate
    +int escalationLevel
    +boolean isEscalated
  }

  class AiAnalysis {
    +int id
    +int incidentId
    +int predictedCategoryId
    +float confidenceScore
  }

  class Notification {
    +int id
    +uuid userId
    +int incidentId
    +string type
    +boolean isRead
  }

  class AuditLog {
    +int id
    +int incidentId
    +uuid actorId
    +string action
  }

  User --> City : belongs to
  City --> ServiceDepartment : has
  City --> SlaPolicy : defines
  ServiceDepartment --> User : defaultTechnician
  User --> Incident : creates
  User --> Incident : assignedTechnician
  Incident --> City
  Incident --> Category
  Incident --> ServiceDepartment
  Incident --> Comment
  Incident --> Attachment
  Incident --> SlaManagement
  Incident --> AiAnalysis
  User --> Comment
  User --> KnowledgeBase : authors
  Category --> KnowledgeBase
  User --> Notification
  Incident --> Notification
  Incident --> AuditLog
  User --> Role
  Incident --> IncidentPriority
  Incident --> IncidentStatus
```

### شرح المخطط

يعكس مخطط الأصناف **نموذج المجال (Domain Model)** لنظام بلاغ كما هو ممثَّل في طبقة الأعمال وقاعدة البيانات، لا تفاصيل مكونات واجهة React. الصنف المركزي هو **Incident**؛ فهو يرتبط بمواطن منشئ (`User` بدور EMPLOYEE)، وبفني معيَّن اختيارياً، وبمدينة، وبقسم خدمي، وبفئة تصنيف. أصناف مساعدة مثل **Comment** و**Attachment** توثّق التفاعل والمرفقات حول البلاغ. **ServiceDepartment** يربط المدينة بمسار التحويل عبر فني افتراضي، بينما **SlaPolicy** و**SlaManagement** يفصلان سياسة الزمن على مستوى المدينة عن تتبّع الموعد لكل بلاغ. **AiAnalysis** يخزّن مخرجات التصنيف الآلي، و**KnowledgeBase** يدعم الخدمة الذاتية، و**Notification** و**AuditLog** يوفّران الشفافية والتتبّع.

في مناقشة الأطروحة يُستخدم هذا المخطط لإثبات أن التصميم كائني التوجّه ومتماسك: المسؤولية موزّعة على أصناف ذات معنى أعمال واضح، والعلاقات (واحد-لمتعدد، اختياري/إلزامي) تفسّر قواعد مثل «البلاغ يجب أن ينتمي لمدينة» و«القسم قد يملك فنياً افتراضياً واحداً». التعدادات `Role` و`IncidentPriority` و`IncidentStatus` تُظهر أن الحالات والأدوار مقيّدة بقيم معرّفة مسبقاً، وهذا يدعم حديثك عن سلامة البيانات ومنع الحالات غير القانونية.

---

## 4. Database Diagram — مخطط قاعدة البيانات

### PlantUML

```plantuml
@startuml ER_Diagram_Balagh
title SISMS / Balagh — Database ER Diagram
skinparam linetype ortho
hide circle

entity "cities" as cities {
  * id : serial <<PK>>
  --
  * code : varchar <<UK>>
  * name_ar : varchar
  * name_en : varchar
  region : varchar
  * sort_order : int
  * is_active : boolean
}

entity "users" as users {
  * id : uuid <<PK>>
  --
  * full_name : varchar
  * email : varchar <<UK>>
  * password_hash : varchar
  * role : enum
  * department : varchar
  city_id : int <<FK>>
  email_verified_at : timestamptz
  * created_at : timestamptz
}

entity "service_departments" as depts {
  * id : serial <<PK>>
  --
  * code : varchar
  * name_ar : varchar
  * name_en : varchar
  * city_id : int <<FK>>
  default_technician_id : uuid <<FK,UK>>
  * is_active : boolean
  * sort_order : int
}

entity "categories" as categories {
  * id : serial <<PK>>
  --
  * name : varchar
  * description : text
}

entity "incidents" as incidents {
  * id : serial <<PK>>
  --
  * title : varchar
  * description : text
  * location : varchar
  * priority : enum
  * status : enum
  * creator_id : uuid <<FK>>
  technician_id : uuid <<FK>>
  service_department_id : int <<FK>>
  * category_id : int <<FK>>
  * city_id : int <<FK>>
  resolution_summary : text
  resolved_at : timestamptz
  * created_at : timestamptz
}

entity "comments" as comments {
  * id : serial <<PK>>
  --
  * incident_id : int <<FK>>
  * user_id : uuid <<FK>>
  * comment_text : text
  * created_at : timestamptz
}

entity "attachments" as attachments {
  * id : serial <<PK>>
  --
  * incident_id : int <<FK>>
  * file_path : varchar
  * file_type : varchar
  * uploaded_at : timestamptz
}

entity "sla_settings" as sla_policy {
  * id : serial <<PK>>
  --
  * city_id : int <<FK,UK>>
  * high_priority_days : int
  * medium_priority_days : int
  * low_priority_days : int
  * wait_period_days : int
}

entity "sla_management" as sla_mgmt {
  * id : serial <<PK>>
  --
  * incident_id : int <<FK,UK>>
  * due_date : timestamptz
  * escalation_level : int
  * is_escalated : boolean
}

entity "ai_analyses" as ai {
  * id : serial <<PK>>
  --
  * incident_id : int <<FK,UK>>
  predicted_category_id : int <<FK>>
  confidence_score : float
}

entity "knowledge_base" as kb {
  * id : serial <<PK>>
  --
  * title : varchar
  * content : text
  * category_id : int <<FK>>
  * author_id : uuid <<FK>>
  * is_published : boolean
}

entity "notifications" as notifications {
  * id : serial <<PK>>
  --
  * user_id : uuid <<FK>>
  incident_id : int <<FK>>
  * type : enum
  * is_read : boolean
}

entity "audit_logs" as audit {
  * id : serial <<PK>>
  --
  incident_id : int <<FK>>
  actor_id : uuid <<FK>>
  * action : varchar
  * created_at : timestamptz
}

entity "auth_tokens" as tokens {
  * id : uuid <<PK>>
  --
  * user_id : uuid <<FK>>
  * type : enum
  * token_hash : varchar
  * expires_at : timestamptz
  used_at : timestamptz
}

cities ||--o{ users : city_id
cities ||--o{ depts : city_id
cities ||--o| sla_policy : city_id
cities ||--o{ incidents : city_id
users ||--o{ incidents : creator_id
users ||--o{ incidents : technician_id
users ||--o| depts : default_technician_id
depts ||--o{ incidents : service_department_id
categories ||--o{ incidents : category_id
incidents ||--o{ comments : incident_id
users ||--o{ comments : user_id
incidents ||--o{ attachments : incident_id
incidents ||--o| sla_mgmt : incident_id
incidents ||--o| ai : incident_id
categories ||--o{ ai : predicted_category_id
categories ||--o{ kb : category_id
users ||--o{ kb : author_id
users ||--o{ notifications : user_id
incidents ||--o{ notifications : incident_id
incidents ||--o{ audit : incident_id
users ||--o{ tokens : user_id

@enduml
```

### Mermaid

```mermaid
erDiagram
  CITY ||--o{ USER : "has"
  CITY ||--o{ SERVICE_DEPARTMENT : "has"
  CITY ||--o| SLA_POLICY : "defines"
  CITY ||--o{ INCIDENT : "scopes"
  USER ||--o{ INCIDENT : "creates"
  USER ||--o{ INCIDENT : "assigned_to"
  USER ||--o| SERVICE_DEPARTMENT : "default_technician"
  SERVICE_DEPARTMENT ||--o{ INCIDENT : "routes"
  CATEGORY ||--o{ INCIDENT : "classifies"
  INCIDENT ||--o{ COMMENT : "has"
  USER ||--o{ COMMENT : "writes"
  INCIDENT ||--o{ ATTACHMENT : "has"
  INCIDENT ||--o| SLA_MANAGEMENT : "tracked_by"
  INCIDENT ||--o| AI_ANALYSIS : "analyzed_by"
  CATEGORY ||--o{ AI_ANALYSIS : "predicted"
  CATEGORY ||--o{ KNOWLEDGE_BASE : "groups"
  USER ||--o{ KNOWLEDGE_BASE : "authors"
  USER ||--o{ NOTIFICATION : "receives"
  INCIDENT ||--o{ NOTIFICATION : "triggers"
  INCIDENT ||--o{ AUDIT_LOG : "audited"
  USER ||--o{ AUTH_TOKEN : "owns"

  CITY {
    int id PK
    string code UK
    string name_ar
    string name_en
    boolean is_active
  }

  USER {
    uuid id PK
    string full_name
    string email UK
    string password_hash
    enum role
    string department
    int city_id FK
  }

  SERVICE_DEPARTMENT {
    int id PK
    string code
    string name_ar
    int city_id FK
    uuid default_technician_id FK
    boolean is_active
  }

  CATEGORY {
    int id PK
    string name
    text description
  }

  INCIDENT {
    int id PK
    string title
    text description
    string location
    enum priority
    enum status
    uuid creator_id FK
    uuid technician_id FK
    int service_department_id FK
    int category_id FK
    int city_id FK
  }

  COMMENT {
    int id PK
    int incident_id FK
    uuid user_id FK
    text comment_text
  }

  ATTACHMENT {
    int id PK
    int incident_id FK
    string file_path
    string file_type
  }

  SLA_POLICY {
    int id PK
    int city_id FK_UK
    int high_priority_days
    int medium_priority_days
    int low_priority_days
  }

  SLA_MANAGEMENT {
    int id PK
    int incident_id FK_UK
    datetime due_date
    int escalation_level
    boolean is_escalated
  }

  AI_ANALYSIS {
    int id PK
    int incident_id FK_UK
    int predicted_category_id FK
    float confidence_score
  }

  KNOWLEDGE_BASE {
    int id PK
    string title
    text content
    int category_id FK
    uuid author_id FK
    boolean is_published
  }

  NOTIFICATION {
    int id PK
    uuid user_id FK
    int incident_id FK
    enum type
    boolean is_read
  }

  AUDIT_LOG {
    int id PK
    int incident_id FK
    uuid actor_id FK
    string action
  }

  AUTH_TOKEN {
    uuid id PK
    uuid user_id FK
    enum type
    string token_hash
    datetime expires_at
  }
```

### شرح المخطط

يوضّح مخطط قاعدة البيانات البنية العلائقية الفعلية في PostgreSQL كما صُمّمت عبر Prisma. الجدول المحوري **incidents** يرتبط بجداول مرجعية تضمن سلامة النطاق: المدينة، الفئة، المنشئ، الفني، والقسم الخدمي. جداول **comments** و**attachments** تعتمد على حذف متسلسل مع البلاغ للحفاظ على الاتساق. فصل **sla_settings** (سياسة لكل مدينة) عن **sla_management** (سجل زمني لكل بلاغ) يبرز قراراً تصميمياً مهماً: القواعد العامة لا تُخلط مع حالة التنفيذ الفردية. جدول **ai_analyses** بعلاقة واحد-لواحد مع البلاغ يخزّن نتيجة التصنيف دون تضخيم جدول البلاغات. **service_departments** يفرض تفرد `(city_id, code)` ويربط فنياً افتراضياً اختيارياً، وهذا يدعم مسار الاعتماد والتحويل.

أمام اللجنة يمكن الدفاع عن المخطط بأنه يحقّق التطبيع المناسب، ويمنع التكرار غير الضروري، ويدعم الاستعلامات التحليلية (حسب المدينة/القسم/الحالة) عبر المفاتيح الأجنبية والفهارس. كما يظهر أن الأمان والتتبّع ليسا لاحقين؛ فـ **auth_tokens** و**audit_logs** و**notifications** جزء أصيل من النموذج وليس إضافة سطحية.

---

## 5. Use Case Diagram — مخطط حالات الاستخدام

### PlantUML

```plantuml
@startuml UseCase_Balagh
title SISMS / Balagh — Use Case Diagram
left to right direction
skinparam packageStyle rectangle
skinparam actorStyle awesome

actor "Citizen" as Citizen
actor "Staff Approver" as Staff
actor "Technician" as Tech
actor "System Admin" as Admin
actor "AI Module" as AI

rectangle "SISMS / Balagh" {
  usecase "Register / Login" as UC_Auth
  usecase "Create Incident Report" as UC_Create
  usecase "Track Own Incidents" as UC_Track
  usecase "Cancel Own Incident" as UC_Cancel
  usecase "Search Knowledge Base" as UC_KB
  usecase "Submit Site Review" as UC_Review

  usecase "Review New Incidents" as UC_ReviewQ
  usecase "Approve & Forward to Department" as UC_Approve
  usecase "Change Incident Priority" as UC_Priority
  usecase "Comment on Incident" as UC_Comment

  usecase "View Assigned Incidents" as UC_Assigned
  usecase "Update Incident Status" as UC_Status
  usecase "Close Incident with Summary" as UC_Close
  usecase "Draft Knowledge Article" as UC_KbDraft

  usecase "Manage Users & Roles" as UC_Users
  usecase "Manage Cities" as UC_Cities
  usecase "Manage Service Departments" as UC_Depts
  usecase "Configure SLA Policy" as UC_Sla
  usecase "View Analytics Dashboard" as UC_Analytics
  usecase "Publish Knowledge Articles" as UC_Publish
  usecase "View Audit Logs" as UC_Audit

  usecase "Classify Incident\n(Category & Priority)" as UC_AI
}

Citizen --> UC_Auth
Citizen --> UC_Create
Citizen --> UC_Track
Citizen --> UC_Cancel
Citizen --> UC_KB
Citizen --> UC_Review

Staff --> UC_Auth
Staff --> UC_ReviewQ
Staff --> UC_Approve
Staff --> UC_Priority
Staff --> UC_Comment
Staff --> UC_KB

Tech --> UC_Auth
Tech --> UC_Assigned
Tech --> UC_Status
Tech --> UC_Close
Tech --> UC_Comment
Tech --> UC_KbDraft
Tech --> UC_KB

Admin --> UC_Auth
Admin --> UC_Users
Admin --> UC_Cities
Admin --> UC_Depts
Admin --> UC_Sla
Admin --> UC_Analytics
Admin --> UC_Publish
Admin --> UC_Audit
Admin --> UC_Approve

UC_Create ..> UC_AI : include
AI --> UC_AI
UC_Approve ..> UC_Assigned : extends flow
UC_Close ..> UC_Status : include

@enduml
```

### Mermaid

```mermaid
flowchart LR
  subgraph Actors
    Citizen((Citizen))
    Staff((Staff Approver))
    Tech((Technician))
    Admin((System Admin))
    AI((AI Module))
  end

  subgraph SISMS["SISMS / Balagh"]
    UC_Auth[Register / Login]
    UC_Create[Create Incident Report]
    UC_Track[Track Own Incidents]
    UC_Cancel[Cancel Own Incident]
    UC_KB[Search Knowledge Base]
    UC_Review[Submit Site Review]

    UC_ReviewQ[Review New Incidents]
    UC_Approve[Approve and Forward]
    UC_Priority[Change Priority]
    UC_Comment[Comment on Incident]

    UC_Assigned[View Assigned Incidents]
    UC_Status[Update Incident Status]
    UC_Close[Close Incident]
    UC_KbDraft[Draft Knowledge Article]

    UC_Users[Manage Users and Roles]
    UC_Cities[Manage Cities]
    UC_Depts[Manage Departments]
    UC_Sla[Configure SLA Policy]
    UC_Analytics[View Analytics]
    UC_Publish[Publish KB Articles]
    UC_Audit[View Audit Logs]

    UC_AI[Classify Incident]
  end

  Citizen --> UC_Auth
  Citizen --> UC_Create
  Citizen --> UC_Track
  Citizen --> UC_Cancel
  Citizen --> UC_KB
  Citizen --> UC_Review

  Staff --> UC_Auth
  Staff --> UC_ReviewQ
  Staff --> UC_Approve
  Staff --> UC_Priority
  Staff --> UC_Comment
  Staff --> UC_KB

  Tech --> UC_Auth
  Tech --> UC_Assigned
  Tech --> UC_Status
  Tech --> UC_Close
  Tech --> UC_Comment
  Tech --> UC_KbDraft
  Tech --> UC_KB

  Admin --> UC_Auth
  Admin --> UC_Users
  Admin --> UC_Cities
  Admin --> UC_Depts
  Admin --> UC_Sla
  Admin --> UC_Analytics
  Admin --> UC_Publish
  Admin --> UC_Audit
  Admin --> UC_Approve

  UC_Create -.-> UC_AI
  AI --> UC_AI
```

### شرح المخطط

يلخّص مخطط حالات الاستخدام **ماذا يفعل كل فاعل** داخل حدود النظام دون الخوض في ترتيب الرسائل التقنية. المواطن يركّز على الإبلاغ والمتابعة والإلغاء والبحث في المعرفة وتقييم المنصة. موظف الاعتماد يراجع الطابور ويعتمد البلاغ ويحوّله ويعدّل الأولوية عند الحاجة. الفني يعمل على البلاغات المسندة إليه ويحدّث الحالة ويغلق البلاغ ويمكنه اقتراح مقالات معرفة. مدير النظام يملك حالات الاستخدام الإدارية: المستخدمون، المدن، الأقسام، سياسات SLA، التحليلات، نشر المعرفة، وسجلات التدقيق. وحدة الذكاء الاصطناعي فاعل نظامي يظهر في تصنيف البلاغ عند إنشائه.

قيمة المخطط للنقاش الأكاديمي أنه يبرّر تقسيم الواجهات (`/user`, `/employee`, `/tech`, `/admin`) بصلاحيات وظيفية واضحة، ويظهر مبدأ فصل المسؤوليات: الإنشاء ليس هو الاعتماد، والاعتماد ليس هو التنفيذ. علاقة **include** بين إنشاء البلاغ والتصنيف الآلي تعني أن التصنيف جزء مدمج من مسار الإنشاء في التصميم الحالي، وهذا نقطة دقيقة إذا سُئلت: هل الذكاء الاصطناعي اختياري؟ الجواب: المزوّد قد يكون Stub أو Gemini، لكن خطوة التحليل مضمّنة في سير العمل.

---

## 6. Sequence Diagram — مخطط التتابع

> يغطي هذا المخطط المسار التشغيلي الأساسي: **إنشاء بلاغ → تصنيف AI → اعتماد وتحويل → إغلاق من الفني**.

### PlantUML

```plantuml
@startuml Sequence_Incident_Lifecycle
title SISMS — Incident Lifecycle Sequence
skinparam responseMessageBelowArrow true
autonumber

actor Citizen
actor Staff as "Staff Approver"
actor Technician
participant "Web App\n(Frontend)" as UI
participant "API Gateway\n(Express)" as API
participant "IncidentService" as IS
participant "AI Service" as AI
participant "Database\n(PostgreSQL)" as DB
participant "Realtime\n(Socket.IO)" as RT
participant "NotificationService" as NS

== Create incident ==
Citizen -> UI : Fill report form\n(title, description, location, city)
UI -> API : POST /api/incidents
API -> IS : createIncident(citizen, payload)
IS -> AI : classify(text)
AI --> IS : category + priority + confidence
IS -> DB : INSERT incident (NEW)\n+ SLA row + AI analysis
IS -> NS : notify approvers
IS -> RT : broadcast incident.created
IS --> API : incident DTO
API --> UI : 201 Created
UI --> Citizen : Show tracking page

== Approve and route ==
Staff -> UI : Open new incidents queue
UI -> API : GET /api/incidents
API -> DB : Query NEW incidents
DB --> API : list
API --> UI : queue data
Staff -> UI : Choose service department\nand approve
UI -> API : POST /api/incidents/{id}/approve
API -> IS : approve(incidentId, departmentId)
IS -> DB : Load department +\ndefault technician
IS -> DB : UPDATE status=IN_PROGRESS\nassign technician
IS -> NS : notify technician
IS -> RT : broadcast assignment
IS --> API : updated incident
API --> UI : success
UI --> Staff : Confirmation

== Resolve and close ==
Technician -> UI : Open assigned incident
UI -> API : GET /api/incidents/{id}
API --> UI : details
Technician -> UI : Set status to CLOSED\n+ resolution summary
UI -> API : PATCH /api/incidents/{id}/status
API -> IS : updateStatus(CLOSED)
IS -> DB : Validate transition\nUPDATE resolved_at / end_time
IS -> NS : notify citizen
IS -> RT : broadcast status.changed
IS --> API : closed incident
API --> UI : success
UI --> Technician : Closed
UI --> Citizen : Status update\n(notification / refresh)

@enduml
```

### Mermaid

```mermaid
sequenceDiagram
  autonumber
  actor Citizen
  actor Staff as Staff Approver
  actor Technician
  participant UI as Web App Frontend
  participant API as Express API
  participant IS as IncidentService
  participant AI as AI Service
  participant DB as PostgreSQL
  participant RT as Socket.IO
  participant NS as NotificationService

  rect rgb(240, 248, 255)
    note over Citizen, NS: Create incident
    Citizen->>UI: Submit report form
    UI->>API: POST /api/incidents
    API->>IS: createIncident()
    IS->>AI: classify(text)
    AI-->>IS: category, priority, confidence
    IS->>DB: INSERT incident NEW + SLA + AI analysis
    IS->>NS: notify approvers
    IS->>RT: broadcast incident.created
    IS-->>API: incident DTO
    API-->>UI: 201 Created
    UI-->>Citizen: Tracking view
  end

  rect rgb(255, 249, 240)
    note over Staff, NS: Approve and route
    Staff->>UI: Open NEW queue
    UI->>API: GET /api/incidents
    API->>DB: query NEW
    DB-->>API: list
    API-->>UI: queue
    Staff->>UI: Approve + select department
    UI->>API: POST /api/incidents/{id}/approve
    API->>IS: approve()
    IS->>DB: load department default technician
    IS->>DB: UPDATE IN_PROGRESS + assign
    IS->>NS: notify technician
    IS->>RT: broadcast assignment
    IS-->>API: updated incident
    API-->>UI: success
  end

  rect rgb(240, 255, 244)
    note over Technician, NS: Close incident
    Technician->>UI: Open assigned incident
    UI->>API: GET /api/incidents/{id}
    API-->>UI: details
    Technician->>UI: Close with summary
    UI->>API: PATCH /api/incidents/{id}/status
    API->>IS: updateStatus CLOSED
    IS->>DB: validate transition + persist
    IS->>NS: notify citizen
    IS->>RT: broadcast status.changed
    IS-->>API: closed incident
    API-->>UI: success
    UI-->>Citizen: Status update
  end
```

### شرح المخطط

يعرض مخطط التتابع **الزمن وترتيب الرسائل** للمسار الأساسي في بلاغ، من لحظة تقديم المواطن للبلاغ حتى الإغلاق. في المرحلة الأولى تمرّ الرسالة من الواجهة إلى واجهة برمجة التطبيقات ثم إلى خدمة البلاغات، التي تستدعي خدمة الذكاء الاصطناعي قبل الحفظ النهائي، ثم تُنشئ سجل SLA وتطلق إشعاراً وتحديثاً فورياً. في المرحلة الثانية يسحب موظف الاعتماد الطابور، ويختار القسم، فتحدث الخدمة حالة البلاغ إلى قيد المعالجة وتربط الفني الافتراضي. في المرحلة الثالثة يحدّث الفني الحالة إلى مغلق مع ملخص الحل، بعد التحقق من انتقال الحالة المسموح، ويُعاد إشعار المواطن.

أمام اللجنة يفيد هذا المخطط في إثبات أن النظام طبّقي (Presentation → API → Service → Persistence → Side effects)، وأن الآثار الجانبية (إشعار، بث فوري، تحليل AI) مدمجة في نقاط واضحة من التتابع وليست عشوائية. كما يدعم شرحك لقاعدة الأعمال: المواطن لا يختار الجهة عند الإنشاء؛ التحويل قرار اعتماد لاحق، والتنفيذ مسؤولية الفني المعيَّن فقط.

---

## ملاحظات للمناقشة السريعة

| إن سُئلت عن… | أجب باختصار |
|---------------|-------------|
| الفرق بين Level 0 و Level 1 | Level 0 حدود النظام مع الخارج؛ Level 1 تفكيك العمليات ومخازن البيانات داخله. |
| الفرق بين Class و Database | Class منظور منطقي للمجال؛ Database جداول ومفاتيح وعلاقات تخزين فعلية. |
| الفرق بين Use Case و Sequence | Use Case يصف *من يفعل ماذا*؛ Sequence يصف *بأي ترتيب وبأي رسائل*. |
| لماذا يظهر AI في أكثر من مخطط؟ | لأنه فاعل/عملية أفقية تلامس الإنشاء (Use Case/DFD) وتظهر كخطوة زمنية في Sequence وكمخرج مخزَّن في ER/Class. |
| أين الموظف مقابل مدير النظام؟ | كلاهما `ADMIN` في قاعدة البيانات، لكن الواجهة تفرّق منطقة موظف الاعتماد `/employee` عن إدارة النظام `/admin`. |

---

*آخر تحديث بما يوافق كود المستودع الحالي (Prisma + Express + React).*

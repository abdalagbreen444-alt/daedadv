import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  ar: {
    translation: {
      nav: {
        home: "الرئيسية",
        services: "الخدمات",
        about: "من نحن",
        contact: "تواصل معنا",
        booking: "حجز موعد",
        admin: "لوحة التحكم",
        myOrders: "طلباتي",
        login: "تسجيل الدخول",
        logout: "تسجيل الخروج"
      },
      hero: {
        title: "مكتب المحامية دعد عصام محاجنة",
        subtitle: "محامية ومحكّمة متخصصة في قضايا المرور",
        location: "أم الفحم",
        cta: "احجز استشارة مجانية",
        contact: "تواصل معنا"
      },
      services: {
        title: "خدماتنا",
        subtitle: "نقدم لكم خدمات قانونية متخصصة في مجال المرور",
        trafficViolations: {
          title: "الاعتراض على المخالفات",
          description: "تقديم اعتراضات قانونية على مخالفات السير والمرور مع متابعة كاملة للقضية",
          features: ["مراجعة المخالفة وتحليلها", "تقديم الاعتراض القانوني", "متابعة القضية حتى النهاية", "تمثيل أمام اللجان"]
        },
        courtRepresentation: {
          title: "التمثيل في المحكمة",
          description: "تمثيل قانوني احترافي أمام محاكم المرور والقضايا الجنائية المرورية",
          features: ["تمثيل في محكمة المرور", "الترافع في القضايا الجنائية", "إعداد المرافعات القانونية", "التفاوض مع النيابة"]
        },
        legalConsultation: {
          title: "الاستشارات القانونية",
          description: "استشارات قانونية متخصصة في جميع قضايا المرور والسير",
          features: ["استشارة أولية مجانية", "تقييم القضية", "نصائح قانونية متخصصة", "خطة عمل واضحة"]
        },
        mediation: {
          title: "الوساطة القانونية",
          description: "خدمات الوساطة لحل النزاعات خارج المحكمة بطريقة سريعة وفعالة",
          features: ["وساطة بين الأطراف", "حل النزاعات خارج المحكمة", "توفير الوقت والمال", "نتائج مرضية للجميع"]
        },
        licenseIssues: {
          title: "قضايا رخص القيادة",
          description: "معالجة قضايا سحب الرخصة وإعادتها والتعليق",
          features: ["استعادة الرخصة المسحوبة", "الطعن في قرارات التعليق", "تخفيف مدة السحب", "إجراءات إدارية"]
        },
        accidents: {
          title: "حوادث الطرق",
          description: "تمثيل قانوني في قضايا حوادث الطرق والتعويضات",
          features: ["تمثيل المتضررين", "المطالبة بالتعويضات", "التحقيق في الحادث", "التفاوض مع شركات التأمين"]
        }
      },
      about: {
        title: "من نحن",
        subtitle: "خبرة واحترافية في خدمتكم",
        description: "المحامية دעد עصام محاجנه، محامية ومحكّمة متخصصة في مجال قضايا المرور. نحن نقدم خدمات قانونية عالية الجودة مع الالتزام الكامل بمصلحة العميل.",
        experience: "سنوات من الخبرة",
        cases: "قضية ناجحة",
        clients: "عميل راضٍ",
        successRate: "نسبة النجاح"
      },
      booking: {
        title: "احجز موعدك",
        subtitle: "املأ النموذج أدناه لحجز موعد استشارة",
        fullName: "الاسم الكامل",
        phone: "رقم الهاتف",
        email: "البريد الإلكتروني",
        serviceType: "نوع الخدمة",
        preferredDate: "التاريخ المفضل",
        preferredTime: "الوقت المفضل",
        notes: "اشرح مشكلتك بالتفصيل",
        submit: "إرسال الطلب",
        success: "تم إرسال طلبك بنجاح!",
        viewOrderStatus: "عرض حالة الطلب",
        selectService: "اختر الخدمة",
        selectTime: "اختر الوقت",
        attachFiles: "إرفاق ملفات أو صور (اختياري)",
        uploadHint: "يمكنك رفع صور أو ملفات (PDF, صور)",
        noSlotsAvailable: "لا توجد مواعيد متاحة حالياً، يرجى التواصل معنا",
        filesUploaded: "تم رفع الملفات بنجاح",
        requiredField: "هذا الحقل مطلوب",
        invalidContent: "النص يحتوي على كلمات غير مسموح بها",
        spamWarning: "يمكنك إرسال طلب حجز واحد كل ساعة",
        editLimit: "يمكنك تعديل الشرح مرتين فقط",
        errorMissingFields: "يرجى ملء جميع الحقول المطلوبة",
        errorNotesTooShort: "يرجى شرح مشكلتك بشكل أوضح (10 أحرف على الأقل)",
        errorProhibitedContent: "النص يحتوي على كلمات غير مسموح بها",
        errorRateLimit: "يمكنك إرسال طلب حجز واحد كل ساعة. يرجى الانتظار {minutes} دقيقة",
        errorInvalidData: "حدث خطأ في البيانات المدخلة"
      },
      contact: {
        title: "تواصل معنا",
        subtitle: "نحن هنا لمساعدتك",
        form: {
          fullName: "الاسم الكامل",
          phone: "رقم الهاتف",
          email: "البريد الإلكتروني",
          subject: "الموضوع",
          message: "الرسالة",
          attachment: "إرفاق ملف",
          submit: "إرسال",
          success: "تم إرسال رسالتك بنجاح!"
        },
        info: {
          office: "المكتب",
          phone: "الهاتف",
          location: "الموقع",
          hours: "ساعات العمل",
          hoursValue: "الأحد - الخميس: 9:00 - 17:00",
          call: "اتصال",
          clickToReveal: "اضغط لإظهار الرقم"
        }
      },
      footer: {
        rights: "جميع الحقوق محفوظة",
        attorney: "المحامية دעد עصام محاجנه",
        followUs: "تابعونا",
        quickLinks: "روابط سريعة",
        contactInfo: "معلومات التواصل"
      },
      admin: {
        title: "لوحة التحكم",
        loginDescription: "سجل الدخول للوصول إلى لوحة التحكم",
        username: "اسم المستخدم",
        usernamePlaceholder: "أدخل اسم المستخدم",
        password: "كلمة المرور",
        passwordPlaceholder: "أدخل كلمة المرور",
        login: "تسجيل الدخول",
        logout: "تسجيل الخروج",
        showPassword: "إظهار كلمة المرور",
        hidePassword: "إخفاء كلمة المرور",
        loginSuccess: "تم تسجيل الدخول بنجاح",
        loginFailed: "فشل تسجيل الدخول - تحقق من البيانات",
        appointments: "الحجوزات",
        contacts: "رسائل التواصل",
        availability: "إدارة المواعيد المتاحة",
        pending: "قيد الانتظار",
        confirmed: "مؤكد",
        completed: "مكتمل",
        cancelled: "ملغي",
        new: "جديد",
        read: "مقروء",
        replied: "تم الرد",
        noAppointments: "لا توجد حجوزات",
        noContacts: "لا توجد رسائل",
        noSlots: "لا توجد مواعيد متاحة",
        status: "الحالة",
        date: "التاريخ",
        actions: "الإجراءات",
        updateStatus: "تحديث الحالة",
        addSlot: "إضافة موعد متاح",
        selectDate: "اختر التاريخ",
        selectTimes: "اختر الأوقات المتاحة",
        active: "نشط",
        inactive: "غير نشط",
        deleteSlot: "حذف",
        slotAdded: "تمت إضافة الموعد بنجاح",
        slotDeleted: "تم حذف الموعد",
        viewAttachments: "عرض المرفقات",
        reply: "الرد",
        replyPlaceholder: "اكتب ردك هنا...",
        sendReply: "إرسال الرد",
        replySent: "تم إرسال الرد بنجاح",
        rememberMe: "تذكرني"
      },
      common: {
        loading: "جاري التحميل...",
        error: "حدث خطأ",
        retry: "إعادة المحاولة"
      },
      seo: {
        siteTitle: "المحامية دعد عصام محاجنة | עורכת דין דעד מחאג'נה",
        defaultDescription: "محامية متخصصة في قضايا المرور. تمثيل قانوني احترافي في أم الفحم والمنطقة",
        home: "الرئيسية",
        services: "خدماتنا القانونية",
        about: "نبذة عنا",
        contact: "اتصل بنا",
        booking: "احجز موعد استشارة"
      },
      myOrders: {
        title: "طلباتي",
        subtitle: "تابع حالة طلباتك وحجوزاتك",
        noOrders: "لا توجد لديك طلبات حالياً",
        bookNow: "احجز موعداً الآن",
        service: "الخدمة",
        date: "التاريخ",
        time: "الوقت",
        status: "الحالة",
        pending: "قيد الانتظار",
        confirmed: "مؤكد",
        completed: "مكتمل",
        cancelled: "ملغي",
        loginRequired: "يجب تسجيل الدخول لعرض طلباتك",
        loginButton: "تسجيل الدخول",
        statusConfirmed: "تم قبول طلبك!",
        statusCancelled: "تم رفض طلبك",
        statusCompleted: "تم إكمال طلبك"
      },
      auth: {
        loginTitle: "تسجيل الدخول",
        registerTitle: "إنشاء حساب جديد",
        firstName: "الاسم الأول",
        firstNamePlaceholder: "أدخل الاسم الأول",
        lastName: "اسم العائلة",
        lastNamePlaceholder: "أدخل اسم العائلة",
        password: "كلمة المرور",
        passwordPlaceholder: "أدخل كلمة المرور",
        phone: "رقم الهاتف",
        phonePlaceholder: "أدخل رقم الهاتف (مثال: +972501234567)",
        login: "تسجيل الدخول",
        register: "إنشاء حساب",
        noAccount: "ليس لديك حساب؟",
        hasAccount: "لديك حساب بالفعل؟",
        createAccount: "إنشاء حساب جديد",
        loginHere: "سجل الدخول هنا",
        rememberMe: "تذكرني",
        loginSuccess: "تم تسجيل الدخول بنجاح",
        registerSuccess: "تم إنشاء الحساب بنجاح",
        loginFailed: "فشل تسجيل الدخول",
        registerFailed: "فشل إنشاء الحساب",
        phoneExists: "رقم الهاتف مسجل مسبقاً",
        passwordTooShort: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
        missingFields: "يرجى ملء جميع الحقول المطلوبة",
        invalidCredentials: "رقم الهاتف أو كلمة المرور غير صحيحة",
        smsFailed: "فشل إرسال رسالة التحقق",
        codeSent: "تم إرسال رمز التحقق",
        codeResent: "تم إعادة إرسال رمز التحقق",
        resendFailed: "فشل إعادة إرسال الرمز",
        verifyPhone: "التحقق من رقم الهاتف",
        enterCodeSent: "أدخل الرمز المرسل إلى",
        verificationCode: "رمز التحقق",
        verify: "تحقق",
        back: "رجوع",
        resendCode: "إعادة إرسال",
        verificationFailed: "فشل التحقق",
        invalidCode: "الرمز غير صحيح أو منتهي الصلاحية",
        otpSent: "تم إرسال رمز الدخول",
        otpSentTo: "أدخل الرمز المرسل إلى",
        enterOtp: "إدخال رمز الدخول",
        otpCode: "رمز الدخول"
      }
    }
  },
  he: {
    translation: {
      nav: {
        home: "ראשי",
        services: "שירותים",
        about: "אודות",
        contact: "צור קשר",
        booking: "קביעת תור",
        admin: "פאנל ניהול",
        myOrders: "ההזמנות שלי",
        login: "התחברות",
        logout: "התנתקות"
      },
      hero: {
        title: "משרד עורכי דין דעד מחאג'נה",
        subtitle: "עורכת דין ומגשרת, מתמחה בתחום התעבורה",
        location: "אום אל-פחם",
        cta: "קבע פגישת ייעוץ חינם",
        contact: "צור קשר"
      },
      services: {
        title: "השירותים שלנו",
        subtitle: "אנו מציעים שירותים משפטיים מקצועיים בתחום התעבורה",
        trafficViolations: {
          title: "ערעור על דוחות",
          description: "הגשת ערעורים משפטיים על דוחות תנועה עם מעקב מלא של התיק",
          features: ["בדיקת הדו\"ח וניתוחו", "הגשת ערעור משפטי", "מעקב עד לסיום התיק", "ייצוג בפני ועדות"]
        },
        courtRepresentation: {
          title: "ייצוג בבית משפט",
          description: "ייצוג משפטי מקצועי בבתי משפט לתעבורה ובתיקים פליליים",
          features: ["ייצוג בבית משפט לתעבורה", "טיעון בתיקים פליליים", "הכנת כתבי טענות", "משא ומתן עם התביעה"]
        },
        legalConsultation: {
          title: "ייעוץ משפטי",
          description: "ייעוץ משפטי מקצועי בכל נושאי התעבורה",
          features: ["ייעוץ ראשוני חינם", "הערכת התיק", "ייעוץ משפטי מקצועי", "תכנית פעולה ברורה"]
        },
        mediation: {
          title: "גישור",
          description: "שירותי גישור לפתרון סכסוכים מחוץ לבית המשפט",
          features: ["גישור בין הצדדים", "פתרון סכסוכים מחוץ לבית המשפט", "חיסכון בזמן ובכסף", "תוצאות משביעות רצון"]
        },
        licenseIssues: {
          title: "עניני רישיון",
          description: "טיפול בשלילת רישיון, השעיה והחזרת רישיון",
          features: ["החזרת רישיון שנשלל", "ערעור על החלטות השעיה", "קיצור תקופת השלילה", "הליכים מנהליים"]
        },
        accidents: {
          title: "תאונות דרכים",
          description: "ייצוג משפטי בתיקי תאונות דרכים ופיצויים",
          features: ["ייצוג נפגעים", "תביעות פיצויים", "חקירת התאונה", "משא ומתן עם חברות ביטוח"]
        }
      },
      about: {
        title: "אודותינו",
        subtitle: "ניסיון ומקצועיות לשירותכם",
        description: "עורכת הדין דעד עיסאם מחאג'נה, עורכת דין ומגשרת המתמחה בתחום התעבורה. אנו מספקים שירותים משפטיים באיכות גבוהה עם מחויבות מלאה לטובת הלקוח.",
        experience: "שנות ניסיון",
        cases: "תיקים מוצלחים",
        clients: "לקוחות מרוצים",
        successRate: "אחוז הצלחה"
      },
      booking: {
        title: "קבע תור",
        subtitle: "מלא את הטופס למטה לקביעת פגישת ייעוץ",
        fullName: "שם מלא",
        phone: "מספר טלפון",
        email: "אימייל",
        serviceType: "סוג השירות",
        preferredDate: "תאריך מועדף",
        preferredTime: "שעה מועדפת",
        notes: "תאר את הבעיה שלך בפירוט",
        submit: "שלח בקשה",
        success: "הבקשה נשלחה בהצלחה!",
        viewOrderStatus: "צפה בסטטוס ההזמנה",
        selectService: "בחר שירות",
        selectTime: "בחר שעה",
        attachFiles: "צרף קבצים או תמונות (אופציונלי)",
        uploadHint: "ניתן להעלות קבצים או תמונות (PDF, תמונות)",
        noSlotsAvailable: "אין תורים זמינים כרגע, אנא צור קשר",
        filesUploaded: "הקבצים הועלו בהצלחה",
        requiredField: "שדה חובה",
        invalidContent: "הטקסט מכיל מילים לא מורשות",
        spamWarning: "ניתן לשלוח בקשה אחת בשעה",
        editLimit: "ניתן לערוך את התיאור פעמיים בלבד",
        errorMissingFields: "אנא מלא את כל השדות הנדרשים",
        errorNotesTooShort: "אנא תאר את הבעיה בפירוט רב יותר (לפחות 10 תווים)",
        errorProhibitedContent: "הטקסט מכיל מילים לא מורשות",
        errorRateLimit: "ניתן לשלוח בקשה אחת בשעה. אנא המתן {minutes} דקות",
        errorInvalidData: "אירעה שגיאה בנתונים שהוזנו"
      },
      contact: {
        title: "צור קשר",
        subtitle: "אנחנו כאן לעזור לך",
        form: {
          fullName: "שם מלא",
          phone: "מספר טלפון",
          email: "אימייל",
          subject: "נושא",
          message: "הודעה",
          attachment: "צרף קובץ",
          submit: "שלח",
          success: "ההודעה נשלחה בהצלחה!"
        },
        info: {
          office: "משרד",
          phone: "טלפון",
          location: "מיקום",
          hours: "שעות פעילות",
          hoursValue: "ראשון - חמישי: 9:00 - 17:00",
          call: "התקשר",
          clickToReveal: "לחץ להצגת המספר"
        }
      },
      footer: {
        rights: "כל הזכויות שמורות",
        attorney: "עורכת הדין דעד עיסאם מחאג'נה",
        followUs: "עקבו אחרינו",
        quickLinks: "קישורים מהירים",
        contactInfo: "פרטי התקשרות"
      },
      admin: {
        title: "פאנל ניהול",
        loginDescription: "התחבר כדי לגשת לפאנל הניהול",
        username: "שם משתמש",
        usernamePlaceholder: "הזן שם משתמש",
        password: "סיסמה",
        passwordPlaceholder: "הזן סיסמה",
        login: "התחברות",
        logout: "התנתקות",
        showPassword: "הצג סיסמה",
        hidePassword: "הסתר סיסמה",
        loginSuccess: "התחברת בהצלחה",
        loginFailed: "ההתחברות נכשלה - בדוק את הפרטים",
        appointments: "תורים",
        contacts: "הודעות",
        availability: "ניהול זמינות",
        pending: "ממתין",
        confirmed: "מאושר",
        completed: "הושלם",
        cancelled: "בוטל",
        new: "חדש",
        read: "נקרא",
        replied: "נענה",
        noAppointments: "אין תורים",
        noContacts: "אין הודעות",
        noSlots: "אין תורים זמינים",
        status: "סטטוס",
        date: "תאריך",
        actions: "פעולות",
        updateStatus: "עדכן סטטוס",
        addSlot: "הוסף תור זמין",
        selectDate: "בחר תאריך",
        selectTimes: "בחר שעות זמינות",
        active: "פעיל",
        inactive: "לא פעיל",
        deleteSlot: "מחק",
        slotAdded: "התור נוסף בהצלחה",
        slotDeleted: "התור נמחק",
        viewAttachments: "צפה בקבצים",
        rememberMe: "זכור אותי"
      },
      common: {
        loading: "טוען...",
        error: "אירעה שגיאה",
        retry: "נסה שוב"
      },
      seo: {
        siteTitle: "עורכת הדין דעד עיסאם מחאג'נה | المحامية دعد عصام محاجنة",
        defaultDescription: "עורכת דין המתמחה בתחום התעבורה. ייצוג משפטי מקצועי באום אל-פחם והסביבה",
        home: "ראשי",
        services: "השירותים המשפטיים שלנו",
        about: "אודותינו",
        contact: "צור קשר",
        booking: "קביעת תור לייעוץ"
      },
      myOrders: {
        title: "ההזמנות שלי",
        subtitle: "עקוב אחר סטטוס ההזמנות שלך",
        noOrders: "אין לך הזמנות כרגע",
        bookNow: "קבע תור עכשיו",
        service: "שירות",
        date: "תאריך",
        time: "שעה",
        status: "סטטוס",
        pending: "ממתין",
        confirmed: "מאושר",
        completed: "הושלם",
        cancelled: "בוטל",
        loginRequired: "יש להתחבר כדי לצפות בהזמנות",
        loginButton: "התחברות",
        statusConfirmed: "הבקשה שלך אושרה!",
        statusCancelled: "הבקשה שלך נדחתה",
        statusCompleted: "הבקשה שלך הושלמה"
      },
      auth: {
        loginTitle: "התחברות",
        registerTitle: "יצירת חשבון חדש",
        firstName: "שם פרטי",
        firstNamePlaceholder: "הזן שם פרטי",
        lastName: "שם משפחה",
        lastNamePlaceholder: "הזן שם משפחה",
        password: "סיסמה",
        passwordPlaceholder: "הזן סיסמה",
        phone: "מספר טלפון",
        phonePlaceholder: "הזן מספר טלפון (דוגמה: +972501234567)",
        login: "התחברות",
        register: "יצירת חשבון",
        noAccount: "אין לך חשבון?",
        hasAccount: "יש לך חשבון?",
        createAccount: "צור חשבון חדש",
        loginHere: "התחבר כאן",
        rememberMe: "זכור אותי",
        loginSuccess: "התחברת בהצלחה",
        registerSuccess: "החשבון נוצר בהצלחה",
        loginFailed: "ההתחברות נכשלה",
        registerFailed: "יצירת החשבון נכשלה",
        phoneExists: "מספר הטלפון כבר רשום",
        passwordTooShort: "הסיסמה חייבת להכיל לפחות 6 תווים",
        missingFields: "אנא מלא את כל השדות הנדרשים",
        invalidCredentials: "מספר הטלפון או הסיסמה שגויים",
        smsFailed: "שליחת הודעת האימות נכשלה",
        codeSent: "קוד האימות נשלח",
        codeResent: "קוד האימות נשלח מחדש",
        resendFailed: "שליחת הקוד מחדש נכשלה",
        verifyPhone: "אימות מספר הטלפון",
        enterCodeSent: "הזן את הקוד שנשלח אל",
        verificationCode: "קוד אימות",
        verify: "אמת",
        back: "חזור",
        resendCode: "שלח שוב",
        verificationFailed: "האימות נכשל",
        invalidCode: "הקוד שגוי או פג תוקף",
        otpSent: "קוד הכניסה נשלח",
        otpSentTo: "הזן את הקוד שנשלח אל",
        enterOtp: "הזן קוד כניסה",
        otpCode: "קוד כניסה"
      }
    }
  },
  en: {
    translation: {
      nav: {
        home: "Home",
        services: "Services",
        about: "About",
        contact: "Contact",
        booking: "Book Appointment",
        admin: "Admin Panel",
        myOrders: "My Orders",
        login: "Login",
        logout: "Logout"
      },
      hero: {
        title: "Daed Mahajane Law Office",
        subtitle: "Attorney and Mediator, Specializing in Traffic Law",
        location: "Umm al-Fahm",
        cta: "Book a Free Consultation",
        contact: "Contact Us"
      },
      services: {
        title: "Our Services",
        subtitle: "We provide specialized legal services in traffic law",
        trafficViolations: {
          title: "Traffic Violation Appeals",
          description: "Filing legal appeals against traffic violations with full case follow-up",
          features: ["Violation review and analysis", "Legal appeal filing", "Case follow-up until resolution", "Committee representation"]
        },
        courtRepresentation: {
          title: "Court Representation",
          description: "Professional legal representation in traffic courts and criminal traffic cases",
          features: ["Traffic court representation", "Criminal case pleading", "Legal brief preparation", "Prosecution negotiation"]
        },
        legalConsultation: {
          title: "Legal Consultation",
          description: "Specialized legal consultations in all traffic matters",
          features: ["Free initial consultation", "Case evaluation", "Specialized legal advice", "Clear action plan"]
        },
        mediation: {
          title: "Legal Mediation",
          description: "Mediation services to resolve disputes outside court quickly and effectively",
          features: ["Party mediation", "Out-of-court dispute resolution", "Time and money savings", "Satisfactory results for all"]
        },
        licenseIssues: {
          title: "License Issues",
          description: "Handling license revocation, suspension, and reinstatement cases",
          features: ["License reinstatement", "Suspension appeal", "Revocation period reduction", "Administrative procedures"]
        },
        accidents: {
          title: "Traffic Accidents",
          description: "Legal representation in traffic accident cases and compensation",
          features: ["Victim representation", "Compensation claims", "Accident investigation", "Insurance company negotiation"]
        }
      },
      about: {
        title: "About Us",
        subtitle: "Experience and Professionalism at Your Service",
        description: "Attorney Daed Essam Mahajane, lawyer and mediator specializing in traffic law. We provide high-quality legal services with complete commitment to client interests.",
        experience: "Years of Experience",
        cases: "Successful Cases",
        clients: "Satisfied Clients",
        successRate: "Success Rate"
      },
      booking: {
        title: "Book Your Appointment",
        subtitle: "Fill out the form below to schedule a consultation",
        fullName: "Full Name",
        phone: "Phone Number",
        email: "Email",
        serviceType: "Service Type",
        preferredDate: "Preferred Date",
        preferredTime: "Preferred Time",
        notes: "Describe your problem in detail",
        submit: "Submit Request",
        success: "Your request has been submitted successfully!",
        viewOrderStatus: "View Order Status",
        selectService: "Select Service",
        selectTime: "Select Time",
        attachFiles: "Attach Files or Photos (optional)",
        uploadHint: "You can upload files or photos (PDF, images)",
        noSlotsAvailable: "No appointments available, please contact us",
        filesUploaded: "Files uploaded successfully",
        requiredField: "This field is required",
        invalidContent: "The text contains prohibited words",
        spamWarning: "You can submit one booking request per hour",
        editLimit: "You can edit the description only twice",
        errorMissingFields: "Please fill in all required fields",
        errorNotesTooShort: "Please describe your problem in more detail (at least 10 characters)",
        errorProhibitedContent: "The text contains prohibited words",
        errorRateLimit: "You can submit one booking request per hour. Please wait {minutes} minutes",
        errorInvalidData: "An error occurred with the submitted data"
      },
      contact: {
        title: "Contact Us",
        subtitle: "We are here to help you",
        form: {
          fullName: "Full Name",
          phone: "Phone Number",
          email: "Email",
          subject: "Subject",
          message: "Message",
          attachment: "Attach File",
          submit: "Send",
          success: "Your message has been sent successfully!"
        },
        info: {
          office: "Office",
          phone: "Phone",
          location: "Location",
          hours: "Working Hours",
          hoursValue: "Sunday - Thursday: 9:00 AM - 5:00 PM",
          call: "Call",
          clickToReveal: "Click to reveal number"
        }
      },
      footer: {
        rights: "All Rights Reserved",
        attorney: "Attorney Daed Essam Mahajane",
        followUs: "Follow Us",
        quickLinks: "Quick Links",
        contactInfo: "Contact Information"
      },
      admin: {
        title: "Admin Panel",
        loginDescription: "Log in to access the admin panel",
        username: "Username",
        usernamePlaceholder: "Enter username",
        password: "Password",
        passwordPlaceholder: "Enter password",
        login: "Log In",
        logout: "Log Out",
        showPassword: "Show password",
        hidePassword: "Hide password",
        loginSuccess: "Logged in successfully",
        loginFailed: "Login failed - check your credentials",
        appointments: "Appointments",
        contacts: "Contact Messages",
        availability: "Availability Management",
        pending: "Pending",
        confirmed: "Confirmed",
        completed: "Completed",
        cancelled: "Cancelled",
        new: "New",
        read: "Read",
        replied: "Replied",
        noAppointments: "No appointments",
        noContacts: "No messages",
        noSlots: "No available slots",
        status: "Status",
        date: "Date",
        actions: "Actions",
        updateStatus: "Update Status",
        addSlot: "Add Available Slot",
        selectDate: "Select Date",
        selectTimes: "Select Available Times",
        active: "Active",
        inactive: "Inactive",
        deleteSlot: "Delete",
        slotAdded: "Slot added successfully",
        slotDeleted: "Slot deleted",
        viewAttachments: "View Attachments",
        rememberMe: "Remember me"
      },
      common: {
        loading: "Loading...",
        error: "An error occurred",
        retry: "Retry"
      },
      seo: {
        siteTitle: "Attorney Daed Essam Mahajane | Traffic Law Specialist",
        defaultDescription: "Professional traffic law attorney. Expert legal representation in Umm al-Fahm and surrounding areas",
        home: "Home",
        services: "Our Legal Services",
        about: "About Us",
        contact: "Contact Us",
        booking: "Book a Consultation"
      },
      myOrders: {
        title: "My Orders",
        subtitle: "Track the status of your orders and appointments",
        noOrders: "You have no orders yet",
        bookNow: "Book an appointment now",
        service: "Service",
        date: "Date",
        time: "Time",
        status: "Status",
        pending: "Pending",
        confirmed: "Confirmed",
        completed: "Completed",
        cancelled: "Cancelled",
        loginRequired: "Please login to view your orders",
        loginButton: "Login",
        statusConfirmed: "Your request has been approved!",
        statusCancelled: "Your request has been rejected",
        statusCompleted: "Your request has been completed"
      },
      auth: {
        loginTitle: "Login",
        registerTitle: "Create New Account",
        firstName: "First Name",
        firstNamePlaceholder: "Enter first name",
        lastName: "Last Name",
        lastNamePlaceholder: "Enter last name",
        password: "Password",
        passwordPlaceholder: "Enter password",
        phone: "Phone Number",
        phonePlaceholder: "Enter phone number (e.g., +972501234567)",
        login: "Login",
        register: "Create Account",
        noAccount: "Don't have an account?",
        hasAccount: "Already have an account?",
        createAccount: "Create new account",
        loginHere: "Login here",
        rememberMe: "Remember me",
        loginSuccess: "Logged in successfully",
        registerSuccess: "Account created successfully",
        loginFailed: "Login failed",
        registerFailed: "Account creation failed",
        phoneExists: "Phone number already registered",
        passwordTooShort: "Password must be at least 6 characters",
        missingFields: "Please fill all required fields",
        invalidCredentials: "Invalid phone number or password",
        smsFailed: "Failed to send verification message",
        codeSent: "Verification code sent",
        codeResent: "Verification code resent",
        resendFailed: "Failed to resend code",
        verifyPhone: "Verify Phone Number",
        enterCodeSent: "Enter the code sent to",
        verificationCode: "Verification Code",
        verify: "Verify",
        back: "Back",
        resendCode: "Resend",
        verificationFailed: "Verification failed",
        invalidCode: "Invalid or expired code",
        otpSent: "Login code sent",
        otpSentTo: "Enter the code sent to",
        enterOtp: "Enter Login Code",
        otpCode: "Login Code"
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'ar',
    interpolation: {
      escapeValue: false
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage']
    }
  });

export default i18n;

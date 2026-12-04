# رفيق المناقشة

تطبيق مذاكرة لرسالة الماجستير، يعمل على GitHub Pages دون خادم أو مكتبات خارجية.

| المطلوب | الملف |
|---|---|
| نصوص الواجهة | src/i18n/ar.json و en.json |
| المحتوى العلمي | content/ar/ |
| الأسئلة | content/ar/questions-1.json إلى questions-8.json |
| تمييز المصطلحات | content/ar/highlights.json |
| العرضان التقديميان | content/ar/presentations.json |
| الألوان | src/themes/light.css و dark.css و sand.css |
| الخطوط والمسافات | src/themes/tokens.css |
| تصميم المكونات | src/themes/components.css |
| الصفحات | src/pages/ |
| المسارات والإعدادات | src/config/app.js |
| تصميم Word وPowerPoint | src/config/export.js |

**إضافة لغة:** انسخ ملف اللغة، ترجم القيم مع إبقاء المفاتيح، وسجل اللغة واتجاهها ومجموعة محتواها في LOCALES. العربية هي المحتوى العلمي الحالي؛ الإنجليزية للواجهة فقط.

**إضافة مظهر:** أنشئ ملف CSS مثل light.css، سجل المظهر في THEMES وأضف مفتاح الترجمة واستورد الملف في src/themes/index.css.

**تعديل الأسئلة:** احتفظ بمعرف السؤال كي لا يضيع تقدم المذاكرة. لا تعيد ترقيم المعرفات الموجودة.

**النشر:** حدّث VERSION في src/config/app.js، ثم شغّل:

```sh
npm run precache
npm test
```

الملفات المكتبية تُنشأ محليا من المحتوى الحالي دون إنترنت. يحفظ PDF من نافذة الطباعة. حذف بيانات التطبيق لا يحذف النسخ التي حفظتها خارج التطبيق في مجلد التنزيلات.

للتفاصيل: [ARCHITECTURE.md](ARCHITECTURE.md).

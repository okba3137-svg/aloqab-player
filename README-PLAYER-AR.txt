حزمة المشغل العام — الدفعة 3 (01-player / aloqab-player)
=========================================================

المحتويات (تُرفع جميعها مباشرةً في جذر مستودع aloqab-player على GitHub):
- index.html             (المشغل الكامل مع محوّل الهوست الديناميكي static-json وعزل بيانات كل بروفايل)
- manifest.json          (موجّه إلى ./index.html بوضع standalone واتجاه landscape)
- sw.js                  (aloqab-shell-v2 مع تجاوز كامل لروابط البث وملفات JSON الخاصة بالهوست)
- icon-192.png
- icon-512.png
- icon-maskable-512.png

كيف يعمل عند التشغيل؟
1. يفتح المستخدم رابط GitHub Pages الخاص بـ aloqab-player (أو يثبّته كـ PWA على الهاتف).
2. يدخل: اسم المشغل + رابط الهوست (مثال: https://YOUR-USERNAME.github.io/aloqab-origin/) + اسم المستخدم + كلمة المرور.
3. يجلب المشغل config.json وusers.json للتحقق (يدعم password أو passwordSha256 + enabled + expiryDate)، ثم يجلب catalog.json وplaylists.json ويخزّنها محلياً لكل حساب داخل IndexedDB (iqab_app_db_v2) مع عزل المفضلة والسجل والتقدّم عبر profileKey.
4. ملاحظة: ملفات JSON الثابتة مناسبة للتجربة والاستخدام الخفيف؛ كلمات المرور تُتحقّق في المتصفح ولا يمكن فرض حد الأجهزة مركزياً بدون API خلفي.

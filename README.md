# 🏡 Asma Home — نسخة النشر المجاني على Vercel + Turso Cloud

هذه النسخة معدّة بالكامل للنشر المجاني الدائم على **Vercel** مع قاعدة بيانات **Turso (SQLite السحابية)** بحيث يعمل التطبيق من أي هاتف أو حاسوب وتتزامن القائمة والميزانية والمنيو لحظياً بين جهازك وجهاز زوجك.

## 👤 بيانات الحساب الأساسي (تُنشأ تلقائياً في Turso)
- **اسم المستخدم:** `Asma` (أو `asma@home.app`)
- **كلمة المرور:** `20262027`

## ☁️ خطوات النشر المجاني (Vercel + Turso)

### 1. إنشاء قاعدة البيانات المجانية على Turso
1. افتح [turso.tech](https://turso.tech) وسجّل الدخول بحساب GitHub.
2. اضغط **Create Database** وسمّها `asma-home`.
3. بعد الإنشاء، اضغط على قاعدة البيانات ثم انسخ:
   - **Database URL** (يبدأ بـ `libsql://...`)
   - اضغط **Create Token** وانسخ **Auth Token**.

### 2. رفع المشروع إلى GitHub
1. افتح [github.com/new](https://github.com/new) وأنشئ مستودعاً جديداً (مثلاً `asma-home` — يمكنك جعله **Private**).
2. ارفع محتويات مجلد `asma-home-vercel` داخله (`api`، `lib`، `public`، `package.json`، `vercel.json`، `server.js`).

### 3. النشر على Vercel
1. افتح [vercel.com](https://vercel.com) وسجّل الدخول بحساب GitHub.
2. اضغط **Add New → Project** واختر مستودع `asma-home`.
3. قبل الضغط على Deploy، افتح قسم **Environment Variables** وأضف المتغيرات الثلاثة:
   - `TURSO_DATABASE_URL` = رابط قاعدة البيانات من Turso
   - `TURSO_AUTH_TOKEN` = التوكن من Turso
   - `JWT_SECRET` = أي نص سري عشوائي طويل (مثلاً `asma_home_secret_987654321_dz`)
4. اضغط **Deploy** وانتظر أقل من دقيقة.
5. افتح الرابط الذي يعطيك إياه Vercel وسجّل الدخول بـ **`Asma`** وكلمة السر **`20262027`**!

## 💻 التشغيل المحلي على الحاسوب (اختياري)
```cmd
npm install
npm start
```

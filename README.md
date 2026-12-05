# اسم‌نگار

ابزار استایل‌دادن به نام با ۸۸ نمونهٔ انگلیسی و فارسی. رابط سایت با HTML، CSS و JavaScript ساده ساخته شده و برای GitHub Pages آماده است.

## فایل‌ها

- index.html صفحهٔ اصلی
- style.css ظاهر واکنش‌گرا و دارک
- script.js تبدیل نام، فیلترها و ثبت کپی
- admin.html پنل ورود و گزارش‌ها
- admin.js اتصال پنل به Supabase Auth و Data API
- supabase-schema.sql جدول و سیاست‌های دسترسی Supabase
- vendor/lunicode.js چند تبدیل Unicode برگرفته از پروژهٔ MIT Lunicode.js

تبدیل‌های flip، mirror، bubbles، squares، roundsquares و bent از [Lunicode.js](https://github.com/combatwombat/Lunicode.js) آمده‌اند؛ مجوز و انتساب در vendor/Lunicode.LICENSE نگهداری شده است.

## راه‌اندازی Supabase

1. محتوای supabase-schema.sql را یک‌بار در SQL Editor پروژه اجرا کنید.
2. در Authentication، کاربر ادمین را با ایمیل mhmdsammtyy466@gmail.com ایجاد یا تأیید کنید و رمز را همان‌جا تنظیم کنید. سایت رمز را ذخیره نمی‌کند.
3. برای ورود به پنل، admin.html را باز کنید و نام کاربری mohammadsam و رمز همان کاربر Auth را وارد کنید.
4. لاگ نام و استایل فقط هنگام کپی ثبت می‌شود. سیاست RLS خواندن گزارش‌ها را به ایمیل ادمین محدود می‌کند.

## انتشار در GitHub Pages

در تنظیمات مخزن، از Settings → Pages، گزینهٔ Deploy from a branch را انتخاب کنید و شاخهٔ main با پوشهٔ /(root) را ذخیره کنید. پس از push فایل‌ها، GitHub Pages سایت را منتشر می‌کند.

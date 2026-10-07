# `xlsx` dependency note

> تحديث 2026-10-07: تم التبديل إلى `xlsx@0.18.5` من الـ registry
> (`npm i xlsx@0.18.5`) — لا URL dependencies بعد الآن. التوافق مؤكد
> (`book_new` / `json_to_sheet` / `writeFile` موجودة) والبناء والاختبارات خضراء.

## Residual risk (موثّق بصدق)

`npm audit` يبلّغ عن تحذيرين HIGH في حزمة `xlsx` **بلا إصلاح متاح**
(Prototype Pollution ‏GHSA-4r6h-8v6p-xvw6 و ReDoS ‏GHSA-5pgg-2g8v-p4x9) —
وهما ينطبقان على كل إصدارات الحزمة بما فيها `0.20.3` السابقة، أي أن
التبديل لم يزد الخطر. الأهم: **مسار الخطر غير قابل للوصول** — كل
استخداماتنا تصدير فقط من بيانات Supabase الخاصة بنا
(`aoa_to_sheet` + `book_new` + `writeFile`)، ولا يوجد أي `XLSX.read`
لملفات يرفعها المستخدم. إن أُضيفت مستقبلًا خاصية استيراد ملفات، يجب
تقييد حجم الملف والامتداد قبل الـ parse.

## Usage in the codebase (dynamic-only, never in the initial bundle)

- `src/pages/admin/inventory/hooks/useInventoryData.js`
- `src/pages/admin/orders/hooks/useOrdersData.js`
- `src/services/dashboardService.js`

All three use `await import('xlsx')` behind an export action. Only the
stable API surface is used (`utils.json_to_sheet`, `utils.book_new`,
`utils.book_append_sheet`, `writeFile`), which exists identically in
`0.18.5` and `0.20.3`.

## Registry-only alternative

If the project ever adopts a registry-only policy (no URL dependencies),
switch with:

```sh
npm i xlsx@0.18.5
```

No code changes are needed — the API surface above is compatible. Re-verify
the admin inventory/orders XLSX exports after switching.

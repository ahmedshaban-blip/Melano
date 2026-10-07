# تقرير تدقيق جودة الكود — Melano

**المشروع:** `D:/Melano/Melano` — متجر إلكتروني + لوحة تحكم (React 19 + Vite 8 + Supabase)
**التاريخ:** 2026-09-27
**النطاق:** 167 ملف JS/JSX · 38,847 سطر (شامل CSS) · 12,273 سطر CSS · 31 ملف اختبار
**المنهجية:** 5 وكلاء تدقيق متوازيين (مDimension واحد لكل وكيل) + تحقق مباشر بم余名ات وأدوات فعلية (build, vitest, eslint, 检测 التكرار, secret scan).

---

## النتائج الإجمالية

| البُعد | الدرجة | الوزن | المرجّح |
|---|---|---|---|
| قابلية الصيانة (Maintainability) | **4.6 / 10** | 20% | 0.92 |
| العمارة النظيفة (Clean Architecture) | **5.0 / 10** | 20% | 1.00 |
| جودة الكود (Code Quality) | **4.8 / 10** | 20% | 0.96 |
| الأمان (Security) | **5.0 / 10** | 25% | 1.25 |
| الأداء (Performance) | **5.5 / 10** | 15% | 0.83 |
| **المجموع المرجّح** | | | **4.96 / 10** |

بمتوسط متساوٍ: **4.98 / 10** — النتيجة稳定的 عند **~5.0**.

> **الحكم العام:** المشروع **يعمل ويُبني بنجاح**، وطبقة `services/` حقيقية، ولا يوجد XSS ولا أسرار مسرّبة. لكنه متوقّف في منتصف خطة إعادة هيكلة: **نصف الأدمن تم refactorه بشكل صحيح، ونصف المتجر لم يُلمس** — والنتيجة تكرار هائل وخدمات ميتة.，风险 الأساسي (RLS + إجماليات الطلبات) غير قابل للتحقق من المستودع وحده.

---

## 1) قابلية الصيانة — 4.6 / 10

**الدرجات الفرعية:** modularity 5 · readability 5 · documentation 5 · modifiability 4 · consistency 4

### ما تم بشكل صحيح
- الأدمن مقسّم بشكل ممتاز: `pages/admin/<feature>/{components,hooks}` لكل ميزة.
- `AGENTS.md` و`docs/PRD.md` و`dataBase Tabels/` توثيق تشغيلي حقيقي ونادر.

### المشاكل
| الملف | السطر | المشكلة | الأثر |
|---|---|---|---|
| `src/styles/utilities.css` | — | 7,387 سطر CSS في ملف واحد | لا يمكن صيانته أوivo-binary-search فيه |
| `src/styles/admin.css` | — | 3,056 سطر | نفس المشكلة |
| `src/pages/checkout/PaymentPage.jsx` | 1–1227 | 1,227 سطر مكوّن واحد | God component |
| `src/pages/storefront/OffersPage.jsx` | 1–787 | 787 سطر، نسخة منطقية من CollectionPage | ازدواج |
| `src/pages/storefront/OffersPage.jsx` | 17–33 | `ALL_CATEGORIES` / `CATEGORY_LABELS` منسوخة من `collection/constants.js` | مصدران للحقيقة |
| `src/pages/storefront/OffersPage.jsx` | 212 | `InfiniteScrollPagination` معرّف محليًا رغم وجود نسخة في `collection/components/` | ازدواج مطلق |
| `src/context/adminRealtimeContext.js` | 13 سطر | ملف شقيق للحالة لـ `AdminRealtimeContext.jsx` (284 سطر) | تصادم أسماء على نظام ملفات case-insensitive (Windows/macOS) |

### أثر التعديل المستقبلي
تغيير "حقل واحد في ملخص الطلب" يمسّ **3 ملفات على الأقل** (`orderFinancialsService.js` + `OrderTrackerModal.jsx` + `OrderDrawerModal.jsx` + `AdminOrderDetailsModal.jsx`) — وهذا النمط موجود فقط لأن `orderFinancialsService` كُتب أخيرًا، بينما منطق مشابه elsewhere تكرّر.

---

## 2) العمارة النظيفة — 5.0 / 10

**الدرجات الفرعية:** separation 6 · dependency_rules 7 · layering 4 · solid 3 · testability 4

### نتائج إيجابية مؤكدة
- ✅ **صفر import cycles** (تم الفحص بالكامل).
- ✅ اتجاه التبعيات صحيح: `pages → hooks → services → lib`.
- ✅ `src/services/` طبقة DAO حقيقية بـ 20 ملفًا.

### المشاكل
| الملف | السطر | المشكلة | الأثر |
|---|---|---|---|
| 13 ملف (منها `PaymentPage.jsx:6`، `AccountPage.jsx`، `AdminLayout.jsx`، `useOrdersData.js`) | — | **24 استدعاء `supabase.from()` مباشر خارج `services/`** | ان.layering Pat Parnassus |
| `src/pages/admin/inventory/hooks/useInventoryData.js` | 1–430 | 430 سطر: جلب + فلترة + ترحيل + تصدير XLSX | SRP + DIP |
| `src/pages/admin/dashboard/hooks/useAdminDashboardData.js` | 1–363 | 363 سطر متعدد المسؤوليات | SRP |
| `src/hooks/useAuthSession.js` | 1–~60 | مربوط مباشرة بـ `supabase` — غير قابل للحقن | DIP + testability |
| `src/context/AuthBarrierContext.jsx` | 6 | يستورد `router` من `app/routes.jsx` | اقتران عكسي |

**SOLID:** SRP مسحوب (3 god-hooks)، OCP مسحوب (12 موضع `status === 'delivered' | 'completed' | 'تم التوصيل'` متفرق)، ISP ضعيف (contexts بأ قيمة واحدة كبيرة).

---

## 3) جودة الكود — 4.8 / 10

**الدرجات الفرعية:** duplication 4.5 · dead_code 5.0 · smells 4.5 · style 6.0 · error_handling 4.5 · test_quality 4.0

### التكرار (تم قياسه آليًا: **1,060 بلوك 6 أسطر مكرر**)
| الزوج | بلوك مكرر |
|---|---|
| `AccountPage.jsx` ↔ `PaymentPage.jsx` | 252 |
| `OffersPage.jsx` ↔ `useCollectionData.js` | 215 |
| `OffersPage.jsx` ↔ `CollectionSidebar.jsx` | 146 |
| `OffersPage.jsx` ↔ `useCollectionFilters.js` | 144 |
| `HomePage.jsx` ↔ `useCollectionData.js` | 133 |
| `InventoryData` ↔ `useOrdersData.js` | 56 |
| `LoginPage.jsx` ↔ `SignUpPage.jsx` | 78 |
| `PrivacyPolicyPage.jsx` ↔ `TermsPage.jsx` | 66 |

`OffersFilters` (OffersPage:106–210) = **84 سطر متطابق من 105** مع `CollectionSidebar.jsx`. و`OffersPage.jsx` **لا يستورد أي ملف من `collection/`** — إعادة تنفيذ كاملة.

### الكود الميت (مؤكد بـ grep)
| الملف/الرمز | الدليل |
|---|---|
| `src/services/activityLogService.js` (118 سطر) | **صفر مستورد** — غير موجود في `dist/` (tree-shaken) |
| `fetchWalletNumber` / `fetchInstaPayAddress` / `fetchInstaPayPhone` / `fetchFreeShippingActive` / `fetchFreeShippingThreshold` | معرّفة فقط، صفر استدعاء |
| `dashboardProductRows`, `dashboardService→trendSummary` | صفر استدعاء |
| `src/components/checkout/OrderSummary.jsx` (25 سطر) | ميت وظيفيًا (شوف #4) |
| ملف `5).length` في جذر المشروع | ملف فارغ (0 بايت) — بقايا أمر shell |
| `rankProductSearchResults`, `getSettingValue` | استخدام داخلي فقط (ليست dead) |

### أخطاء
- **صفر ErrorBoundary** في المشروع كله (`getDerivedStateFromError` غير موجود) — أي خطأ في render يسقط التطبيق بالكامل.
- **26 خطأ ESLint** أخطاء: 11 `no-undef` (`process` غير معرّف في `src/test/setup.js` و`scripts/generate-sitemap.js`)، 5 `react-hooks/set-state-in-effect`، `no-useless-assignment` في `authRedirect.js:15`، `no-unused-vars` في `useInventoryData.test.jsx:4`.

### جودة الاختبارات
- 119/119 تنجح في 24 ملف، لكن **7 worker-start timeouts** → الاختبارات غير مستقرة.
- **31 ملف اختبار مقابل 167 ملف مصدر**؛ صفر اختبار لـ `PaymentPage.jsx` (1,227 سطر) و`dashboardService.js` (651).
- e2e: **ملف واحد فقط** (30 سطر).

---

## 4) الأمان — 5.0 / 10

**الدرجات الفرعية:** authentication 7 · authorization 3 · secrets 9 · input_validation 8 · data_integrity 2 · file_upload 6

### ✅ نظيف تمامًا
- **لا أسرار مسرّبة**: `.env.example:2` يحوي قيمة مبتورة فقط. لا `service_role`، لا JWT.
- **لا XSS**: صفر `dangerouslySetInnerHTML` / `innerHTML` / `eval` / `new Function` / `document.write`.
- **المصادقة سليمة**: `app_metadata.role` (غير قابل للتعديل من العميل) — `authService.js:49`.
- **رفع الملفات**: `accept="image/png,image/jpeg,image/webp"` مُقيّد.
- **xlsx**: مستورد بـ dynamic `import()` في 3 مواقع فقط (لا يُحمّل في الحزمة الأولية).

### 🔴 المشاكل الحرجة
| الملف | السطر | المشكلة | الاستغلال |
|---|---|---|---|
| `PaymentPage.jsx` | 511, 541 | `total` محسوب في المتصفح ثم يُرسل كـ `totalAmount` | **حقيقي** |
| `orderService.js` | 130–174 | `insert({ total_amount: clientTotal })` + `order_items.unit_price` من العميل | **حقيقي** — عميل يستطيع طلب منتج بـ 1 جنيها |
| `AdminRoute.jsx` | 20 | `isAdminUser(user)` — حارس React فقط | **يحتاج تحقق من الخادم** |
| `AGENTS.md` | 8 | يصف `AdminRoute.jsx` كـ "admin-only boundary" | **مضلّل** — ليس حدًا أمنيًا |
| `docs/PRD.md` | 437 | يدّعي "server-side RLS policies" | **غير مثبت** — لا يوجد أي ملف `.sql` في المشروع |

### وضع RLS — الخلاصة
**لا يمكن التحقق منه من المستودع.** الدليل certain هو **الغياب**: `find . -name '*.sql'` → **صفر نتائج**. فقط `dataBase Tabels/search_events.md:24-35` يوثّق SQL حقيقي. 7 جداول أخرى (`orders`, `order_items`, `cart`, `customers`, `products`, `settings`, `wishlist_items`) **موثّقة كـ schema فقط**.

> **إذا كانت RLS مُعطّلة في أي جدول**، فأي زائر possessing المفتاح العام (وهو public بـ design) يستطيع قراءة كل الطلبات والعملاء وتعديل المخزون. **يلزم التحقق من Supabase Dashboard فوراً.**

---

## 5) الأداء — 5.5 / 10

**الدرجات الفرعية:** algorithmic 5 · bundle 7 · data_fetching 4 · rendering 4 · memory 7 · realtime 6

### ✅ جيد
- **Code splitting ممتاز**: كل route lazy (24 chunk منفصل) — تحققت من `dist/`.
- `xlsx` (493 kB) معزول في chunk منفصل ويُحمّل عند الطلب.
- **تنظيف السجلات سليم**: `supabase.removeChannel` في `AdminRealtimeContext.jsx:260`, `useAdminDashboardData.js:146`, `useSearchInsightsData.js:74`. `addEventListener` 12 مقابل `removeEventListener` 13 — لا تسريب.
- إشارات `xlsx` ديناميكية — لم تُحمّل في المسار الأساسي.

### 🔴 المشاكل
| الملف | السطر | المشكلة | الأثر |
|---|---|---|---|
| خدمات البيانات | — | `select('*')` كامل الجدول في قوائم الأدمن | نقل بيانات زائد |
| `PaymentPage.jsx` | 1227 | مكوّن ضخم بلا تقسيم | إعادة render مكلفة |
| `src/styles/utilities.css` → `dist/assets/index-*.css` | — | **142 kB CSS غير مضغوط** في ملف واحد | حجب العرض |
| `AdminDashboardPage` | — | chunk بحجم 95.91 kB | تحميل أوّل ثقيل |

---

## أهم 5 مشاكل — مرتّبة حسب الأولوية

### 🔴 #1 — إجماليات الطلبات يتحكم فيها العميل (Critical)
- **الموقع:** `PaymentPage.jsx:511,541` → `orderService.js:141`
- **الشرح:** `const total = subtotal + shippingFee + ...` يُحسب في المتصفح، ثم يُرسل verbatim كـ `total_amount`.
- **الاستغلال:** عميل يعدّل الطلب في DevTools → طلب بـ 1 جنيها بدل 1,580.
- **الإصلاح:** دالة PostgreSQL (RPC) أو trigger يعيد حساب الإجمالي من `order_items` عند كل insert — ولا يُقبل أي إجمالي من العميل.

### 🔴 #2 — التفويض غير مثبت على الخادم (Critical)
- **الموقع:** `AdminRoute.jsx:20` + غياب أي `.sql`
- **الشرح:** الحارس الوحيد في المستودع هو `if (!isAdminUser(user)) return <Navigate/>` — هذا تلميح UI وليس حدًا أمنيًا.
- **الخطر:** لو RLS مُعطّلة على `orders`/`customers`/`products`، أي زائر يقرأ ويكتب.
- **الإصلاح:** (أ) تحقّق فورًا من Supabase Dashboard، (ب) commit ملفات SQL لكل جدول في `supabase/migrations/`، (в) صحّح `AGENTS.md:8` و`PRD.md:437`.

### 🟠 #3 — OffersPage نسخة مكرّرة من CollectionPage (High)
- **الموقع:** `OffersPage.jsx:17-33, 106-210, 212` — **صفر استيراد من `collection/`**
- **الشرح:** 84 سطر متطابق مع `CollectionSidebar.jsx` + نسخة محلية من `InfiniteScrollPagination` + نسخة من الثوابت.
- **الإصلاح:** استخرج `CollectionView` مشترك يستهلك `useCollectionData` + `useCollectionFilters`، ويمرّره `CollectionPage` و`OffersPage`. **يحذف ~450 سطر مكرر.**

### 🟠 #4 — بيانات وهمية تُعرض في الإنتاج (High — أخطاء)
- **الموقع:** `OrderSummary.jsx:1-2` → `CheckoutLayout.jsx:15`
- **الشرح:** صفحة `/checkout/shipping` تعرض "ملخص الطلب" من `data/orders.js` — منتجان ثابتان وأسعار ثابتة، بينما `ShippingPage.jsx:15-19` حقولها **غير محكومة ولا ترسل شيئًا**.
- **الأثر:** عميل يرى طلبًا وهميًا ويضغط "متابعة للدفع" ولا يحدث شيء.
- **الإصلاح:** احذف `OrderSummary.jsx` واستخدم `CartContext` الحقيقي، أو اجعل النموذج controlled ومرتبطًا بالطلب.

### 🟡 #5 — كود ميت + لا ErrorBoundary + lint مكسور (Medium)
- **الموقع:** `activityLogService.js` (118 سطر، صفر مستورد) · `5).length` · 26 خطأ ESLint
- **الإصلاح:** احذف الملفات الميتة، أضف `ErrorBoundary` عند `createRoot`، وأضف `languageOptions.globals` للـ Node في `eslint.config.js`.

---

##DecoderTechnical Debt في просто

| البند | التفصيل |
|---|---|
| اختبارات غير مستقرة | 7 worker timeouts (تأكد من `pool` / `maxWorkers` في `vite.config.js`) |
| 5 × `set-state-in-effect` | `QuickDiscountModal.jsx:20`, `useOrdersData.js:129`, … — راجع نمط "propagate from props" |
| توحيد statuses | 12 موضع يقارن `delivered/completed/تم التوصيل` — استخرج `ORDER_STATUS` map |
| تغطية اختبار | صفر اختبار لـ `PaymentPage.jsx` و`dashboardService.js` (الأعلى تعقيدًا) |

### ما تم التحقق منه فعليًا

- ✅ `npm run build` نجح (31.43s) مع code splitting
- ✅ `npx eslint .` → 26 خطأ (تم عدّها حسب القاعدة)
- ✅ `npx vitest run` → **2 فشل من 157** (انظر التصحيح أدناه)
- ✅ كاشف تكرار مخصص (Python) → 1,060 بلوك مكرر
- ✅ secret scan على كامل المشروع (عدا node_modules/dist)
- ❌ **لم يتم** الوصول إلى Supabase Dashboard — الوضع RLS يبقى غير مؤكد

---

## ⚠️ تصحيحات على النسخة الأولى من هذا التقرير

**خطأ 1 — حالة الاختبارات.** النسخة الأولى ذكرت "119/119 تنجح". هذا الرقم جاء من **تشغيل جزئي** قطع بعد 24 ملفًا. التشغيل الكامل يعطي **157 اختبارًا: 155 ناجح و2 فاشل**، و`npm test` **أحمر**.

الفشل في `src/pages/admin/AdminDashboardPage.test.jsx` — سببان:
- `useLocation() may be used only in the context of a <Router> component` → الملف لا يغلّف `render` بـ `MemoryRouter` بينما الـ30 ملفًا آخر يفعلون ذلك
- هذا يعني أن **"الاختبارات تنجح" ليست إشارة جودة صالحة** في هذا المستودع

**خطأ 2 — `subscribeToAvailabilityRequests` ليس غير مستخدم.** تقرير أحد الوكلاء ادّعى أن realtime للطلبات غير موصول بسبب استيراد غير مستخدم. **تحققت: `useSearchInsightsData.js:73` يستدعيه فعلاً.** الاستيراد غير المستخدم الوحيد هو `fetchNewAvailabilityRequestCount` (سطر 6، بلا استدعاء) — وهذه مشكلة حقيقية لكنها أخطر.

**خطأ 3 — `adminRealtimeContext.js` ليس ميتًا.** تقرير أحد الوكلاء جزم بوفاته ثم صحّح نفسه. **تحققت: حي ومحمّل** — هو تعريف الـ context، ويستورده `AdminRealtimeContext.jsx:4` و`AdminDashboardPage.jsx:4`. المشكلة تصادم أسماء على نظام case-insensitive، لا موت. **لا تحذفه — أعِد تسميته.**

---

## اكتشافات جديدة من التقرير المُعمّق (مؤكَّدة)

| # | الاكتشاف | الموقع | الخطورة |
|---|---|---|---|
| 1 | **`create_admin_user` RPC يُستدعى من المتصفح** | `customerService.js:176` | 🔴 حرجة — تصعيد صلاحيات ذاتي إن لم يكن الدالة تتحقق داخليًا |
| 2 | **سجلّ أنشطة الأدمن في `localStorage` قابل للتزوير** | `activityLogService.js:4` | 🔴 عالية — سجل تدقيق غير موثوق |
| 3 | **توزيع حالات الطلب في التحليلات خاطئ دائمًا** | `analyticsService.js:214,230` | 🟠 عالية — يحسب `completed` بينما `orderService.js:4-10` يُصدر `delivered`. الطلبات المسلَّمة تُحتسب `new` |
| 4 | **لا `AbortController` في المشروع** (0 نتائج) | كل src/ | 🟠 متوسطة — طلبات جارية تستمر بعد إزالة المكوّن |
| 5 | **تسريب مؤقتات** | `useSearchInsightsData.js:36,39,111` · `useProductForm.js:210` · `PWAInstallBanner.jsx:199` | 🟠 متوسطة — setState بعد إزالة المكوّن |
| 6 | **`CartContext` قيمة 19 مفتاحًا بلا `useMemo`** | `CartContext.jsx:227-246` | 🟠 متوسطة — إعادة رسم كل المستهلكين عند أي تغيير |
| 7 | **0 استخدام لـ `React.memo`** | src/ كله | 🟡 منخفضة — مُعوَّض جزئيًا بـ React Compiler |
| 8 | **لا ترويسات أمان في `vercel.json`** | `vercel.json:1-8` | 🟡 منخفضة — لا CSP ولا X-Frame-Options |
| 9 | **226 kB ملف صوتي `preload='auto'`** | `AdminRealtimeContext.jsx:138` | 🟡 منخفضة — يُحمّل مع كل فتح للأدمن |
| 10 | **`react-router-dom` 7.18.0 تنبيه CVSS عالٍ** | package.json | ⚪ غير قابل للاستغلال (CSRF في وضع RSC، والتطبيق SPA بحت) |
| 11 | **اختبار tautological** | `analyticsService.test.js:53` | 🟡 منخفضة — الفلترة تتم قبل الكود تحت الاختبار، فالن_assert يثبت الـ mock |
| 12 | **`OrderDetailsModal` معرّف وغير مستخدم** | `AccountPage.jsx:817-895` (79 سطر) | ⚪ ميت مؤكد |

---

## تحديث Phase 3 — Types & Tooling (2026-10-07): RPC `place_storefront_order` أصبح آمنًا

القسم #1 (الأخطر) في هذا التقرير — "إجماليات الطلبات يتحكم فيها العميل" (`PaymentPage.jsx:511,541` → `orderService.js:141`) — **تم إغلاقه**:

- `supabase/migrations/20260927150100_place_storefront_order_secure_rpc.sql`: دالة `public.place_storefront_order` بـ `SECURITY DEFINER` تعيد حساب كل الأسعار من جدول `products` (فقط `status = 'نشط'`) والرسوم من جدول `settings` (`shipping_fee` / `cod_fee` / `free_shipping_threshold` / `free_shipping_active`)، وترفض `CUSTOMER_MISMATCH` و`INVALID_PAYMENT_METHOD` و`EMPTY_ORDER` و`INVALID_ITEM` و`PRODUCT_UNAVAILABLE`. تم اختبارها بـ smoke test داخل `BEGIN/ROLLBACK` على الإنتاج (هجوم `unit_price=1` تم حظره، والخادم فرض السعر الحقيقي).
- `supabase/migrations/20260927150000_fix_payment_method_and_secure_storefront_orders.sql`: إصلاحات مرافقة لعمود الدفع وتأمين الطلبات.
- `src/services/orderService.js → createStorefrontOrder`: العميل يرسل فقط `product_id + quantity` عبر `supabase.rpc('place_storefront_order', …)` — لا `total_amount` ولا `unit_price` من المتصفح إطلاقًا.
- التنفيذ ممنوح لدور `authenticated` فقط (`revoke … from public, anon`)، و`search_path = public` مثبّت ضد hijacking.

البنود المتبقية من التقرير التي لم تُغلق بعد: إثبات RLS لكل جدول عبر ملفات `.sql` ملتزم بها (البند #2)، توحيد `OffersPage`/`CollectionPage` (البند #3)، ملخص الطلب الوهمي في `/checkout/shipping` (البند #4).


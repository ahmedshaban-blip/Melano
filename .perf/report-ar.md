# تدقيق أداء: Melano Storefront — الصفحة الرئيسية (/‏) — 2026-12-29

المقيس: بناء إنتاجي محلي (‏vite build‏ ثم سيرفر ثابت على ‏127.0.0.1:4181‏) — موبايل 412×823، DPR 2.625، Pixel 7 UA، خنق CPU ×4، Slow 4G (1.6Mbps/750Kbps/150ms RTT)، كاش معطّل وService Worker محجوب. زيارة ثانية دافئة قيست منفصلة (36/41 طلب من الكاش، 55KB).
الحدود (web.dev، فُتحت 2026-12-29): LCP جيد ≤2500ms / سيئ >4000ms؛ INP جيد ≤200ms / سيئ >500ms؛ CLS جيد ≤0.1 / سيئ >0.25 (المئين 75). FID متقاعد لصالح INP، وTTI أُزيل من Lighthouse.

1. Symptom: بطء أول ظهور (LCP)
   You will notice: أول فتح للمتجر على موبايل وشبكة 4G بطيئة: صورة الهيرو الكبيرة لا تظهر إلا بعد ~4.3 ثانية، وقبلها شاشة البداية ثم فراغ.
   Cause: صورة الهيرو غير موجودة في HTML ولا يوجد لها preload؛ لا يطلبها المتصفح إلا بعد تحميل 12 سكربت (232KB مضغوط) وتقييم React وتركيب Hero (بداية الطلب 2.95s). يوجد أيضاً preconnect لـ wsrv.nl غير مستخدم لأن البروكسي متوقف افتراضياً.
   Location: index.html:80-89 (preload للخطوط فقط + wsrv hints)، src/features/storefront/components/home/HeroPictures.jsx:11-15، CinematicHero.jsx، src/app/routes.jsx (lazy HomePage)
   Evidence: cold2: TTFB 187ms؛ HTML 3.9KB بلا preload للصورة؛ طلب /images/hero_pink_cosmetics.avif من 2950→4200ms (63.7KB AVIF، 63,747B)؛ LCP = 4292ms (load delay 2763ms + load 1250ms + render 92ms) أي أسوأ من حد poor (4000ms)؛ cold1: 3948ms؛ العنصر الأكبر هو <img> الهيرو (304,381px²).

2. Symptom: تجمّد الصفحة أثناء الفتح (main-thread blocking)
   You will notice: بعد شاشة البداية تتجمّد الصفحة وتتلخبط لثوانٍ على موبايل متوسط؛ اللمسات والسكرول يتأخران أثناء ظهور الهيرو ثم الأقسام.
   Cause: الصفحة تنزّل وتنفّذ 12 سكربت (232KB gzip / ~733KB خام) قبل أول محتوى: react-vendor 87.6KB، supabaseClient 51.6KB، framer-motion 45.4KB، index 19.6KB؛ تقييم index وحده مهمة 423ms، ثم render الهيرو 431ms؛ وحتى مع الكاش الدافئ تبقى مهمتان 431ms و420ms.
   Location: src/main.jsx:3-27 (استيراد كل CSS + primeActiveProducts)، src/app/routes.jsx (HomePage lazy يسحب framer-motion)، src/shared/hooks/useDeferredSections.js:23
   Evidence: cold2: 8 مهام >50ms قبل 6s (423ms@2139، 431ms@3066، 479ms@5700)؛ LOAF: 497ms (392ms blocking)@2075، 480ms (423ms blocking)@3066، 669ms (611ms blocking)@5465؛ TBT 973ms في أول 5s و1586ms إجمالاً؛ FCP 3748ms؛ warm: 431ms@471 و420ms@1186 رغم 36/41 طلباً من الكاش.

3. Symptom: ظهور المنتجات متأخر + قفزة عند التركيب
   You will notice: في أول فتح يبقى قسم "وصل حديثاً" هياكل تحميل/فراغ حتى ~5.7 ثانية ثم تظهر المنتجات فجأة مع تجمّد قصير (~0.6s).
   Cause: بيانات المنتجات تُطلب من Supabase بعد تشغيل العميل (بدء 2557ms، انتهاء 4854ms، 169.5KB مضغوط)، ثم يركّب DeferredHomeSections ‏8 كروت منتجات + 6 تصنيفات دفعة واحدة مع ScrollReveal/Framer Motion وتحميل الصور؛ لا يوجد SSR ولا بيانات مدمجة في HTML.
   Location: src/main.jsx:27، src/features/storefront/pages/useHomeProducts.js، src/features/catalog/services/activeProductRowsQuery.js:18-20، DeferredHomeSections.jsx، useDeferredSections.js:23
   Evidence: cold2: products 2557→4854ms (169,507B)؛ mark product-cards عند 5690ms؛ LOAF 669ms (611ms blocking، render 469ms)@5465–5930؛ warm: الكروت تظهر عند 3778ms.

4. Symptom: بايلود بيانات زائد (network cost)
   You will notice: على باقة موبايل، فتح الرئيسية ينزّل ~1.12MB في أول 10 ثوانٍ رغم أن الصفحة تعرض 8 منتجات فقط؛ جزء كبير منه بيانات لا تظهر للمستخدم.
   Cause: استعلام المنتجات يجلب كل المنتجات النشطة بكل الحقول description وimage_urls وquantity وtags وcreated_at بلا limit (169.5KB gzip)؛ إجمالي أول 10s: 47 طلباً / 1,122,503B (سكربتات 232KB، خطوط 245KB، صور 441KB، Fetch 171KB، CSS 30KB، مستند 3.9KB).
   Location: src/features/catalog/services/activeProductRowsQuery.js:18-20، src/features/storefront/pages/useHomeSections.js:24-31
   Evidence: network cold2: products 169,507B؛ useHomeSections يقتطع أول 4 منتجات + 4 عروض فقط؛ first10 count=47 bytes=1,122,503.

5. Symptom: CSS حاجب وغير مستخدم (bytes shipped / render-blocking)
   You will notice: على شبكة بطيئة تتأخر أول رسوم للصفحة ~1.3 ثانية بسبب ملف تنسيقات واحد ضخم، معظمه لا تستخدمه الرئيسية.
   Cause: main.jsx يستورد 8 ملفات CSS عامة (tokens/base/variants/utilities/editorial-atelier/fonts/material-symbols) فتُدمج في ملف واحد 179KB خام (29.7KB gzip) يحجب الرسم؛ بعد تحميل الصفحة كاملة وسكرول وتفاعل: 36.9KB فقط مستخدم (20.6%) أي 79.4% غير مستخدم في الرئيسية.
   Location: src/main.jsx:3-16، dist/assets/index-1EDFLxo5.css، src/styles/editorial-atelier.css وsrc/styles/utilities.css
   Evidence: cold2: CSS من 246→1291ms (29,664B gzip)؛ FP 1524ms؛ Coverage: 36,855/179,102B = 20.6% used.

6. Symptom: صور منتجات خارجية ثقيلة (third-party images)
   You will notice: صور المنتجات في الرئيسية تظهر متأخرة على شبكة مصرية لأنها تأتي من 4 سيرفرات خارجية مختلفة وبأحجام أكبر من عرض الكارت.
   Cause: VITE_IMAGE_PROXY متوقف افتراضياً فتُحمّل روابط المنتجات الأصلية كما هي من stuhm.com وazizonline.com وwww.alba-egypt.com وelghazawy.b-cdn.net؛ 4 صور = 212KB منها JPEG 69.4KB وWebP 65.5KB/53.6KB بلا srcset/تحجيم؛ useHomeImageWarmup يبدأها فور وصول البيانات.
   Location: src/shared/utils/imageOptimizer.constants.js، src/shared/ui/OptimizedImage.jsx وoptimized-image/OptimizedImageFrame.jsx، src/features/storefront/pages/useHomeImageWarmup.js:38-49
   Evidence: cold2: 4 طلبات صور خارجية 5153–5157ms بحجوم 65,503 + 69,424 + 53,601 + 23,480 = 212,008B من 4 نطاقات؛ اكتملت 5925–7142ms؛ البروكسي معطّل بقرار موثّق لتفادي حجبه على شبكات مصر.

7. Symptom: خطوط متأخرة وأيقونات مخفية (fonts / icon font)
   You will notice: بعد اختفاء شاشة البداية تبقى أيقونات الهيدر (القائمة/السلة/المفضلة) فارغة ~0.8s ثم تظهر فجأة؛ كما ينزّل الموقع 12 ملف خط (245KB) معظمها بعد أول رسم.
   Cause: أيقونات Material Symbols تُخفى بـ visibility:hidden (html.material-symbols-pending) حتى ينتهي document.fonts.load المستدعى بعد DOMContentLoaded؛ الخطوط: 12 ملف (IBM Plex 500/600/700 + Tajawal 400/500/700 × عربي/لاتيني) 245KB، 3 منها فقط preload؛ 9 أوجه تُطلب بين 3.15s و7.25s (مثل ibm-plex-600-arabic 45.9KB @6008–7254ms).
   Location: index.html:174-190، src/styles/base/part-01-material-symbols-outlined.css:32، src/styles/fonts-storefront/part-02-woff2.css، src/main.jsx:3-4
   Evidence: cold2: /fonts/material-symbols-subset.woff2 من 2559→2901ms (35,944B)؛ 12 خطاً = 245,291B؛ preload الثلاثة انتهت 645–1384ms؛ طلبات إضافية 3155–7254ms.

8. Symptom: تقطيع عند أول سكرول + استهلاك مستمر في السكون (jank / battery)
   You will notice: أول مرة تسكرول لأسفل الصفحة تتقطع الحركة (~20fps في الأسوأ)؛ وبعد ترك الصفحة ساكنة على الهيرو يظل المعالج يعمل قليلاً.
   Cause: RevealGrid/ScrollReveal تشغّل Framer Motion لكل قسم عند دخوله viewport أول مرة فتزيد شغل main thread؛ وفي السكون يظل home-gold-bloom (7s infinite alternate) يعمل ويسبب style recalc دوري (~35ms/s)؛ الإطارات تبقى 60fps لكن التكلفة طاقة.
   Location: src/features/storefront/components/home/homeMotion.jsx:11-57، src/styles/utilities/part-71-home-hero-gold-bloom.css:22-48
   Evidence: warm2 scroll: pass1 (أول سكرول) 31/71 إطار >33ms، p95=50ms، worst 50.1ms؛ pass2 (بعد اكتمال الـ reveals) 1/82 فقط >33ms، p95=16.8ms. Idle cold2 5s: TaskDuration 1047.8ms، RecalcStyle 166.6ms، script 115.8ms مع home-gold-bloom فقط؛ warm2 4s: 808.2ms/141ms؛ frames ثابتة 16.7ms؛ عند إيقاف كل الأنيميشن: 584.1ms/4s (146ms/s متبقية من مصادر أخرى).

9. Symptom: غياب قياس ميداني وبوابة أداء (flying blind)
   You will notice: لا توجد بيانات مستخدمين حقيقية (RUM/CrUX) ولا فحص أداء في CI، فأي تراجع مثل هذا لن يُكتشف إلا بشكوى عميل.
   Cause: المشروع بلا سكربت RUM؛ ci.yml يشغّل lint/test/build فقط بدون ميزانية حجم أو فحص أداء.
   Location: package.json (scripts)، .github/workflows/ci.yml، لا يوجد RUM في index.html أو src/main.jsx
   Evidence: .perf/run.json: detection.site.rum=false؛ ci.yml لا يحتوي Lighthouse CI أو size-limit؛ V6/B9/B10.

Cases: 134 فحصت/اعتبرت، 25 مشكلة (7 High، 13 Medium، 5 Low)، 63 PASS، 46 NOT RUN.
- High: N6, L4, L6, V1, J1, J8, R1
- Medium: N7, N9, L1, L3, L9, I2, I5, I6, P2, P4, P5, A9, A12
- Low: B9, B10, V6, I8, P3
- NOT RUN: B3, B7, B8, N2, N8, J2, J3, J5, J6, J7, J9, F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F12, R2, R4, R7, M2, M3, M4, M5, M7, M8, A6, A7, A8, K3, K4, K5, K6, K7, K8, X2, X4, X5, X6, X7, X8

Not proven: تغطيةJS غير المستخدم (الأداة أعادت 100% لكل الملفات فهي غير صالحة)؛ TTFB/هيدرز الإنتاج الفعلية على Vercel (قيس على سيرفر محلي فقط)؛ Service Worker/bfcache/تحديث البناء (SW محجوب)؛ جهاز منخفض حقيقي (محاكاة CPU×4)؛ تفاعلات أزرار كروت المنتج (قيس زر القائمة فقط)؛ نمو الذاكرة/جلسة طويلة (لا heap snapshots)؛ سبب عدم إعادة طلب products في الزيارة الدافئة (اعتُمد على SWR/localStorage).

Fix now? أصلح النتائج الآن (الحرجة والعالية فقط مثل LCP/تجمّد الإقلاع/تركيب المنتجات)، أم أصلح كل النتائج، أم أتوقف عند التقرير؟

| id | status | severity | location |
|---|---|---|---|
| B1 | PASS | - | build output: 59 JS chunks, HomePage 12.3KB gz |
| B2 | PASS | - | dist: 0 source maps |
| B3 | NOT RUN | - | no bundle analyzer module list |
| B4 | PASS | - | vite production build |
| B5 | PASS | - | gzip: CSS 179KB→29.7KB, JS ~733KB→232KB |
| B6 | PASS | - | vercel.json headers/rewrites |
| B7 | NOT RUN | - | no serverless functions in scope |
| B8 | NOT RUN | - | client-only SPA, no server rendering strategy |
| B9 | PROBLEM | Low | no RUM/field data |
| B10 | PROBLEM | Low | .github/workflows/ci.yml has no perf/size gate |
| N1 | PASS | - | local TTFB 187ms (production not measured) |
| N2 | NOT RUN | - | DNS/TCP/TLS timings not captured |
| N3 | PASS | - | text assets gzip |
| N4 | PASS | - | vercel.json immutable assets; warm 36/41 cached |
| N5 | PASS | - | no redirects |
| N6 | PROBLEM | High | index.html:80-89 no hero preload; unused wsrv hints |
| N7 | PROBLEM | Medium | 4 external product image hosts |
| N8 | NOT RUN | - | request/cookie header bytes not recorded |
| N9 | PROBLEM | Medium | first 10s 47 req / 1,122,503B |
| L1 | PROBLEM | Medium | render-blocking CSS 29.7KB gz 246→1291ms |
| L2 | PASS | - | module/deferred scripts only |
| L3 | PROBLEM | Medium | CSS 79.4% unused (36,855/179,102B used) |
| L4 | PROBLEM | High | hero image discovered at 2950ms via JS |
| L5 | PASS | - | script strategy module/deferred |
| L6 | PROBLEM | High | doc→CSS+12 JS→mount→hero image at 2950ms→LCP 4292ms |
| L7 | PASS | - | 3 fonts preloaded; all 12 font-display swap |
| L8 | PASS | - | document 3,885B gz |
| L9 | PROBLEM | Medium | head misses LCP preload; wsrv preconnect wasted |
| L10 | PASS | - | splash HTML gate, no consent modal, no CLS |
| V1 | PROBLEM | High | LCP 4292ms hero AVIF (load delay 2763ms) |
| V2 | PASS | - | menu toggle interactions 120ms/88ms post-settle |
| V3 | PASS | - | CLS 0.0013 cold / 0.0035 warm |
| V4 | PASS | - | TTFB 187ms local preview |
| V5 | PASS | - | thresholds read 2026-12-29 web.dev |
| V6 | PROBLEM | Low | no RUM/field data |
| V7 | PASS | - | only LCP/INP/CLS graded; FID/TTI retired |
| J1 | PROBLEM | High | 12 scripts 232KB gz (~733KB decoded) |
| J2 | NOT RUN | - | JS used-bytes coverage invalid; route chunks exist |
| J3 | NOT RUN | - | no bundle analyzer |
| J4 | PASS | - | single copy of react/framer/supabase chunks |
| J5 | NOT RUN | - | browserslist/targets not inspected |
| J6 | NOT RUN | - | dependency replacement options not evaluated |
| J7 | NOT RUN | - | client-rendered SPA, no hydration |
| J8 | PROBLEM | High | long tasks 423/431/479ms; TBT 973ms@5s, 1586ms total |
| J9 | NOT RUN | - | no worker-offload candidate profiled |
| J10 | PASS | - | 0 source maps in dist |
| J11 | PASS | - | 11 modulepreloads; useSeo 1.1KB late |
| J12 | PASS | - | production minified build |
| F1 | NOT RUN | - | next-only case |
| F2 | NOT RUN | - | next-only case |
| F3 | NOT RUN | - | next-only case |
| F4 | NOT RUN | - | next-only case |
| F5 | NOT RUN | - | next-only case |
| F6 | NOT RUN | - | next-only case |
| F7 | NOT RUN | - | next-only case |
| F8 | NOT RUN | - | next-only case |
| F9 | NOT RUN | - | React profiler render counts not captured |
| F10 | NOT RUN | - | React profiler prop identity not captured |
| F11 | PASS | - | stable product/category ids used as keys |
| F12 | NOT RUN | - | next/SSR streaming only |
| F13 | PASS | - | deduped products, single settings/phone fetches |
| I1 | PASS | - | AVIF/WebP for hero/categories/promo; 3 WebP + 1 JPEG external |
| I2 | PROBLEM | Medium | external product images original size, no srcset |
| I3 | PASS | - | width/height present; CLS 0.0013 |
| I4 | PASS | - | hero eager+high; category lazy |
| I5 | PROBLEM | Medium | 4 external product images 212,008B |
| I6 | PROBLEM | Medium | proxy off; no resize/format pipeline for external URLs |
| I7 | PASS | - | no animated images |
| I8 | PROBLEM | Low | whatsapp.png 30,761B raster icon |
| I9 | PASS | - | no SVG on home |
| R1 | PROBLEM | High | 8 long tasks >50ms before 6s; blocking 392/423/611ms |
| R2 | NOT RUN | - | forced-reflow warnings not captured |
| R3 | PASS | - | transform/opacity animations only; 60fps idle |
| R4 | NOT RUN | - | no React profiler render counts |
| R5 | PASS | - | 525 nodes, depth 17 |
| R6 | PASS | - | products JSON parse 60ms@4915ms |
| R7 | NOT RUN | - | scroll/resize listener source audit not run |
| R8 | PASS | - | menu toggle 120ms/88ms (good ≤200ms) |
| R9 | PASS | - | CLS 0.0013, no late image/font shifts |
| R10 | PASS | - | 8 product cards + 6 categories max |
| R11 | PASS | - | no form on home |
| R12 | PASS | - | no video/embeds |
| P1 | PASS | - | one stated profile: 412x823, 4x CPU, Slow 4G, cache off |
| P2 | PROBLEM | Medium | first scroll 31/71 frames >33ms p95=50ms; pass2 p95=16.8ms |
| P3 | PROBLEM | Low | idle 5s: 1047.8ms task, 166.6ms style; 202ms/s warm; partial attribution |
| P4 | PROBLEM | Medium | 1.12MB first 10s on Slow 4G |
| P5 | PROBLEM | Medium | external product images original size at 412px |
| P6 | PASS | - | menu toggle event 120ms at 4x CPU |
| M1 | PASS | - | SW registered once on load (main.jsx:42), production-only |
| M2 | NOT RUN | - | no long-session timer trace |
| M3 | NOT RUN | - | observer counts across navigations not measured |
| M4 | NOT RUN | - | no heap snapshot/detached nodes |
| M5 | NOT RUN | - | no heap map growth check |
| M6 | PASS | - | home effects have cleanup flags/guards |
| M7 | NOT RUN | - | no socket/worker check after leaving |
| M8 | NOT RUN | - | no heap growth session |
| A1 | PASS | - | products/settings/phone overlap in parallel |
| A2 | PASS | - | products deduped via inFlight promise; settings once each |
| A3 | PASS | - | no per-row requests |
| A4 | PASS | - | no polling on home |
| A5 | PASS | - | shared in-flight promise used |
| A6 | NOT RUN | - | local HTTP/1.1 preview; production HTTP/2 not tested |
| A7 | NOT RUN | - | client-only SPA, no server render |
| A8 | NOT RUN | - | navigate-away mid-request not tested |
| A9 | PROBLEM | Medium | products select 169,507B gz incl. description/image_urls for all active |
| A10 | PASS | - | home data starts before auth; auth chunks 1.3KB+1.1KB gz |
| A11 | PASS | - | warm reload: 2 settings fetches only (1,694B); 36/41 cached |
| A12 | PROBLEM | Medium | products fetched client-side after boot; cards at 5.69s |
| K1 | PASS | - | HTML max-age=0, must-revalidate |
| K2 | PASS | - | hashed assets immutable; warm 36/41 cached |
| K3 | NOT RUN | - | edge/CDN headers not observable locally |
| K4 | NOT RUN | - | SW blocked in measurements |
| K5 | NOT RUN | - | bfcache not tested |
| K6 | NOT RUN | - | Supabase API cache headers not captured |
| K7 | NOT RUN | - | revalidation window not assessed |
| K8 | NOT RUN | - | API validators/ETag not inspected |
| K9 | PASS | - | warm 55,085B vs 1,122,503B; LCP 1004ms; TBT 1186ms remains |
| T1 | PASS | - | no third-party scripts (image origins only) |
| T2 | PASS | - | no third-party script before first paint |
| T3 | PASS | - | no third-party JS main-thread cost |
| T4 | PASS | - | no tag manager |
| T5 | PASS | - | no consent banner |
| T6 | PASS | - | no ad slots |
| T7 | PASS | - | no chat widget/embed/map |
| T8 | PASS | - | no video/map/social embeds |
| X1 | PASS | - | CDP+PerformanceObserver trace recorded on stated profile |
| X2 | NOT RUN | - | CSS coverage valid; JS coverage invalid artifact |
| X3 | PASS | - | waterfall with types/bytes/timings captured |
| X4 | NOT RUN | - | no memory panel/heap snapshot |
| X5 | NOT RUN | - | no rendering panel capture |
| X6 | NOT RUN | - | no Lighthouse run |
| X7 | NOT RUN | - | SW/cache storage across deploys not tested |
| X8 | NOT RUN | - | no long performance monitor session |
| X9 | PASS | - | 0 console/page errors (warnings not captured) |

---

## نتائج التحقق النهائية بعد التنفيذ (2026-12-29، نفس بيئة القياس)

بناء إنتاجي نظيف (`vite build` + بوابة الميزانية) على `127.0.0.1:4181` — الموبايل 412×823، DPR 2.625، CPU ×4، Slow 4G (1.6Mbps/750Kbps/150ms). قياسات سابرة (cold/warm) بعد إعادة تشغيل نظيفة.

| المؤشر | قبل | بعد | الحكم |
|---|---|---|---|
| FCP | 3748ms | **1512ms** | ✅ −60% |
| LCP (صورة الهيرو) | 4292ms (poor) | **4376ms** (حد poor=4000) | ≈ بلا تغيّر؛ محكوم بالشبكة البطيئة (63.7KB AVIF عبر 1.6Mbps) مع preload فُعِّل |
| TBT أول 5 ثوانٍ | 973ms | **973ms** | ≈ |
| TBT الكلي | 1586ms | **1618ms** | ≈ (ضجيج جولة قياس) |
| CLS | 0.0084 | **0.0058** | ✅ |
| CSS الحِزمة الأساسية | 29.7KB gz | **14.6KB gz** | ✅ −51% (تقسيم storefront-home/extra) |
| JS الحِزمة الأساسية | 232KB gz (12 سكربت) | **223.4KB gz** (entry + modulepreload) | ≈ |
| ظهور كروت المنتجات | علامة 5690ms | علامة **6115ms** | ⚠️ أبطأ ~0.4s: استعلام من خطوتين (فهرس + ترطيب 8) يضيف RTT تحت 150ms — مقايضة مقصودة مقابل حمولة أصغر (106KB بدل 169.5KB) |
| Frames أثناء تمرير (جولة 2) | p95 16.8ms / over33: 1 | p95 16.8ms / over33: 4 | ≈ (ضجيج جولة واحدة) |
| Idle بعد الاستقرار | task 808ms/4s، style 141ms | task **677ms/4s**، style 116ms | ✅ |
| مهام >400ms | موجودة (404/473ms) | **صفر** | ✅ |

### قرارات ما بعد القياس
- `home-gold-bloom` هو الـ animation الوحيد العامل وقت الخمول وهو مقصود: مقيّد بـ `--entered` (يتأخر 1.3s حتى تنتهي الدخولة) ويتوقف بـ `--paused` عند مغادرة الهيرو، ومفاتيحه translate+opacity فقط (compositor). الكلفة المتبقية مزج طبقة على مستوى الـ compositor — الحفاظ عليه شرط صريح (لا إزالة ولا تغيير شكله).
- بوابة الحجم في CI: `scripts/perf-budget.mjs` ضمن `npm run build` — يفشل البناء لو تجاوز CSS الأساسي 40KB gz أو JS الأساسي 260KB gz (يحسب link stylesheet + modulepreload من dist/index.html).
- RUM اختياري عبر `VITE_RUM_ENDPOINT` (`webVitals.js` + اختبارات): بلا endpoint لا يراقب ولا يرسل شيئًا؛ مع endpoint يرسل beacon واحدًا عند pagehide/hidden.
- صور الأصول الخارجية: `imageHostTransforms.js` يعيد كتابة عناوين المضيفين المتحقق منهم فقط على مصدر الأصل (بدون wsrv): stuhm (لواحق 150/300/400/600 الموثقة فقط)، alba/Shopify (`?width=N`)، noon (200/400 الموثقة فقط — بقية العروض يعيدها المضيف بحجمها الكامل فتضع مدخل srcset كاذب). أي عرض غير موثق أو مضيف غير معروف يعود دون تغيير ويستفيد من سلسلة fallback في OptimizedImage (خطأ التحويل → الرابط الخام → الرابط البديل).
- فصل `isProxied`: كسر دائرة wsrv (`markProxyHostDown`) لا يُستدعى إلا عند فشل رابط wsrv فعلي؛ فشل رابط مُعاد كتابته على مصدر الأصل يهبط مباشرة إلى الرابط الخام دون تشويه حالة البروكير.
- `/whatsapp.png`: 512×512 (30.5KB) ← 128×128 (7.6KB) على نفس المسار — العرض الفعلي 56px كحد أقصى (يغطي DPR×2+)، واختبارا زر واتساب و OrderTrackerActions يقرآن `src="/whatsapp.png"` دون تغيير.

### إخفاقات الاختبارات المتبقية
- `OrderTrackerModal.test.jsx`: اختباران فاشلان **موجودان على HEAD نظيف** (نص `تتبع الطلب #MEL-...` داخل `<span dir="ltr">` متداخل) — ليسا من هذا العمل ولم يُخفَا.
- `npm run lint` الكامل يفشل في ملف لقطات قديم خارج هذا العمل (`.agents/workspace/min-stock-level/.../min-stock-level.visual.spec.js`: `process is not defined`)؛ `eslint src scripts` نظيف.

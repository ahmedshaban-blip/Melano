# حلول الجَلَج في أنيميشن الصفحة الرئيسية

مرتّبة حسب **الأثر المقاس** (CPU 4×، بناء إنتاجي). كل حل مكتوب بالكود الحالي → الكود المقترح،
مع الأثر المتوقّع، المخاطرة، وطريقة التحقّق.

> ملاحظة مهمة قبل البدء: **كشف العناصر نفسه (reveal animations) سليم** — 51–56 إطار/ثانية.
> اللي بيتكسّر هو **النافذة الزمنية** اللي الأنيميشن بيعيش فيها. لذلك البنود 1–5 هي اللي
> هتحل شكوى العميل فعليًا، والبنود 6–10 تحسينات هامشية.

---

## ملخّص سريع

| # | الحل | الأثر المقاس | المخاطرة | أين |
|---|---|---|---|---|
| 1 | تقسيم الخطوط وإخراج غير المستخدم من المسار الحاجب | **−1189 ms** + إلغاء 725 إعادة تخطيط | منخفضة | `index.html` |
| 2 | مؤقّت السبلاش لا يبدأ إلا بعد الـ chunk + تحويل السبلاش لـ CSS | **−1.2…2.9 s** من الانتظار قبل المؤقّت | منخفضة | `MelanoHomeIntro.jsx`, `routes.jsx` |
| 3 | إخراج جلب Supabase من الـ mount + `useMemo` للمشتقّات | **−467 ms** و**−570 ms** من أسوأ إطار | منخفضة | `HomePage.jsx`, `homePageCache.js` |
| 4 | إيقاف رسوم بانر PWA المتكرّرة وتأخيره | **−567 ms** و**−300 ms** رسم | منخفضة | `pwa-banner.css`, `PWAInstallBanner.jsx` |
| 5 | حصر إبطال الـ layout ومنع إعادة تخطيط المستند | يسدّ أعلى تكلفة (Layout 1.5–1.9 s) | متوسطة | `utilities.css` |
| 6 | تقليص انفجار الكشف (9 عناصر/إطار) | هامشي بسيط | منخفضة | `HomePage.jsx` |
| 7 | شريط العلامات: CSS keyframes بدل rAF + `will-change` دائم | حذف طبقة دائمة + 33 كتابة | منخفضة | `utilities.css`, `HomePage.jsx` |
| 8 | إزالة الأنيميشن من طبقات الرسم كاملة الشاشة | هامشي مُقاس | منخفضة | `utilities.css` |
| 9 | تحسين راستر صورة الهيرو | تحسين نطاق ترددي | منخفضة | `public/images/` |
| 10 | تقليل عمل الـ mount (789 عقدة في commit واحد) | متوسطة | متوسطة | `HomePage.jsx` |
| 11 | ميزانية أداء في Playwright تمنع الرجوع | حماية دائمة | منخفضة | `e2e/` |

---

## 1. الخطوط — أكبر مكسب (الآن: حاجب لـ 6 عائلات)

### المشكلة بالدليل
`index.html:72` يطلب **ستّ عائلات في ملف واحد حاجب للرسم**. وتتبّع إبطال Chrome يقول صراحةً:

```
x 725  Fonts changed   nodes: HTML class='material-symbols-pending' | BODY | DIV id='root'
```

أول `Layout` هو **إعادة تخطيط للمستند كامل**: `dirtyObjects=175 totalObjects=175` ← **1000 ms**.
إغلاق الخطوط كلها نقل أول ظهور من 3928 ms إلى **2739 ms**.

### ما تعرضه الشاشة الأولى فعلاً
`tokens.css:20-21`:

```css
--font-storefront-heading: 'IBM Plex Sans Arabic', 'Cairo', 'Noto Sans Arabic', sans-serif;
--font-storefront-body: 'Tajawal', 'Noto Sans Arabic', 'Inter', ...;
```

وعلى `html` (base.css:8): `--font-body = Inter`، وعلى `h1/h2/h3` (base.css:80):
`--font-heading = Playfair Display`. وPlayfair/Inter تُستخدم كذلك في `admin.css` وصفحات الأدمن.
وأيقونات الواجهة تحتاج `Material Symbols Outlined`.

### الحل
1. **احجب فقط ما يُرسم على الشاشة الأولى**: عائلتا العربية + أيقونات مختارة كـ SVG inline.
2. أخرج Playfair/Inter/Noto من المسار الحاجب إلى تحميل غير متزامن.
3. **استبدل خط الأيقونات بـ SVG** للأيقونات القليلة في الشاشة الأولى (بحث/قائمة/إغلاق) — يوفّر
   ملف متغيّر ضخم ويُزيل اعتماد السكربت الداخلي على `document.fonts.load`.
4. انشر الباقي على `media="print"` + `onload` (النمط المعياري)، مع `<noscript>`.

```html
<!-- حاجب: العائلتان اللي بترسم فعلاً + الأوزان المستخدمة فقط -->
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@600;700&family=Tajawal:wght@400;700&display=swap">

<!-- غير حاجب: باقي العائلات (تُستخدم للاتيني/الأدمن) -->
<link rel="stylesheet" media="print" onload="this.media='all'"
  href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@400;500;600;700&family=Noto+Sans+Arabic:wght@400;500;600;700&display=swap">
<noscript>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Inter:wght@400;500;600;700&display=swap">
</noscript>
```

5. **امنع اهتزاز الاستبدال** (وقّع `Fonts changed` الـ725): أضف `size-adjust` على خط احتياطي
   مترّيقي مطابق:

```css
@font-face {
  font-family: 'Tajawal Fallback';
  src: local('Arial'), local('Noto Sans Arabic');
  size-adjust: 100.4%;
  ascent-override: 92%; descent-override: 24%; line-gap-override: 0%;
}
```

6. أزل سكربت `material-symbols-pending` من `index.html` إن استبدلت الأيقونات بـ SVG، أو
   أبقِه فقط إن ظلّ الخط مستخدمًا خلف الباب.

**التحقّق:** `node perf-lab/invalidation-lab.mjs ab 4 no-fonts` — يجب أن تنزل
`FontsChanged` إلى ~0 وأن ينزل أكبر `Layout` من ~1000 ms.

---

## 2. السبلاش يمدّد نفسه — وهو بوّابة كل الأنيميشن

### المشكلة بالدليل
`RootLayout.jsx` يمسك البوّابة طوال وجود السبلاش، و`revealGate.js` لا يفتح إلا بـ
`transitionComplete && holds.size === 0`. ثم:

```js
// MelanoHomeIntro.jsx
const hideTimer = window.setTimeout(() => setIsVisible(false),
  reduceMotion ? REDUCED_MOTION_VISIBLE_MS : INTRO_VISIBLE_MS)   // 500
```

المقاس: السبلاش يظهر عند **1.9–2.0 s**، ويغادر عند **3.0–4.2 s** — أي احتجاز **1.2–2.7 s**
لتصميم مدّته 500 ms. والسبب مركّب:
- المؤقّت يبدأ عند الـ mount، والـ mount متأخّر (المسار `/` كسول: `routes.jsx`).
- `setTimeout(500)` لا يستطيع العمل أثناء مهمّة تستحوذ على الخيط **1162 ms**.

### الحل (أ): خلّي مدّة السبلاش CSS لا JS

```css
/* CSS مدّته ثابتة وتبدأ من أول رسم — لا يمكن أن تطول بسبب ازدحام الخيط */
.melano-home-intro { animation: melano-intro-hold 500ms linear forwards; }
@keyframes melano-intro-hold { from, to { opacity: 1 } }
@media (prefers-reduced-motion: reduce) { .melano-home-intro { animation-duration: 150ms } }
```

وبدّل `setTimeout` بمستمع نهاية الأنيميشن:

```jsx
export default function MelanoHomeIntro({ onComplete }) {
  const [isVisible, setIsVisible] = useState(true)
  const reduceMotion = useReducedMotion()
  const hide = useCallback(() => setIsVisible(false), [])
  // 500ms مقاسة على الـ compositor، و`animationend` لا يتأخّر بازدحام الخيط
  return (
    <motion.div
      className="melano-home-intro"
      style={{ pointerEvents: 'none' }}
      onAnimationEnd={hide}
      initial={{ opacity: 1 }} animate={{ opacity: 1 }}
      exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0.1 : 0.25 }}>
      …
    </motion.div>
  )
}
```

### الحل (ب): لا تجعل السبلاش يؤخّر الظهور — افتح البوّابة عند *بداية* التلاشي

```jsx
// AppRouteTransition / revealGate: يفتح عند بدء الخروج لا بعد انتهائه
<MelanoHomeIntro key={key} onStartExit={releaseRevealGate} onComplete={completeHomeIntro} />
```

كده الكشف يبدأ والعنصر **يظهر مع تلاشي السبلاش** بدل ما يجمُد تمامًا ثم ينفجر دفعة واحدة.

### الحل (ج): لا تُرجِع السبلاش في كل زيارة

```jsx
const [isInitialHistoryEntry] = useState(() => window.history.state?.idx === 0)
const seenThisSession = sessionStorage.getItem('melano:intro-seen') === '1'
const shouldStartHomeIntro = pathname === '/' && !seenThisSession && (isInitialHistoryEntry || navigationType !== 'POP')
useEffect(() => { if (shouldStartHomeIntro) sessionStorage.setItem('melano:intro-seen', '1') }, [shouldStartHomeIntro])
```

### الحل (د): اجعل المسار يسبق الرسم

```jsx
// routes.jsx — يجعل التعريف والتنفيذ يبدآن مع الـ shell لا بعده
{ path: '/', lazy: lazyRoute(() => import('../pages/storefront/HomePage.jsx')) }
```
```html
<!-- index.html -->
<link rel="modulepreload" href="/src/pages/storefront/HomePage.jsx">
```
أو الأفضل في الإنتاج: أضف تلميح `modulepreload` من `vite.config.js` عبر
`build.rollupOptions.output.manualChunks` ليبقى `HomePage` خارج الـ entry لكن مُهيّأ مسبقًا.

**التحقّق:** `$env:REPS='4'; node perf-lab/splash-lab.mjs baseline no-entrance-anims` ثم
`node perf-lab/hero-lab.mjs 4` — يجب أن يهبط `splashGoneAt` إلى ~750–1100 ms.

---

## 3. جلب Supabase داخل الـ mount

### المشكلة بالدليل
`HomePage.jsx:872-904` يجلب في `useEffect`. حجب `*.supabase.co` نقل أول ظهور **−467 ms**،
ولمّا رجعت القائمة `products=0` تحسّن أسوأ إطار بـ **−570 ms**. وحجب الصور لم يغيّر شيئًا:
الدافع ليس "الصفحة تحمّل بيانات كبيرة" بل **أن القائمة تُرسم وتُعاد الحسبة أثناء الكشف**.

وفيه خلل إضافي: المشتقّات داخل جسم الـ render (`HomePage.jsx:1002-1011`) تُعاد في **كل**
render — أي مع كل تغيير في السلة/المفضّلة، لـ 8 بطاقات × `formatCurrency`:

```jsx
const dynamicArrivals = products.slice(0, 4).map(productCardFromRow)
const dynamicSaleItems = products.filter(…).slice(0, 4).map(productCardFromRow)
```

### الحل (أ): ابدأ الجلب قبل أن يُركَّب المكوّن

```js
// src/services/homePageCache.js — نفس النمط، لكن معلّق على مستوى الوحدة
let inflight = null
export function primeActiveProducts() {
  if (inflight) return inflight
  const cached = readCache('melano:home:active-products')
  if (cached) return (inflight = Promise.resolve(cached.value))
  inflight = fetcher__activeProductRows().then((rows) => { writeCache(…, rows); return rows }).catch(() => null)
  return inflight
}
export function readPrimedProducts() { return inflight }
```

```jsx
// main.jsx — يبدأ الطلب بالتوازي مع تحميل الـ bundle، لا بعده
import { primeActiveProducts } from './services/homePageCache.js'
primeActiveProducts()
```

```jsx
// HomePage.jsx — يقرأ ما بدأ فعلاً؛ إن كان جاهزًا فالبلاطات تُرسم من أول commit
const [products, setProducts] = useState(() => readPrimedProductsSnapshot() ?? [])
useEffect(() => {
  let alive = true
  staleWhileRevalidate({ key: 'melano:home:active-products', fetcher: activeProductRows,
    onUpdate: (rows) => { if (alive) setProducts(rows) } })
    .catch((err) => alive && setHomeErrorMessage(err.message || 'تعذّر تحميل المنتجات.'))
    .finally(() => alive && setIsLoading(false))
  return () => { alive = false }
}, [])
```
لاحظ: أَزِل `setIsLoading(false)` المكرّرة من `onUpdate` (سطره 890) — النادي مرّة واحدة في `finally`.

### الحل (ب): أعِد الحسبة مرّة واحدة فقط

```jsx
const { dynamicArrivals, dynamicSaleItems, dynamicCategories } = useMemo(() => {
  const card = productCardFromRow   // مرجع ثابت — React Compiler يشتغل أفضل مع ثابت
  return {
    dynamicArrivals: products.slice(0, 4).map(card),
    dynamicSaleItems: products.filter((p) => Number(p.original_price) > Number(p.price)).slice(0, 4).map(card),
    dynamicCategories: [...new Set(products.map((p) => p.category))].filter(Boolean).map(buildCategory),
  }
}, [products])
```

### الحل (ج): أخّر استبدال الهياكل لما بعد نافذة الكشف
لا تُركّب البلاطات الحقيقية إلا بعد فتح البوّابة + إطار خامل:

```jsx
const ready = useRevealGate()
const [gridReady, setGridReady] = useState(false)
useEffect(() => {
  if (!ready) return
  const id = requestIdleCallback ? requestIdleCallback(() => setGridReady(true), { timeout: 1200 }) : setTimeout(() => setGridReady(true), 400)
  return () => (cancelIdleCallback ? cancelIdleCallback(id) : clearTimeout(id))
}, [ready])
// ثم: {gridReady ? realCards : skeletons}
```

**التحقّق:** `node perf-lab/clean-lab.mjs prod home-no-supabase` — قارن `worstFrame`.

---

## 4. بانر PWA يرسم فوق الهيرو بلا توقّف

### المشكلة بالدليل
البانر **ظاهر على الشاشة أثناء كشف الهيرو** (مؤكَّد بلقطة شاشة عند t≈2.4 s مع `.pwa-visible`)،
وعليه أنيميشنان لا نهائيان:

```css
/* pwa-banner.css:91 و152 */
.pwa-logo-container { background-size: 200% 200%; animation: metallicShimmer 6s infinite linear; }
.pwa-btn-install    { animation: roseGlow 3s infinite ease-in-out; }
@keyframes roseGlow { 50% { box-shadow: 0 4px 20px rgba(210,121,175,.55), 0 0 10px rgba(...) } }
```

`box-shadow` و`background-position` **رسم (paint) لا compositing**، والبانر `position: fixed`.
النتيجة في التتبّع: **277–410 ms رسم / 377–455 حدث رسم** على هذا الـ`div` وحده. الحل أزال
**−567 ms** من زمن أول ظهور.

> ملاحظة: الملف نفسه أوقف بقية الأنيميشن بـ`animation-play-state: paused` لما البانر خارج
> الشاشة — دول الاتنين متروكين.

### الحل (أ): اجعل الأنيميشن على compositor فقط

```css
/* التدرّج ثابت (بدون background-position متحرّك) */
.pwa-logo-container {
  background: linear-gradient(135deg,#7c5d6e,#d279af 30%,#E7B7D5 50%,#d279af 70%,#7c5d6e);
  box-shadow: 0 4px 14px rgba(0,0,0,.35);
  animation: none;
}
/* نبضة الزر بـ transform+opacity بدل box-shadow */
.pwa-btn-install { box-shadow: 0 4px 12px rgba(210,121,175,.3); animation: rosePulse 3s infinite ease-in-out; }
@keyframes rosePulse { 0%,100% { transform: scale(1); opacity: 1 } 50% { transform: scale(1.03); opacity: .94 } }
```

### الحل (ب): أخّر ظهور البانر لبعد نافذة الكشف

```jsx
// PWAInstallBanner.jsx — بدل SHOW_DELAY_MS = 1000 الثابتة
const SHOW_DELAY_MS = 1000
…
useEffect(() => {
  // لا تظهر فوق الأنيميشن الأول
  const t = window.setTimeout(() => setShouldShow(true), SHOW_DELAY_MS + 2200)
  return () => window.clearTimeout(t)
}, [])
```

### الحل (ج): احصر الرسم داخل البانر

```css
.pwa-install-banner { contain: layout paint style; }
```

**التحقّق:** `node perf-lab/invalidation-lab.mjs ab 4 no-banner` → يجب أن ينزل `Paint`
المُنسوب للبانر إلى ~0 وأن يهبط `splashGone` بـ~500 ms.

---

## 5. إعادة تخطيط المستند كامل مرارًا

### المشكلة بالدليل
```
Layout  x19  1824 ms   max 1000.3 ms      dirtyObjects=175 totalObjects=175
Layout  x…   267 ms                       dirtyObjects=366 totalObjects=573
UpdateLayoutTree x389  941 ms             ~2000 إبطال سببه "Animation"
LayoutInvalidationTracking: Fonts changed x725 | Added to layout x584 | Size changed x12 (IMG.product-card__image)
```

### الحل
1. **الخطوط** — البند 1 يعالج `Fonts changed` (أكبر مسبّب مفرد).
2. **الصور لا يجب أن تُغيّر الحجم عند فكّ الضغط**: `ProductCard.jsx:12-13` يضع `width=600 height=800`
   لكن `CSS` يلغي المقاس الجوهري فيظهر `Size changed`. ثبّت الصندوق:

```css
.product-card__media { aspect-ratio: 600 / 800; }
.product-card__image { width: 100%; height: 100%; object-fit: cover; }
```

3. **احصر الإبطال** على الحاويات المتحرّكة والأقسام:

```css
main [style*="opacity"] { contain: layout paint; }
.home-section, .home-promo, .home-newsletter { contain: layout paint style; }
```

`contain: paint` تقصّ مستطيل الإبطال، و`style` تمنع تسرّب تغييرات الأنيميشن لبقية المستند.
جرّبها قبل `will-change` — القياس يقول إن إضافة `will-change` للجميع رفعت `RecalcStyle`
من 570 إلى 649 ms بينما `contain:paint` خفّضت الـ layout.

4. **لا تُغيّر خصائص صندوقية داخل الأنيميشن**: الأنيميشن الحالي يحرّك `transform/opacity` فقط
   لأغلب العناصر — استثناء `home-hero__gold-bloom` (`scale` على تدرّج شعاعي) وهو البند 8.

**التحقّق:** `node perf-lab/attrib-lab.mjs prod-scroll` — عدّ `reads` و`LayoutCount`، ثم
`node perf-lab/invalidation-lab.mjs ab 4 contain` (أضف الحالة للجدول).

---

## 6. انفجار كشف العناصر + `transform` على الخيط الرئيسي

### المشكلة بالدليل
- **9 عناصر مختلفة** تبدأ كشفها في نافذة **200 ms** واحدة (`bucket 8700ms → 9`)، وأربعة عناصر
  تبدأ خلال 300 ms في نهاية الصفحة.
- Framer يسلّم **`opacity`** فقط إلى الـ compositor (**24 نداء `Element.animate`، كلّها opacity**)،
  بينما `transform` يُحرَّك بـJS على الخيط الرئيسي: **~1000 كتابة style لـ22 عنصرًا**.
- الأثر الكلي المقاس صغير (51–56 fps)، لذلك **لا تُعِد كتابة نظام الكشف** — فقط حدّ الانفجار.

### الحل (أ): اقفل التتابع حتى لا يمتد ثانية كاملة

```jsx
const CARD_STAGGER_CAP = 4   // بدل index * 0.12 بلا حدّ
…
transition={{ ...revealTransition, delay: shouldAnimate ? Math.min(index, CARD_STAGGER_CAP) * cardStaggerDelay : 0 }}
```

### الحل (ب): ابدأ الكشف في إطار غير مزدحم

```jsx
function useIdleGate(enabled) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!enabled) return undefined
    // إطار واحد بعد فتح البوّابة: يمنع بدء الكشف داخل مهمّة طويلة
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)))
    return () => cancelAnimationFrame(id)
  }, [enabled])
  return open
}
// داخل ScrollReveal / RevealGrid: const shouldAnimate = useIdleGate(ready && isInView)
```

هذا يجعل أول كشف يبدأ فعلًا على إطار نظيف بدل أن يبدأ داخل الـ1162 ms المزدحمة.

### الحل (ج): انقل الكشف البسيط إلى CSS (اختياري، مخاطرة أعلى)
الكشف هنا = «ترجمة + تلاشٍ مرّة واحدة». يمكن تنفيذه بـ`@keyframes` و`animation-fill-mode: both`
مع `IntersectionObserver` يضيف كلاسًا فقط → يعمل بالكامل على الـ compositor بدون Framer.
مكسب متوقّع صغير بحسب القياس، فلا أنصح به إلا لو أردت إزالة اعتماد Framer من هذا الجزء.

---

## 7. الشريط المتحرك: `will-change` دائم + حلقة rAF

### المشكلة بالدليل
`utilities.css:5439` يضع `will-change: transform` على `.home-brands div` — وهي **الطبقة الدائمة
الوحيدة** في الصفحة، ومخالفة صريحة لِما ينصّ عليه الملف نفسه في `utilities.css:4783` و`5106`.
و`HomePage.jsx:699-708` يكتب `track.style.transform` كل إطار (33 كتابة/مرور في التتبّع)، مع
تلميح في الكومنت إن `IntersectionObserver` أبلغ إطارًا بائتًا سابقًا.

### الحل: CSS keyframes على مسار مكرّر

```css
.home-brands div {
  animation: home-marquee 40s linear infinite;
  animation-play-state: paused;      /* يُشغّل عند الدخول فقط */
  /* بدون will-change دائم */
}
.home-brands--in-view div { animation-play-state: running; }
@keyframes home-marquee { to { transform: translateX(-50%) } }   /* المسار مكرّر ×2 */
@media (prefers-reduced-motion: reduce) { .home-brands div { animation: none } }
```

ثم في `HomePage.jsx` أزل `useEffect` بالكامل واستبدله بكلاس:

```jsx
<section className={`home-brands${isMarqueeInView ? ' home-brands--in-view' : ''}`} ref={marqueeRef}>
```

المكسب: حذف حلقة rAF، حذف 33 كتابة style لكل مرور، وحذف الطبقة الدائمة. (قد يختفي الـ`
ResizeObserver` كذلك.)

---

## 8. طبقات الرسم كاملة الشاشة تحت الهيرو

### المشكلة بالدليل
- `.home-hero__gold-bloom`: `inset: -30%` + `animation: home-gold-bloom 7s infinite alternate`
  وتحريك **`scale` على تدرّج شعاعي** ← إعادة راستر محتملة كل إطار على 2.56× مساحة الشاشة.
- `.home-hero__overlay`: تدرّج ثابت كامل الشاشة فوق الصورة (يُرسم مرّة، لكنه دمج طبقتين كل إطار).
- القياس عند 4× لم يُظهر فرقًا موثوقًا عند إزالة `gold-bloom` (ضجيج)، لذلك الترتيب متأخّر —
  لكنه مخاطرة حقيقية على جهاز أبطأ/شاشة أكبر، والإصلاح رخيص.

### الحل

```css
.home-hero__gold-bloom {
  display: none;                      /* بسيط: احذفه */
}
/* أو، إن أردت الإبقاء على التأثير: أزِل الـ scale وابدأ الأنيميشن بعد فتح البوّابة */
@keyframes home-gold-bloom {
  from { transform: translate3d(-2%,-1%,0); opacity: .5 }
  to   { transform: translate3d(3%,2%,0);   opacity: 1 }
}
.home-hero--entered .home-hero__gold-bloom { animation: home-gold-bloom 7s var(--motion-ease-heading) infinite alternate; }
```
وأضف `contain: paint` للـ`.home-hero`. أبقِ `HERO_BASE_SCALE = 1.06` الثابت كما هو (سليم).

---

## 9. راستر صورة الهيرو

### الدليل
`public/images/`: `hero_pink_cosmetics.png` = **637 KB**، وبجانبه `.webp` 117 KB و`.avif` 62 KB.
القياس: **حجب `/images/**` لم يغيّر شيئًا** في زمن أول ظهور — أي أن هذا بند **نطاق ترددي وتكلفة
ذاكرة GPU**، ليس سبب الجَلَج. لا تنفقه كأولوية.

### الحل
1. أزِل الـ`png` من قائمة المصادر (احتفظ به كـ`og:image` فقط) أو صغّره:

```jsx
const HERO_SOURCES = (
  <>
    <source srcSet="/images/hero_pink_cosmetics.avif" type="image/avif" />
    <source srcSet="/images/hero_pink_cosmetics.webp" type="image/webp" />
    <img src="/images/hero_pink_cosmetics.webp" alt="خلفية مستحضرات تجميل فاخرة"
         width="1600" height="1600" loading="eager" fetchPriority="high" decoding="async"
         sizes="100vw" />
  </>
)
```
2. تأكّد أن أقصى بُعد مطلوب ≈ `أكبر عرض CSS × DPR`. لخلفية `100svh`: عند 390×844 وDPR 3
   الطلب ≈ 1170×2532 — لذا مصدر 1600×1600 مقبول، لكن يمكن تصغير الـ`avif` إلى 1200 لقاء فرق بسيط.
3. طبّق نفس المنطق على `promo_pink_skincare.png` (542 KB، والـ`avif` 11 KB فقط — فرق كبير).

---

## 10. تكلفة الـ mount (789 عقدة في commit واحد)

### الدليل
`Nodes 781–789` تُركَّب في commit واحد تقريبًا، ومعه **11 `IntersectionObserver`**، ومهمّتان
متلاصقتان 1162 ms + 1078 ms عند 1.44 s و1.64 s.

### الحل
1. **ركّب أقسام ما تحت الشاشة تدريجيًا**: كل `.home-section` عليها `content-visibility: auto`
   مع `contain-intrinsic-size` (موجودة جزئيًا على `home-promo`/`home-newsletter` — عمّمها):

```css
.home-section { content-visibility: auto; contain-intrinsic-size: auto 45rem; }
.home-brands, .site-footer { content-visibility: auto; contain-intrinsic-size: auto 20rem; }
```

2. **أخّر التذييل/النشرة/العلامات لما بعد فتح البوّابة** بكسل `mounted` واحد (`useDeferredValue`
   أو علم بسيط) — يقلّل عدد العقد في commit الافتتاحي بنحو 30–40%.
3. **أعِد استخدام `IntersectionObserver` واحد** لنظام الكشف بدل واحدة لكل `useInView`:

```js
// src/hooks/useSharedInView.js — مراقب واحد لكل الصفحة، تسجيل/إلغاء لكل عنصر
```
(اختياري، لكنه يُنزل `computeIntersections` من 930 نداء/138 ms).
4. نظّف التكرار: `setIsLoading(false)` تُنادى في `onUpdate` **و** في `finally` (البند 3).
5. `StrictMode` في التطوير يُضاعف الـ mount — تأكّد أنك تقيس على البناء الإنتاجي
   (`vite build` + `vite preview`) لا على `vite dev`، وإلا سترى ضِعف العمل.

---

## 11. حماية من الرجوع (مهم)

أضف ميزانية أداء في Playwright تفشل إن عاد الجَلَج:

```js
// e2e/home-perf.spec.js
import { test, expect } from '@playwright/test'

test('home first appearance stays inside budget', async ({ page, browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, serviceWorkers: 'block' })
  const p = await context.newPage()
  const cdp = await context.newCDPSession(p)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await cdp.send('Performance.enable')
  const t0 = Date.now()
  await p.goto('/')
  await p.waitForSelector('.home-hero__content h1')
  const firstAppearance = Date.now() - t0
  await p.waitForFunction(() => !document.querySelector('.melano-home-intro'), null, { timeout: 8000 })
  const splashGone = Date.now() - t0
  const { metrics } = await cdp.send('Performance.getMetrics')
  const m = Object.fromEntries(metrics.map((x) => [x.name, x.value]))
  console.log({ firstAppearance, splashGone, layoutMs: m.LayoutDuration * 1000 })
  expect(splashGone).toBeLessThan(1800)          // الهدف بعد الإصلاح
  expect(m.LayoutDuration * 1000).toBeLessThan(600)
})
```

---

## خطة التنفيذ المقترحة

**الدفعة أ — مكسب عالٍ، مخاطرة منخفضة (تغطّي ~2 ثانية من الـ4):**
1. تقسيم الخطوط + خط احتياطي متريكي (`index.html`, `base.css`)
2. سبلاش بمدة CSS + فتح البوّابة عند بدء التلاشي + تخطّي السبلاش في نفس الجلسة
   (`MelanoHomeIntro.jsx`, `RootLayout.jsx`, `revealGate.js`)
3. إزالة أنيميشنَي بانر PWA وتحويلهما لـ`transform` + تأخير ظهوره (`pwa-banner.css`, `PWAInstallBanner.jsx`)
4. `primeActiveProducts` + `useMemo` للمشتقّات (`homePageCache.js`, `HomePage.jsx`)

**الدفعة ب — بنيوي (ثبات طويل المدى):**
5. `contain` + تثبيت صناديق الصور + `content-visibility` على الأقسام (`utilities.css`)
6. شريط CSS keyframes وحذف `will-change` الدائم (`utilities.css`, `HomePage.jsx`)
7. تقليص تتابع الكشف + بوّابة إطار خامل (`HomePage.jsx`)

**الدفعة ج — تحقّق:**
8. إعادة تشغيل كل المجسّات قبل/بعد ومقارنة الأرقام
9. اختبار ميزانية الأداء في `e2e/`

**معيار النجاح المقاس:** زمن أول ظهور للهيرو **< 1.2 s** عند CPU 4× (حاليًا 3.3 s)،
و`LayoutDuration < 600 ms` (حاليًا 1.5–1.9 s)، و`Fonts changed` ≈ 0.

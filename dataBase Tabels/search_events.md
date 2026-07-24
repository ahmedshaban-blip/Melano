# Search Events

Store each product-discovery action so the admin team can identify searches that do not lead to a result or purchase.

```sql
create table public.search_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('search_submitted', 'zero_results', 'result_clicked', 'added_to_cart')),
  query text not null,
  normalized_query text not null,
  result_count integer,
  product_id uuid references public.products(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  session_id uuid not null,
  created_at timestamptz not null default now()
);

create index search_events_normalized_query_created_at_idx
  on public.search_events (normalized_query, created_at desc);

create index search_events_event_type_created_at_idx
  on public.search_events (event_type, created_at desc);

alter table public.search_events enable row level security;

create policy "Visitors can insert search events"
  on public.search_events for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

create policy "Admins can read search events"
  on public.search_events for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
```

The admin policy follows [`isAdminUser()`](src/services/authService.js:48), which reads `app_metadata.role`. Do not allow anonymous reads of this table.

# طلبات الإبلاغ عند التوفر

تعتمد ميزة الإبلاغ عن المنتجات غير المتوفرة على جدول `product_availability_requests` المنفصل عن `search_events` لأن رقم الاتصال والموافقة بيانات شخصية تشغيلية وليست تحليلات بحث عامة.

- يُنشئ الطلب مستخدم مسجل فقط بعد موافقته الصريحة على التواصل.
- يحفظ الجدول عبارة البحث، صورتها المطبّعة، رقم مصري موحّد بصيغة `20xxxxxxxxxx`، العميل، ووقت الموافقة.
- الحالات: `new` ثم `contacted` ثم `available` أو `closed`؛ لا يعاد فتح الطلب النهائي.
- الإغلاق يتطلب سبباً: `customer_cancelled` أو `other`، وتحذف مهمة `pg_cron` اليومية الطلبات المغلقة بعد 90 يوماً.
- القراءة والتحديث مقصوران على المسؤولين، وتُستخدم الدالة `submit_product_availability_request` للتحقق من التكرار وتحديد المعدل.

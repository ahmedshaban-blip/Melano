-- Cache for external product-image search results.
--
-- NOTE: the admin image-search feature was removed shortly after this shipped;
-- 20261117120000_drop_image_search_cache.sql reverses it. This file is kept so
-- the migration history stays consistent with what was applied remotely.

create table if not exists public.image_search_cache (
    id uuid primary key default gen_random_uuid(),
    query_normalized text not null unique,
    query_display text not null,
    results jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now(),
    expires_at timestamptz not null default (now() + interval '30 days')
);

comment on table public.image_search_cache is
    'Cached image-search results for the admin product-image picker.';

create index if not exists image_search_cache_expires_at_idx
    on public.image_search_cache (expires_at);

alter table public.image_search_cache enable row level security;

do $$
begin
    if exists (select 1 from pg_extension where extname = 'pg_cron') then
        perform cron.unschedule('purge-image-search-cache')
        where exists (select 1 from cron.job where jobname = 'purge-image-search-cache');

        perform cron.schedule(
            'purge-image-search-cache',
            '30 3 * * *',
            $cron$ delete from public.image_search_cache
                     where expires_at < now() - interval '30 days' $cron$
        );
    end if;
end
$$;

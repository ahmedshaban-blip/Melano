-- Reverts 20261117090000_image_search_cache.sql.
--
-- The admin product-image search feature was removed, so its cache table and the
-- retention job that swept it are no longer needed.

do $$
begin
    if exists (select 1 from pg_extension where extname = 'pg_cron') then
        perform cron.unschedule('purge-image-search-cache')
        where exists (select 1 from cron.job where jobname = 'purge-image-search-cache');
    end if;
end
$$;

drop table if exists public.image_search_cache;

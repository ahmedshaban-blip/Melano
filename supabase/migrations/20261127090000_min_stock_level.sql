-- 1. Optional per-product threshold override
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS min_stock_level integer NULL;

ALTER TABLE public.products
  DROP CONSTRAINT IF EXISTS products_min_stock_level_check;

ALTER TABLE public.products
  ADD CONSTRAINT products_min_stock_level_check
  CHECK (min_stock_level IS NULL OR min_stock_level >= 1);

-- 2. Store-wide default min_stock_level setting
INSERT INTO public.settings (key, value)
VALUES ('min_stock_level', '5')
ON CONFLICT (key) DO NOTHING;

## Table `products`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `title` | `text` |  |
| `category` | `text` |  |
| `brand` | `text` |  |
| `description` | `text` |  Nullable |
| `price` | `numeric` |  |
| `original_price` | `numeric` |  Nullable |
| `quantity` | `int4` |  |
| `sku` | `text` |  Unique | Nullable |
| `collection` | `text` |  Nullable |
| `status` | `text` |  |
| `tags` | `_text` |  |
| `image_urls` | `_text` |  |
| `image_source_type` | `text` |  |
| `created_by` | `uuid` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

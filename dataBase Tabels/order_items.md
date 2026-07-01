## Table `order_items`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `order_id` | `uuid` |  |
| `product_id` | `uuid` |  Nullable |
| `product_name` | `text` |  |
| `quantity` | `int4` |  |
| `unit_price` | `numeric` |  |
| `image_url` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |

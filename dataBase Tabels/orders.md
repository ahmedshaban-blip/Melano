## Table `orders`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `order_number` | `text` |  Unique |
| `customer_id` | `uuid` |  Nullable |
| `status` | `text` |  |
| `total_amount` | `numeric` |  |
| `currency` | `text` |  |
| `shipping_address` | `text` |  Nullable |
| `placed_at` | `timestamptz` |  |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

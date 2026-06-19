## Table `customers`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `full_name` | `text` |  |
| `email` | `text` |  Nullable Unique |
| `phone` | `text` |  Nullable |
| `address` | `text` |  Nullable |
| `avatar_initials` | `text` |  Nullable |
| `loyalty_tier` | `text` |  Nullable |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |


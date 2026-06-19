## Table `wishlist_items`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `user_id` | `uuid` | References `auth.users(id)` on delete cascade |
| `product_id` | `uuid` | References `products(id)` on delete cascade |
| `created_at` | `timestamptz` |  |
| `updated_at` | `timestamptz` |  |

### Constraints and indexes

- Unique favorite per user/product: `wishlist_items_user_product_unique` on `user_id`, `product_id`.
- Index: `wishlist_items_user_id_idx` on `user_id`.
- Index: `wishlist_items_product_id_idx` on `product_id`.

### Row Level Security

- RLS is enabled.
- Authenticated users can select only their own rows.
- Authenticated users can insert only their own rows.
- Authenticated users can delete only their own rows.

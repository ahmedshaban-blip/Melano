/**
 * Shopper-facing Arabic copy for failures raised by the `place_storefront_order`
 * RPC.
 *
 * The RPC signals business-rule failures by raising bare Postgres sentinel
 * exceptions (`CUSTOMER_MISMATCH`, `INVALID_PAYMENT_METHOD`, `EMPTY_ORDER`,
 * `INVALID_ITEM`, `PRODUCT_UNAVAILABLE` — see
 * `supabase/migrations/20261008120000_snapshot_order_item_images.sql`), which
 * PostgREST hands back as an English `error.message`. The checkout page is an
 * Arabic surface, so those driver strings must never reach the shopper.
 *
 * Kept pure and side-effect free: the caller logs the original error, this only
 * decides what the shopper reads.
 */

/** Sentinel exception raised by the RPC -> Arabic message for the shopper. */
export const ORDER_ERROR_MESSAGES = {
    CUSTOMER_MISMATCH: 'تعذّر إتمام الطلب لحسابك الحالي، يرجى تسجيل الدخول مرة أخرى ثم إعادة المحاولة.',
    INVALID_PAYMENT_METHOD: 'طريقة الدفع المحددة غير متاحة، يرجى اختيار طريقة دفع أخرى.',
    EMPTY_ORDER: 'السلة لا تحتوي على منتجات، يرجى إضافة منتجات قبل إتمام الطلب.',
    INVALID_ITEM: 'أحد منتجات الطلب غير صالح، يرجى مراجعة السلة ثم إعادة المحاولة.',
    PRODUCT_UNAVAILABLE: 'أحد المنتجات لم يعد متاحاً للطلب، يرجى إزالته من السلة ثم إعادة المحاولة.',
}

/** Shown for anything we do not recognise, including permission/transport errors. */
export const GENERIC_ORDER_ERROR_MESSAGE = 'تعذر إتمام الطلب، يرجى المحاولة مرة أخرى.'

function messageOf(error) {
    if (typeof error === 'string') return error
    const message = error?.message
    return typeof message === 'string' ? message : ''
}

/**
 * Translates a `place_storefront_order` failure into Arabic UI copy.
 *
 * @param {unknown} error - The error thrown by `createStorefrontOrder`.
 * @returns {string} An Arabic message that is always safe to render.
 */
export function getOrderErrorMessage(error) {
    const raw = messageOf(error).trim()

    for (const [sentinel, arabicMessage] of Object.entries(ORDER_ERROR_MESSAGES)) {
        if (raw.includes(sentinel)) {
            return arabicMessage
        }
    }

    return GENERIC_ORDER_ERROR_MESSAGE
}
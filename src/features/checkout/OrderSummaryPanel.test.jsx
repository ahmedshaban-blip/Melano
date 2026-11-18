import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import OrderSummaryPanel from './OrderSummaryPanel.jsx'
import '@testing-library/jest-dom'

vi.mock('../catalog/services/productService.js', () => ({
    formatCurrency: (val) => `${val} ج.م`,
    productImageUrlFallback: () => 'fallback-img.png',
    handleProductImageError: vi.fn(),
}))

const ITEMS = [
    { id: 'a', product: { title: 'سيروم الذهب', price: 100, imageUrl: 'serum.png' }, quantity: 2, detail: 'شراء سريع' },
]

function renderPanel(overrides = {}) {
    return render(
        <OrderSummaryPanel
            activeItems={ITEMS}
            shippingFee={50}
            subtotal={200}
            total={265}
            codFee={15}
            paymentMethod="cash"
            freeShippingThreshold={250}
            {...overrides}
        />,
    )
}

describe('OrderSummaryPanel', () => {
    it('renders the unified financial labels for cash orders', () => {
        renderPanel()

        expect(screen.getByText('المجموع الفرعي')).toBeInTheDocument()
        expect(screen.getByText('مصاريف الشحن')).toBeInTheDocument()
        expect(screen.getByText('رسوم الدفع عند الاستلام')).toBeInTheDocument()
        expect(screen.getByText('الإجمالي')).toBeInTheDocument()
        expect(screen.getByText('طريقة الدفع')).toBeInTheDocument()
        expect(screen.getByText('الدفع عند الاستلام (كاش)')).toBeInTheDocument()
        expect(screen.getByText('سيروم الذهب')).toBeInTheDocument()
    })

    it('shows free shipping and wallet labels for wallet orders', () => {
        renderPanel({ paymentMethod: 'wallet', shippingFee: 0, codFee: 0, total: 200 })

        expect(screen.getByText('مجاني')).toBeInTheDocument()
        expect(screen.queryByText('رسوم الدفع عند الاستلام')).not.toBeInTheDocument()
        expect(screen.getByText('محفظة إلكترونية / إنستا باي')).toBeInTheDocument()
    })

    it('shows the offer discount row when a discount applies', () => {
        renderPanel({ discount: 20, total: 245 })

        expect(screen.getByText('خصم العروض')).toBeInTheDocument()
    })
})

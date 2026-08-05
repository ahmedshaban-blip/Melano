import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { useState } from 'react'
import { RestockModal } from './RestockModal.jsx'

const mockProduct = {
  id: 'prod-1',
  title: 'سيروم نياشيناميد',
  quantity: 20,
  imageUrl: 'https://melano.store/serum.jpg',
  status: 'متوفر',
  statusClass: 'in-stock',
}

describe('RestockModal', () => {
  it('renders with no product, rerenders with a product, then closes and reopens without hook-order errors', () => {
    function TestHarness() {
      const [product, setProduct] = useState(null)
      const [restockAmount, setRestockAmount] = useState(10)

      return (
        <div>
          <button onClick={() => setProduct(mockProduct)}>Open</button>
          <button onClick={() => setProduct(null)}>Close</button>
          <RestockModal
            product={product}
            restockAmount={restockAmount}
            setRestockAmount={setRestockAmount}
            isUpdatingStock={false}
            stockError=""
            onClose={() => setProduct(null)}
            onSaveStock={vi.fn()}
          />
        </div>
      )
    }

    render(<TestHarness />)

    // 1. Initial render with no product (product = null)
    expect(screen.queryByText('تحديث وتعديل كمية المخزون')).not.toBeInTheDocument()

    // 2. Open modal (product = mockProduct)
    fireEvent.click(screen.getByText('Open'))
    expect(screen.getByText('تحديث وتعديل كمية المخزون')).toBeInTheDocument()
    expect(screen.getByText('سيروم نياشيناميد')).toBeInTheDocument()
    expect(screen.getByDisplayValue('30')).toBeInTheDocument() // 20 + 10

    // 3. Close modal (product = null)
    fireEvent.click(screen.getByText('Close'))
    expect(screen.queryByText('تحديث وتعديل كمية المخزون')).not.toBeInTheDocument()

    // 4. Reopen modal (product = mockProduct)
    fireEvent.click(screen.getByText('Open'))
    expect(screen.getByText('تحديث وتعديل كمية المخزون')).toBeInTheDocument()
    expect(screen.getByText('سيروم نياشيناميد')).toBeInTheDocument()
  })

  it('updates target quantity when typing in direct total target quantity input', () => {
    function TestHarness() {
      const [restockAmount, setRestockAmount] = useState(10)
      return (
        <RestockModal
          product={mockProduct}
          restockAmount={restockAmount}
          setRestockAmount={setRestockAmount}
          isUpdatingStock={false}
          stockError=""
          onClose={vi.fn()}
          onSaveStock={vi.fn()}
        />
      )
    }

    render(<TestHarness />)

    const targetInput = screen.getByDisplayValue('30')
    fireEvent.change(targetInput, { target: { value: '50' } })

    expect(screen.getByDisplayValue('50')).toBeInTheDocument()
    expect(screen.getByDisplayValue('30')).toBeInTheDocument() // restockAmount input: 50 - 20 = 30
  })

  it('synchronizes target total quantity when quick add buttons are clicked', () => {
    function TestHarness() {
      const [restockAmount, setRestockAmount] = useState(10)
      return (
        <RestockModal
          product={mockProduct}
          restockAmount={restockAmount}
          setRestockAmount={setRestockAmount}
          isUpdatingStock={false}
          stockError=""
          onClose={vi.fn()}
          onSaveStock={vi.fn()}
        />
      )
    }

    render(<TestHarness />)

    const quickAdd50Btn = screen.getByRole('button', { name: '+50' })
    fireEvent.click(quickAdd50Btn)

    expect(screen.getByDisplayValue('70')).toBeInTheDocument() // 20 + 50
    expect(screen.getByDisplayValue('50')).toBeInTheDocument() // restockAmount = 50
  })
})

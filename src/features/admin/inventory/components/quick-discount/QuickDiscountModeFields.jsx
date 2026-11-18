import { QuickDiscountPercentFields } from './QuickDiscountPercentFields.jsx'
import { QuickDiscountDirectFields } from './QuickDiscountDirectFields.jsx'

export function QuickDiscountModeFields({
  mode,
  originalPriceInput,
  setOriginalPriceInput,
  percent,
  setPercent,
  sellingPriceInput,
  setSellingPriceInput,
}) {
  return mode === 'percent' ? (
    <QuickDiscountPercentFields
      originalPriceInput={originalPriceInput}
      setOriginalPriceInput={setOriginalPriceInput}
      percent={percent}
      setPercent={setPercent}
    />
  ) : (
    <QuickDiscountDirectFields
      originalPriceInput={originalPriceInput}
      setOriginalPriceInput={setOriginalPriceInput}
      sellingPriceInput={sellingPriceInput}
      setSellingPriceInput={setSellingPriceInput}
    />
  )
}

import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import CopyrightNotice from './CopyrightNotice.jsx'

describe('CopyrightNotice', () => {
  it('renders start year range dynamically when current year is greater than startYear', () => {
    render(<CopyrightNotice startYear={2025} />)
    const currentYear = new Date().getFullYear()

    if (currentYear > 2025) {
      expect(screen.getByText(new RegExp(`2025–${currentYear}`))).toBeInTheDocument()
    } else {
      expect(screen.getByText(new RegExp(`${currentYear}`))).toBeInTheDocument()
    }
    expect(screen.getByText(/ميلانو لمستحضرات التجميل الفاخرة/)).toBeInTheDocument()
  })

  it('renders single year when startYear equals current year', () => {
    const currentYear = new Date().getFullYear()
    render(<CopyrightNotice startYear={currentYear} />)

    expect(screen.getByText(new RegExp(`© ${currentYear}`))).toBeInTheDocument()
  })

  it('supports custom HTML element via "as" prop', () => {
    const { container } = render(<CopyrightNotice as="div" className="custom-class" />)
    const element = container.querySelector('div.custom-class')

    expect(element).toBeInTheDocument()
    expect(element?.tagName).toBe('DIV')
  })
})

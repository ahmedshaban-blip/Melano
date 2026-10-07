import { Component } from 'react'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught an error:', error, errorInfo)
    }
    this.props.onError?.(error, errorInfo)
  }

  handleRetry = () => {
    this.setState({ hasError: false })
    this.props.onRetry?.()
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback({ onRetry: this.handleRetry })
      }
      return (
        <div
          role="alert"
          dir="rtl"
          style={{
            display: 'grid',
            placeItems: 'center',
            minHeight: '50vh',
            padding: '2rem',
            textAlign: 'center',
          }}
        >
          <div>
            <h2 style={{ marginBottom: '0.5rem' }}>حدث خطأ غير متوقع</h2>
            <p style={{ marginBottom: '1rem', color: 'var(--color-on-surface-variant)' }}>
              يرجى المحاولة مرة أخرى أو تحديث الصفحة.
            </p>
            <button
              type="button"
              className="button button--primary"
              onClick={this.handleRetry}
            >
              إعادة المحاولة
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary

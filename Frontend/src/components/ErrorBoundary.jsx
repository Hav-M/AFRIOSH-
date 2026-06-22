import { Component } from 'react'

// Top-level error boundary: catches any render-time throw so a single broken
// component degrades to a recoverable fallback instead of white-screening the app.
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    // Surface to the console for debugging; a real logging service would go here.
    console.error('Uncaught render error:', error, info)
  }

  handleReload = () => {
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-navy px-6 text-center">
        <div
          className="grid size-16 place-items-center rounded-2xl"
          style={{ background: 'rgba(250,115,4,0.15)' }}
        >
          <span className="text-3xl">⚠️</span>
        </div>
        <div>
          <h1 className="font-display text-[20px] font-bold text-white">
            Something went wrong
          </h1>
          <p className="mt-3 max-w-[420px] text-[13px] leading-relaxed text-white/55">
            An unexpected error occurred while rendering this page. You can reload to try again — if
            the problem persists, please contact support.
          </p>
        </div>
        <button
          type="button"
          onClick={this.handleReload}
          className="h-11 rounded-xl bg-accent px-8 text-[13px] font-bold text-white shadow-[0_4px_20px_rgba(250,115,4,0.35)] transition hover:bg-accent-hover"
        >
          Reload page
        </button>
      </div>
    )
  }
}

import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application error caught by ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let friendlyDetail = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage) as { error?: string; path?: string };
        if (parsed.error) {
          friendlyDetail = `${parsed.error}${parsed.path ? ` (path: ${parsed.path})` : ''}`;
        }
      } catch {
        // Keep plain message
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-8">
            <h1 className="font-display text-xl font-bold text-slate-900">
              Unable to Sync Assessment Data
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              A database or application error occurred while loading or saving records.
            </p>
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 font-mono-tabular text-xs text-red-900 break-words">
              {friendlyDetail}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-[#1E3A6D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#162C54]"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

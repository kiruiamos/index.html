import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ELDO CAKES ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFF8F0] text-[#3E2723] flex items-center justify-center px-6">
          <div className="max-w-lg w-full bg-white rounded-3xl p-8 shadow-sm border border-[#E91E63]/20 text-center">
            <h1 className="font-display text-3xl text-[#E91E63] mb-3">ELDO CAKES</h1>
            <h2 className="text-lg font-semibold mb-2">Something went wrong</h2>
            <p className="text-sm text-[#6D4C41] mb-6">
              We hit an unexpected issue while loading this view. Please refresh to continue browsing our cakes.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-gradient px-6 py-2.5 rounded-xl font-medium text-sm cursor-pointer"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: ''
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Game ErrorBoundary caught an error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-white">
          <h1 className="font-serif text-3xl font-bold text-sand-100">
            Our Little World
          </h1>
          <p className="mt-3 max-w-md text-sm text-white/75">
            Something went wrong while loading the 3D island. Please refresh the
            page or make sure WebGL is enabled in your browser.
          </p>
          {this.state.errorMessage && (
            <p className="mt-3 rounded-xl bg-white/10 px-4 py-2 text-xs text-rose-300">
              {this.state.errorMessage}
            </p>
          )}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-full bg-white px-6 py-2.5 text-sm font-bold text-slate-900"
          >
            Reload Adventure
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

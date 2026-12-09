import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black text-[#e085ff] font-mono flex items-center justify-center p-6 text-center">
          <div className="border border-blame-primary p-6 max-w-md">
            <h1 className="text-lg font-bold mb-2">fatal: segmentation fault in life choices</h1>
            <p className="text-sm mb-4">Something went wrong locally. Nobody is taking responsibility.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="border border-blame-primary px-4 py-2 text-sm text-blame-primary hover:bg-blame-primary hover:text-black cursor-pointer"
            >
              GIT RESET --HARD
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

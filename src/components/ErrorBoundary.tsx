import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    console.error(error);
  }
  render() {
    if (this.state.error) {
      return (
        <main className="screen">
          <div className="empty">
            <h3>Something went wrong</h3>
            <p className="small">This screen hit an unexpected problem. Your learning data is safe.</p>
            <button
              className="btn"
              onClick={() => {
                this.setState({ error: null });
                window.location.hash = '#/';
              }}
            >
              Back to Home
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

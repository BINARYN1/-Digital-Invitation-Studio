import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Last line of defence: one broken screen must not blank the whole app. The
 * message is intentionally generic and the details stay in the console.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[taklifnoma] unhandled render error', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="public-missing" role="alert">
        <span className="monogram-lg">TS</span>
        <h1 className="display display--md">Nimadir noto‘g‘ri ketdi</h1>
        <p className="lede">
          Sahifani qayta yuklang. Muammo qaytsa, brauzerni yangilang yoki boshqa qurilmada
          oching — ma’lumotlaringiz saqlangan.
        </p>
        <button type="button" className="btn btn--sm" onClick={() => window.location.reload()}>
          Qayta yuklash
        </button>
        <a className="btn btn--ghost btn--sm" href="/">
          Bosh sahifa
        </a>
      </div>
    );
  }
}

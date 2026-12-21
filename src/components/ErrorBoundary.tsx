import { Component, type ErrorInfo, type ReactNode } from 'react';
import { normalizeError, reportError, type AppError } from '../lib/errors';
import { detectLanguage, t } from '../lib/i18n';

export type ErrorBoundaryVariant = 'full' | 'page' | 'section' | 'compact';

interface FallbackProps {
  error: AppError;
  reset: () => void;
}

interface Props {
  children: ReactNode;
  /** Custom fallback, or a render function that receives the error and reset. */
  fallback?: ReactNode | ((props: FallbackProps) => ReactNode);
  onError?: (error: AppError) => void;
  onReset?: () => void;
  /** When any listed value changes, a crashed boundary tries again. */
  resetKeys?: unknown[];
  variant?: ErrorBoundaryVariant;
  context?: string;
  title?: string;
  description?: string;
}

interface State {
  error: AppError | null;
}

function keysChanged(previous: unknown[] = [], next: unknown[] = []): boolean {
  if (previous.length !== next.length) return true;
  return previous.some((value, index) => !Object.is(value, next[index]));
}

/**
 * Catches a rendering error in one part of the interface and shows a useful
 * local fallback. The rest of the page (header, navigation, footer, other
 * panels) keeps working, and "Qayta urinish" resets only this boundary.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: unknown): State {
    return { error: normalizeError(error, { area: 'ui' }) };
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    const normalized = reportError(error, {
      area: 'ui',
      action: this.props.context ?? 'render',
      componentStack: info.componentStack?.split('\n').slice(0, 8).join('\n') ?? '',
      variant: this.props.variant ?? 'page',
    });
    this.props.onError?.(normalized);
  }

  componentDidUpdate(previous: Props): void {
    if (this.state.error && keysChanged(previous.resetKeys, this.props.resetKeys)) {
      this.setState({ error: null });
    }
  }

  private reset = () => {
    this.setState({ error: null });
    this.props.onReset?.();
  };

  render(): ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;

    if (typeof this.props.fallback === 'function') {
      return this.props.fallback({ error, reset: this.reset });
    }
    if (this.props.fallback !== undefined) {
      return this.props.fallback;
    }

    const variant = this.props.variant ?? 'page';
    const language = detectLanguage();
    const title =
      this.props.title ??
      (variant === 'compact' || variant === 'section'
        ? t(language, 'errCompactTitle')
        : t(language, 'errTitle'));
    const description =
      this.props.description ??
      (variant === 'compact'
        ? t(language, 'errCompactText')
        : variant === 'section'
          ? t(language, 'errSectionText')
          : t(language, 'errPageText'));

    return (
      <div className={`error-state error-state--${variant}`} role="alert">
        <div className="error-state__card">
          <span className="monogram-lg" aria-hidden="true">
            TS
          </span>
          <span className="eyebrow">{t(language, 'errEyebrow')}</span>
          <h2 className="display display--sm">{title}</h2>
          <p className="error-state__text">{description}</p>
          <div className="error-state__actions">
            <button type="button" className="btn btn--sm" onClick={this.reset}>
              {t(language, 'errRetry')}
            </button>
            {variant !== 'compact' ? (
              <a className="btn btn--ghost btn--sm" href="/">
                {t(language, 'errHome')}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    );
  }
}

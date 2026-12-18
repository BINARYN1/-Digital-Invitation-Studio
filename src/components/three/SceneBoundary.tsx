import { Component, type ErrorInfo, type ReactNode } from 'react';
import { reportError } from '../../lib/errors';

interface BoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
  onError?: () => void;
  /** Short label for developer logs, for example `public-opener`. */
  context?: string;
}

interface BoundaryState {
  crashed: boolean;
}

/**
 * A 3D failure must never take the invitation down with it. Anything thrown by
 * the renderer (driver bug, lost context during a texture upload, an
 * unsupported extension) swaps the scene for the static cover instead.
 */
export class SceneBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { crashed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { crashed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    reportError(error, {
      area: '3d',
      action: this.props.context ?? 'scene-render',
      componentStack: info.componentStack?.split('\n').slice(0, 8).join('\n') ?? '',
    });
    this.props.onError?.();
  }

  componentDidUpdate(prev: BoundaryProps): void {
    // A new invitation or a retry should be allowed to try 3D again.
    if (prev.children !== this.props.children && this.state.crashed) {
      this.setState({ crashed: false });
    }
  }

  render(): ReactNode {
    if (this.state.crashed) return this.props.fallback;
    return this.props.children;
  }
}

export function SceneLoading({ label }: { label: string }) {
  return (
    <div className="scene-loading" role="status" aria-live="polite">
      <div className="scene-loading__paper" aria-hidden="true" />
      <span className="scene-loading__bar" aria-hidden="true">
        <span />
      </span>
      <span className="scene-loading__label">{label}</span>
    </div>
  );
}

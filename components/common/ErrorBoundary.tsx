import React from 'react';
import {
  AlertTriangle,
  RefreshCw,
  Download,
  Copy,
  Check,
  Home,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useProjectStore } from '../../stores/useProjectStore';
import { Project } from '../../types/index';

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  scope?: string;
  variant?: 'view' | 'modal' | 'panel';
  resetKey?: string | number;
  onReset?: () => void;
  onNavigateHome?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
  copied: boolean;
  backupSaved: boolean;
  showDetails: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      copied: false,
      backupSaved: false,
      showDetails: false
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error(`[ErrorBoundary:${this.props.scope || 'App'}]`, error, errorInfo);
    this.setState({ errorInfo });
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.resetBoundary();
    }
  }

  private resetBoundary = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      copied: false,
      backupSaved: false,
      showDetails: false
    });
    this.props.onReset?.();
  };

  private handleNavigateHome = () => {
    this.resetBoundary();
    this.props.onNavigateHome?.();
  };

  private handleEmergencyBackup = () => {
    try {
      const store = useProjectStore.getState();
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const safeName = (store.projectName || 'DBStudio_Project').replace(/[^a-zA-Z0-9_-]/g, '_');

      const projectPayload: Project = {
        id: store.projectId || `recovery_${Date.now()}`,
        name: store.projectName || 'DBStudio Recovery Backup',
        lastModified: Date.now(),
        data: {
          tables: store.tables || [],
          queries: store.queries || [],
          reports: store.reports || [],
          forms: store.forms || [],
          charts: store.charts || [],
          pages: store.pages || [],
          customComponents: store.customComponents || [],
          workflows: store.workflows || [],
          relationships: store.relationships || [],
          layout: store.layout || [],
          tableGroups: store.tableGroups || [],
          backendConfig: store.backendConfig,
          lastSnapshot: store.lastSnapshot || [],
          tickets: store.tickets || [],
          chats: store.chats || []
        }
      };

      const blob = new Blob([JSON.stringify(projectPayload, null, 2)], {
        type: 'application/json'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeName}_recovery_${timestamp}.dbsp`;
      a.click();
      URL.revokeObjectURL(url);

      this.setState({ backupSaved: true });
      setTimeout(() => this.setState({ backupSaved: false }), 3500);
    } catch (backupErr) {
      console.error('Emergency .dbsp export failed:', backupErr);
    }
  };

  private handleCopyDetails = async () => {
    const { error, errorInfo } = this.state;
    const text = [
      `DB Studio Pro - Fehlerbericht (${this.props.scope || 'Ansicht'})`,
      `Zeitpunkt: ${new Date().toISOString()}`,
      `Fehler: ${error?.name || 'Error'}: ${error?.message || 'Unbekannter Fehler'}`,
      error?.stack ? `\nStack:\n${error.stack}` : '',
      errorInfo?.componentStack ? `\nKomponenten-Stack:${errorInfo.componentStack}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(text);
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2500);
    } catch (copyErr) {
      console.error('Clipboard copy failed:', copyErr);
    }
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { scope = 'Ansicht', variant = 'view', onNavigateHome } = this.props;
    const { error, errorInfo, copied, backupSaved, showDetails } = this.state;
    const hasOpenProject = Boolean(useProjectStore.getState().projectId);

    const card = (
      <div className="w-full max-w-xl rounded-xl border border-rose-300 bg-white p-6 text-slate-900 shadow-lg dark:border-rose-900/60 dark:bg-slate-900 dark:text-slate-100">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Fehler im Bereich „{scope}“
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Diese Ansicht wurde isoliert abgefangen, damit der Rest von DB Studio Pro stabil bleibt und keine Projektdaten verloren gehen.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-rose-700 dark:border-slate-800 dark:bg-slate-950 dark:text-rose-300 break-words">
          {error?.message || 'Unbekannter Laufzeitfehler beim Rendern.'}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={this.resetBoundary}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-500 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Ansicht neu laden</span>
          </button>

          {onNavigateHome && (
            <button
              type="button"
              onClick={this.handleNavigateHome}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Zum Dashboard</span>
            </button>
          )}

          {hasOpenProject && (
            <button
              type="button"
              onClick={this.handleEmergencyBackup}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60 cursor-pointer"
            >
              {backupSaved ? <Check className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
              <span>{backupSaved ? '.dbsp gesichert' : 'Notfall-Backup (.dbsp)'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={this.handleCopyDetails}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Kopiert' : 'Details kopieren'}</span>
          </button>
        </div>

        {(error?.stack || errorInfo?.componentStack) && (
          <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
            <button
              type="button"
              onClick={() => this.setState({ showDetails: !showDetails })}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
            >
              {showDetails ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              <span>{showDetails ? 'Technische Details ausblenden' : 'Technische Details anzeigen'}</span>
            </button>

            {showDetails && (
              <pre className="mt-2 max-h-48 overflow-auto rounded-lg border border-slate-200 bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-slate-200 dark:border-slate-800">
                {error?.stack}
                {errorInfo?.componentStack ? `\n\nKomponenten-Stack:${errorInfo.componentStack}` : ''}
              </pre>
            )}
          </div>
        )}
      </div>
    );

    if (variant === 'modal') {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          {card}
        </div>
      );
    }

    if (variant === 'panel') {
      return (
        <div className="flex h-full w-80 items-center justify-center border-l border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
          {card}
        </div>
      );
    }

    return (
      <div className="flex flex-1 h-full w-full items-center justify-center bg-slate-100 p-6 dark:bg-slate-950">
        {card}
      </div>
    );
  }
}

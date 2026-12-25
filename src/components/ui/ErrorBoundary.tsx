import React from 'react';
import { AlertTriangle, RotateCcw, Trash2 } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[CyberHub ErrorBoundary]', error, info?.componentStack);
  }

  handleReload = () => {
    if (this.props.onReset) {
      this.setState({ hasError: false, errorMessage: '' });
      this.props.onReset();
      return;
    }
    window.location.reload();
  };

  handleClearAndReload = () => {
    try {
      localStorage.removeItem('cyberhub_user');
      localStorage.removeItem('cyberhub_lang');
      localStorage.removeItem('cyberhub_virtual_labs_progress_v1');
      localStorage.removeItem('cyberhub_virtual_labs_catalog_v1');
    } catch {
      // Ignore storage access errors
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[320px] w-full flex items-center justify-center p-6 bg-[#F4F7FC] text-[#0F172A]">
          <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-extrabold text-[#0F172A]">
                {this.props.fallbackTitle || 'Cilad farsamo ayaa dhacday'}
              </h2>
              <p className="text-xs text-[#5A6B89] leading-relaxed">
                Boggan waxaa ka hor yimid khalad lama filaan ah. Fadlan dib u fur ama nadiifi xogta kaydka ee ku meel gaarka ah.
              </p>
              {this.state.errorMessage && (
                <p className="text-[11px] font-mono text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 break-words">
                  {this.state.errorMessage}
                </p>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 px-4 py-2.5 rounded-xl cyber-gradient-btn text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                Dib u fur
              </button>
              <button
                type="button"
                onClick={this.handleClearAndReload}
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] hover:bg-[#EFF4FD] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4 text-[#D97706]" />
                Nadiifi &amp; Fur
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

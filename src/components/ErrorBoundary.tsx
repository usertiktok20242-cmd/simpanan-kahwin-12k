import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

function parseFriendlyError(error: Error | null): string {
  if (!error?.message) {
    return 'Ralat tidak dijangka berlaku. Sila muat semula halaman.';
  }
  try {
    const parsed = JSON.parse(error.message) as { error?: string };
    const inner = String(parsed.error ?? error.message);
    if (inner.toLowerCase().includes('quota exceeded')) {
      return 'Had kuota Firestore harian telah dicapai. Kuota akan ditetapkan semula esok (tengah malam waktu Pasifik).';
    }
    if (inner.toLowerCase().includes('permission')) {
      return 'Akses data ditolak oleh peraturan keselamatan. Sila pastikan anda log masuk dengan akaun Google yang sah.';
    }
    return inner;
  } catch {
    if (error.message.toLowerCase().includes('quota exceeded')) {
      return 'Had kuota Firestore harian telah dicapai. Kuota akan ditetapkan semula esok.';
    }
    return error.message;
  }
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: parseFriendlyError(error),
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Ralat aplikasi:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF6EF] flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-[#FFFDF9] border border-[#E6DCCB] rounded-2xl p-8 text-center">
            <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-[#F6E6E4] flex items-center justify-center text-[#A23B32]">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#231C14] mb-2">
              Ada gangguan sementara
            </h1>
            <p className="text-sm text-[#665B4D] leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#231C14] text-[#FAF6EF] text-sm font-medium hover:bg-[#3A2F22] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Muat Semula
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

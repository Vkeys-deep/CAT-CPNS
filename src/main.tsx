import { Component, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Terjadi kesalahan saat memuat aplikasi.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App render error:', error, info);
  }

  handleReset = () => {
    try {
      localStorage.removeItem('cfg');
      localStorage.removeItem('bank');
      localStorage.removeItem('hist');
      localStorage.removeItem('theme');
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-screen place-items-center bg-[#F6F9FC] p-6 text-[#0F1E36]">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h1 className="font-display text-lg font-bold">Gagal memuat tampilan</h1>
            <p className="mt-2 text-sm text-slate-600">{this.state.message}</p>
            <p className="mt-2 text-xs text-slate-500">
              Jika sebelumnya kamu memakai versi lama di alamat yang sama, data lokal lama di browser mungkin tidak cocok.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="mt-4 w-full rounded-xl bg-[#1D63ED] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              Reset Data Lokal &amp; Muat Ulang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);

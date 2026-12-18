import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#070B14] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#0F172A] border border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-semibold text-[#FDE68A]">একটি সমস্যা হয়েছে</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              পেজটি লোড করার সময় একটি অপ্রত্যাশিত ত্রুটি ঘটেছে। দয়া করে পেজটি রিফ্রেশ করুন।
            </p>
            <p className="text-xs font-mono text-slate-400 bg-slate-950 p-3 rounded-lg overflow-auto max-h-40">
              {this.state.message}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#D4AF37] text-[#070B14] font-semibold text-sm rounded-lg hover:bg-[#E5C158] transition-colors"
            >
              রিফ্রেশ করুন
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

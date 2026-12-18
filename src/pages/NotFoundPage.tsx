import { ArrowLeft, Search } from 'lucide-react';
import { handleSpaNavClick } from '../utils/seo';

interface NotFoundPageProps {
  onNavigate: (path: string) => void;
}

export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  return (
    <div className="max-w-[720px] mx-auto px-4 sm:px-6 py-20 text-center space-y-6">
      <div className="font-mono-num text-5xl sm:text-6xl font-bold text-[#D4AF37]">
        404
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          দুঃখিত, পেজটি পাওয়া যায়নি
        </h1>
        <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
          আপনি যে ঠিকানায় যেতে চাচ্ছেন সেটি সম্ভবত পরিবর্তন হয়েছে অথবা আমাদের ওয়েবসাইটে নেই।
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <a
          href="/"
          onClick={(e) => handleSpaNavClick(e, '/', onNavigate)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#070B14] font-bold text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>হোমপেজে ফিরে যান</span>
        </a>
        <a
          href="/shop"
          onClick={(e) => handleSpaNavClick(e, '/shop', onNavigate)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0C1322] border border-slate-700 hover:border-[#D4AF37]/60 text-slate-100 font-semibold text-sm transition-colors"
        >
          <Search className="w-4 h-4 text-[#D4AF37]" />
          <span>সব পার্টস দেখুন</span>
        </a>
      </div>
    </div>
  );
}

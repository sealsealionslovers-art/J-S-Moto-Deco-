import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsappUrl } from '../utils/formatters';

interface FloatingWhatsAppProps {
  customMessage?: string;
}

export function FloatingWhatsApp({ customMessage }: FloatingWhatsAppProps) {
  const { settings } = useStore();
  const msg =
    customMessage ||
    'আসসালামু আলাইকুম JS Moto Deco! আমি বাইক পার্টস সম্পর্কে জানতে ও অর্ডার করতে চাই।';

  return (
    <a
      href={buildWhatsappUrl(settings.whatsappNumber, msg)}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp-এ যোগাযোগ করুন"
      className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm shadow-lg shadow-black/40 transition-transform hover:-translate-y-0.5 no-print"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp অর্ডার</span>
    </a>
  );
}

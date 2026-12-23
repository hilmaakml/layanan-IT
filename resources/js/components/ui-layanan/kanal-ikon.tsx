import { Footprints, Globe, MessageCircle, Phone, type LucideIcon } from 'lucide-react';
import type { Kanal } from '@/types/layanan';

const data: Record<Kanal, { label: string; Icon: LucideIcon }> = {
    telepon: { label: 'Telepon', Icon: Phone },
    whatsapp: { label: 'WhatsApp', Icon: MessageCircle },
    kunjungan: { label: 'Kunjungan', Icon: Footprints },
    web: { label: 'Web', Icon: Globe },
};

export default function KanalIkon({ kanal, denganTeks = false }: { kanal: Kanal | null; denganTeks?: boolean }) {
    if (!kanal) return <span className="text-gray-400">–</span>;
    const { label, Icon } = data[kanal];

    return (
        <span className="inline-flex items-center gap-1.5 text-gray-600" title={label}>
            <Icon className="size-4" aria-hidden="true" />
            {denganTeks ? <span>{label}</span> : <span className="sr-only">{label}</span>}
        </span>
    );
}
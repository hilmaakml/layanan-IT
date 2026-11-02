import { ChevronDown, ChevronsUp, Equal, TriangleAlert } from 'lucide-react';
import type { Prioritas } from '@/types/layanan';

const gaya = {
    darurat: { label: 'Darurat', Icon: TriangleAlert, kelas: 'border-red-600 bg-red-600 text-white', ikon: 'text-white' },
    tinggi: { label: 'Tinggi', Icon: ChevronsUp, kelas: 'border-orange-300 bg-orange-100 text-orange-800', ikon: 'text-orange-600' },
    normal: { label: 'Normal', Icon: Equal, kelas: 'border-gray-200 bg-gray-100 text-gray-700', ikon: 'text-gray-600' },
    rendah: { label: 'Rendah', Icon: ChevronDown, kelas: 'border-gray-200 bg-white text-gray-600', ikon: 'text-gray-600' },
} as const;

export default function PrioritasBadge({ prioritas }: { prioritas: Prioritas }) {
    const { label, Icon, kelas, ikon } = gaya[prioritas];

    return (
        <span className={`inline-flex h-7 items-center gap-1 rounded-md border px-2 text-sm font-semibold whitespace-nowrap ${kelas}`}>
            <Icon className={`size-4 ${ikon}`} aria-hidden="true" />
            {label}
        </span>
    );
}
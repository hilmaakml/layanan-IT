import { ChevronDown, ChevronsUp, Equal, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Prioritas } from '@/types/layanan';

// Skala panas ke dingin; ikon ikut membedakan supaya tidak bergantung warna saja.
// Sengaja menyimpang dari design_ts 5.1 dan 8 atas keputusan pemilik proyek.
const gaya = {
    darurat: {
        label: 'Darurat',
        Icon: TriangleAlert,
        kelas: 'border-red-600 bg-red-600 text-white',
        sorot: 'group-hover:border-red-600 group-hover:bg-red-600 group-hover:text-white group-focus-within:border-red-600 group-focus-within:bg-red-600 group-focus-within:text-white',
    },
    tinggi: {
        label: 'Tinggi',
        Icon: ChevronsUp,
        kelas: 'border-orange-200 bg-orange-100 text-orange-800',
        sorot: 'group-hover:border-orange-200 group-hover:bg-orange-100 group-hover:text-orange-800 group-focus-within:border-orange-200 group-focus-within:bg-orange-100 group-focus-within:text-orange-800',
    },
    normal: {
        label: 'Normal',
        Icon: Equal,
        kelas: 'border-yellow-200 bg-yellow-100 text-yellow-800',
        sorot: 'group-hover:border-yellow-200 group-hover:bg-yellow-100 group-hover:text-yellow-800 group-focus-within:border-yellow-200 group-focus-within:bg-yellow-100 group-focus-within:text-yellow-800',
    },
    rendah: {
        label: 'Rendah',
        Icon: ChevronDown,
        kelas: 'border-gray-200 bg-gray-100 text-gray-700',
        sorot: 'group-hover:border-gray-200 group-hover:bg-gray-100 group-hover:text-gray-700 group-focus-within:border-gray-200 group-focus-within:bg-gray-100 group-focus-within:text-gray-700',
    },
} as const;

/** redup: tampil abu-abu sampai baris induknya (kelas `group`) disorot atau difokus. */
export default function PrioritasBadge({ prioritas, redup = false }: { prioritas: Prioritas; redup?: boolean }) {
    const { label, Icon, kelas, sorot } = gaya[prioritas];

    return (
        <span
            className={cn(
                'inline-flex h-6 items-center gap-1 rounded-sm border px-1.5 text-sm font-semibold whitespace-nowrap',
                redup ? cn('border-gray-200 bg-white text-gray-500', sorot) : kelas,
            )}
        >
            <Icon className="size-3.5 shrink-0" aria-hidden="true" />
            {label}
        </span>
    );
}

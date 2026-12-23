import { CircleAlert, CircleCheck, CircleX } from 'lucide-react';
import { cn } from '@/lib/utils';

export type KondisiAset = 'baik' | 'rusak_ringan' | 'rusak_berat';

// Skala berurutan; ikon ikut membedakan supaya tidak bergantung warna saja.
const gaya: Record<KondisiAset, { Icon: typeof CircleCheck; kelas: string; sorot: string }> = {
    baik: {
        Icon: CircleCheck,
        kelas: 'border-green-200 bg-green-100 text-green-800',
        sorot: 'group-hover:border-green-200 group-hover:bg-green-100 group-hover:text-green-800 group-focus-within:border-green-200 group-focus-within:bg-green-100 group-focus-within:text-green-800',
    },
    rusak_ringan: {
        Icon: CircleAlert,
        kelas: 'border-amber-200 bg-amber-100 text-amber-800',
        sorot: 'group-hover:border-amber-200 group-hover:bg-amber-100 group-hover:text-amber-800 group-focus-within:border-amber-200 group-focus-within:bg-amber-100 group-focus-within:text-amber-800',
    },
    rusak_berat: {
        Icon: CircleX,
        kelas: 'border-red-200 bg-red-100 text-red-800',
        sorot: 'group-hover:border-red-200 group-hover:bg-red-100 group-hover:text-red-800 group-focus-within:border-red-200 group-focus-within:bg-red-100 group-focus-within:text-red-800',
    },
};

/** redup: abu-abu sampai baris induknya (kelas `group`) disorot atau difokus. */
export default function KondisiBadge({ kondisi, label, redup = false }: { kondisi: KondisiAset; label: string; redup?: boolean }) {
    const { Icon, kelas, sorot } = gaya[kondisi];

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

import { CheckCircle2, Info, TriangleAlert, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Nada = 'sukses' | 'info' | 'bahaya' | 'netral';

const gaya: Record<Nada, { kotak: string; ikon: LucideIcon; warnaIkon: string }> = {
    sukses: { kotak: 'border-green-200 bg-green-50 text-green-900', ikon: CheckCircle2, warnaIkon: 'text-green-700' },
    info: { kotak: 'border-sky-200 bg-sky-50 text-sky-900', ikon: Info, warnaIkon: 'text-sky-700' },
    bahaya: { kotak: 'border-red-200 bg-red-50 text-red-900', ikon: TriangleAlert, warnaIkon: 'text-red-600' },
    netral: { kotak: 'border-gray-200 bg-gray-100 text-gray-800', ikon: Info, warnaIkon: 'text-gray-500' },
};

type Props = {
    nada?: Nada;
    judul?: ReactNode;
    /** false untuk tanpa ikon. */
    ikon?: LucideIcon | false;
    aksi?: ReactNode;
    role?: 'status' | 'alert';
    className?: string;
    children?: ReactNode;
};

export function Pemberitahuan({ nada = 'netral', judul, ikon, aksi, role, className, children }: Props) {
    const g = gaya[nada];
    const Ikon = ikon === false ? null : (ikon ?? g.ikon);

    return (
        <div role={role} className={cn('flex flex-wrap items-start gap-x-3 gap-y-2 rounded-md border px-3 py-2.5', g.kotak, className)}>
            {Ikon && <Ikon className={cn('mt-0.5 size-4 shrink-0', g.warnaIkon)} aria-hidden="true" />}
            <div className="min-w-0 flex-1">
                {judul && <p className="font-semibold">{judul}</p>}
                {children}
            </div>
            {aksi && <div className="flex flex-wrap items-center gap-2">{aksi}</div>}
        </div>
    );
}

/** Umpan balik setelah aksi berhasil, dari flash `sukses` Laravel. */
export function PesanSukses({ pesan }: { pesan?: string | null }) {
    if (!pesan) return null;
    return (
        <Pemberitahuan nada="sukses" role="status">
            {pesan}
        </Pemberitahuan>
    );
}

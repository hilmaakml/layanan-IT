import type { StatusAwam } from '@/types/layanan';

const gaya: Record<StatusAwam['nada'], { kelas: string; titik: string }> = {
    baru: { kelas: 'border-amber-300 bg-amber-100 text-amber-900', titik: 'bg-amber-500' },
    diproses: { kelas: 'border-sky-300 bg-white text-sky-800', titik: 'bg-sky-500' },
    selesai: { kelas: 'border-brand bg-brand-muda text-brand-tua', titik: 'bg-brand' },
    ditutup: { kelas: 'border-gray-200 bg-gray-100 text-gray-700', titik: 'bg-gray-400' },
};

export default function StatusAwamBadge({ status }: { status: StatusAwam }) {
    const { kelas, titik } = gaya[status.nada];

    return (
        <span className={`inline-flex min-h-6 items-center gap-1.5 rounded-sm border px-1.5 py-0.5 text-sm font-semibold ${kelas}`}>
            <span className={`size-2 shrink-0 rounded-full ${titik}`} aria-hidden="true" />
            {status.label}
        </span>
    );
}
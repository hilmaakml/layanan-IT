import type { StatusTiket } from '@/types/layanan';

// Warna berbeda jenis, tanpa merah, oranye, atau kuning supaya tidak tertukar dengan prioritas.
// Sengaja menyimpang dari design_ts 8 atas keputusan pemilik proyek.
const gaya: Record<StatusTiket, { label: string; kelas: string; titik: string }> = {
    baru: { label: 'Baru', kelas: 'border-blue-200 bg-blue-100 text-blue-800', titik: 'bg-blue-600' },
    diproses: { label: 'Diproses', kelas: 'border-violet-200 bg-violet-100 text-violet-800', titik: 'bg-violet-600' },
    selesai: { label: 'Selesai', kelas: 'border-green-200 bg-green-100 text-green-800', titik: 'bg-green-600' },
    ditutup: { label: 'Ditutup', kelas: 'border-gray-200 bg-gray-100 text-gray-600', titik: 'bg-gray-400' },
};

export default function StatusTiketBadge({ status }: { status: StatusTiket }) {
    const { label, kelas, titik } = gaya[status];

    return (
        <span className={`inline-flex h-6 items-center gap-1.5 rounded-full border px-2 text-sm font-semibold whitespace-nowrap ${kelas}`}>
            <span className={`size-1.5 shrink-0 rounded-full ${titik}`} aria-hidden="true" />
            {label}
        </span>
    );
}
